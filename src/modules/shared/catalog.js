'use strict';

const { query } = require('../../config/db');
const { HttpError } = require('../../middleware/errors');

function parseJson(value, label) {
  if (Array.isArray(value) || (value && typeof value === 'object')) return value;
  if (typeof value !== 'string') {
    throw new HttpError(500, `Stored ${label} data is invalid.`, 'INVALID_STORED_DATA');
  }
  try {
    return JSON.parse(value);
  } catch {
    throw new HttpError(500, `Stored ${label} data is invalid.`, 'INVALID_STORED_DATA');
  }
}

function mapShop(row) {
  if (!row) return null;
  const createdAt = new Date(row.created_at).getTime();
  return {
    id: Number(row.vendor_id),
    name: row.name,
    description: row.description || '',
    location: row.location,
    phone: row.phone,
    categories: parseJson(row.categories, 'shop category'),
    openingTime: String(row.opening_time).slice(0, 5),
    closingTime: String(row.closing_time).slice(0, 5),
    prepMinutes: Number(row.prep_minutes),
    active: Boolean(row.is_open),
    isNew: Number.isFinite(createdAt) && createdAt > Date.now() - 14 * 24 * 60 * 60 * 1000,
    rating: 0,
  };
}

function mapMenuItem(row) {
  return {
    id: Number(row.item_id),
    vendorId: Number(row.vendor_id),
    name: row.name,
    price: Number(row.price),
    desc: row.description,
    available: Boolean(row.is_available),
    category: row.category,
    template: row.template,
    customizationGroups: row.customizationGroups || [],
  };
}

async function loadShopByUser(userId, db = { execute: query }) {
  const [rows] = await db.execute('SELECT * FROM vendors WHERE user_id = ? LIMIT 1', [userId]);
  return rows[0] || null;
}

async function loadCustomizationGroups(db, itemIds) {
  if (!itemIds.length) return new Map();
  const placeholders = itemIds.map(() => '?').join(', ');
  const [groups] = await db.execute(
    `SELECT group_id, item_id, name, selection_type, is_required, display_order
     FROM menu_customization_groups
     WHERE item_id IN (${placeholders})
     ORDER BY display_order, group_id`,
    itemIds,
  );
  if (!groups.length) return new Map();
  const groupIds = groups.map(group => group.group_id);
  const optionPlaceholders = groupIds.map(() => '?').join(', ');
  const [options] = await db.execute(
    `SELECT option_id, group_id, name, price, display_order
     FROM menu_customization_options
     WHERE group_id IN (${optionPlaceholders})
     ORDER BY display_order, option_id`,
    groupIds,
  );
  const optionsByGroup = new Map();
  for (const option of options) {
    const groupId = String(option.group_id);
    const values = optionsByGroup.get(groupId) || [];
    values.push({ id: Number(option.option_id), name: option.name, price: Number(option.price) });
    optionsByGroup.set(groupId, values);
  }
  const groupsByItem = new Map();
  for (const group of groups) {
    const itemId = String(group.item_id);
    const values = groupsByItem.get(itemId) || [];
    values.push({
      id: Number(group.group_id),
      name: group.name,
      type: group.selection_type,
      required: Boolean(group.is_required),
      options: optionsByGroup.get(String(group.group_id)) || [],
    });
    groupsByItem.set(itemId, values);
  }
  return groupsByItem;
}

async function loadMenuItems(db, whereSql, values = []) {
  const [rows] = await db.execute(
    `SELECT item_id, vendor_id, name, price, description, category, template, is_available
     FROM menu_items ${whereSql}
     ORDER BY created_at DESC, item_id DESC`,
    values,
  );
  const groupsByItem = await loadCustomizationGroups(db, rows.map(row => row.item_id));
  return rows.map(row => mapMenuItem({
    ...row,
    customizationGroups: groupsByItem.get(String(row.item_id)) || [],
  }));
}

async function replaceCustomizationGroups(connection, itemId, groups) {
  await connection.execute('DELETE FROM menu_customization_groups WHERE item_id = ?', [itemId]);
  for (let groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
    const group = groups[groupIndex];
    const [groupResult] = await connection.execute(
      `INSERT INTO menu_customization_groups (item_id, name, selection_type, is_required, display_order)
       VALUES (?, ?, ?, ?, ?)`,
      [itemId, group.name, group.type, group.required, groupIndex],
    );
    for (let optionIndex = 0; optionIndex < group.options.length; optionIndex += 1) {
      const option = group.options[optionIndex];
      await connection.execute(
        `INSERT INTO menu_customization_options (group_id, name, price, display_order)
         VALUES (?, ?, ?, ?)`,
        [groupResult.insertId, option.name, option.price, optionIndex],
      );
    }
  }
}

async function loadVendorForUser(userId) {
  const vendor = await loadShopByUser(userId);
  if (!vendor) {
    throw new HttpError(403, 'Set up a shop to use the vendor workspace.', 'VENDOR_SETUP_REQUIRED');
  }
  return vendor;
}

module.exports = {
  loadCustomizationGroups,
  loadMenuItems,
  loadShopByUser,
  loadVendorForUser,
  mapMenuItem,
  mapShop,
  parseJson,
  replaceCustomizationGroups,
};
