'use strict';

const crypto = require('node:crypto');
const { query, withTransaction } = require('../../config/db');
const { HttpError } = require('../../middleware/errors');
const {
  loadMenuItems,
  loadShopByUser,
  loadVendorForUser,
  mapShop,
  replaceCustomizationGroups,
} = require('../shared/catalog');
const { loadVendorOrders, orderMessages, orderStatuses, statusTransitions } = require('../shared/orders');
const { pickupCodeHash, pickupEncryptionKey } = require('../shared/pickup-code');

async function getShop(userId) {
  return mapShop(await loadShopByUser(userId));
}

async function saveShop(userId, input) {
  await query(
    `INSERT INTO vendors
       (user_id, name, description, location, phone, categories, opening_time, closing_time, prep_minutes, is_open)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       name = VALUES(name), description = VALUES(description), location = VALUES(location),
       phone = VALUES(phone), categories = VALUES(categories), opening_time = VALUES(opening_time),
       closing_time = VALUES(closing_time), prep_minutes = VALUES(prep_minutes),
       is_open = COALESCE(?, is_open)`,
    [
      userId, input.name, input.description, input.location, input.phone,
      JSON.stringify([...new Set(input.categories)]), `${input.openingTime}:00`,
      `${input.closingTime}:00`, input.prepMinutes, input.isOpen ?? true, input.isOpen ?? null,
    ],
  );
  return getShop(userId);
}

async function setShopOpen(userId, open) {
  const shop = await loadVendorForUser(userId);
  await query('UPDATE vendors SET is_open = ? WHERE vendor_id = ?', [open, shop.vendor_id]);
  const [rows] = await query('SELECT * FROM vendors WHERE vendor_id = ?', [shop.vendor_id]);
  return mapShop(rows[0]);
}

async function listMenu(userId) {
  const shop = await loadVendorForUser(userId);
  return loadMenuItems({ execute: query }, 'WHERE vendor_id = ?', [shop.vendor_id]);
}

async function createMenuItem(userId, input) {
  const shop = await loadVendorForUser(userId);
  const itemId = await withTransaction(async connection => {
    const [result] = await connection.execute(
      `INSERT INTO menu_items (vendor_id, name, description, price, category, template, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [shop.vendor_id, input.name, input.desc, input.price, input.category, input.template, input.available],
    );
    await replaceCustomizationGroups(connection, result.insertId, input.customizationGroups);
    return result.insertId;
  });
  const items = await loadMenuItems({ execute: query }, 'WHERE item_id = ?', [itemId]);
  return items[0];
}

async function updateMenuItem(userId, itemId, input) {
  const shop = await loadVendorForUser(userId);
  await withTransaction(async connection => {
    const [rows] = await connection.execute(
      'SELECT item_id FROM menu_items WHERE item_id = ? AND vendor_id = ? FOR UPDATE',
      [itemId, shop.vendor_id],
    );
    if (!rows.length) throw new HttpError(404, 'Menu item not found.', 'MENU_ITEM_NOT_FOUND');
    await connection.execute(
      `UPDATE menu_items
       SET name = ?, description = ?, price = ?, category = ?, template = ?, is_available = ?
       WHERE item_id = ? AND vendor_id = ?`,
      [input.name, input.desc, input.price, input.category, input.template, input.available, itemId, shop.vendor_id],
    );
    await replaceCustomizationGroups(connection, itemId, input.customizationGroups);
  });
  const items = await loadMenuItems({ execute: query }, 'WHERE item_id = ?', [itemId]);
  return items[0];
}

async function deleteMenuItem(userId, itemId) {
  const shop = await loadVendorForUser(userId);
  const [result] = await query(
    'DELETE FROM menu_items WHERE item_id = ? AND vendor_id = ?',
    [itemId, shop.vendor_id],
  );
  if (result.affectedRows === 0) throw new HttpError(404, 'Menu item not found.', 'MENU_ITEM_NOT_FOUND');
}

async function setMenuItemAvailability(userId, itemId, available) {
  const shop = await loadVendorForUser(userId);
  const [rows] = await query(
    'SELECT item_id FROM menu_items WHERE item_id = ? AND vendor_id = ?',
    [itemId, shop.vendor_id],
  );
  if (!rows.length) throw new HttpError(404, 'Menu item not found.', 'MENU_ITEM_NOT_FOUND');
  await query(
    'UPDATE menu_items SET is_available = ? WHERE item_id = ? AND vendor_id = ?',
    [available, itemId, shop.vendor_id],
  );
  const items = await loadMenuItems({ execute: query }, 'WHERE item_id = ?', [itemId]);
  return items[0];
}

async function getOrders(userId) {
  const shop = await loadVendorForUser(userId);
  return loadVendorOrders(shop.vendor_id);
}

async function updateOrderStatus(userId, orderCode, input) {
  const shop = await loadVendorForUser(userId);
  await withTransaction(async connection => {
    const [rows] = await connection.execute(
      `SELECT o.*, v.name AS vendor_name
       FROM orders o JOIN vendors v ON v.vendor_id = o.vendor_id
       WHERE o.order_code = ? AND o.vendor_id = ? AND v.user_id = ?
         AND o.payment_status = 'successful'
       FOR UPDATE`,
      [orderCode, shop.vendor_id, userId],
    );
    const order = rows[0];
    if (!order) throw new HttpError(404, 'Paid order not found for this shop.', 'ORDER_NOT_FOUND');
    if (!orderStatuses.has(input.status) || statusTransitions[order.status] !== input.status) {
      throw new HttpError(409, 'That order status transition is not allowed.', 'INVALID_ORDER_TRANSITION');
    }
    if (input.status === 'collected') {
      if (!input.pickupCode) throw new HttpError(400, 'Enter the customer pickup code.', 'PICKUP_CODE_REQUIRED');
      const key = pickupEncryptionKey();
      const expected = order.pickup_code_hash;
      const actual = pickupCodeHash(input.pickupCode, key);
      if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
        throw new HttpError(400, 'That pickup code does not match. Check the code and try again.', 'PICKUP_CODE_INVALID');
      }
    }
    const [title, messageForShop] = orderMessages[input.status];
    await connection.execute('UPDATE orders SET status = ? WHERE order_id = ?', [input.status, order.order_id]);
    await connection.execute(
      `INSERT INTO notifications (user_id, order_id, event_type, title, message)
       VALUES (?, ?, ?, ?, ?)`,
      [
        order.customer_user_id, order.order_id, input.status,
        title, messageForShop(order.vendor_name),
      ],
    );
  });
  const [order] = await loadVendorOrders(shop.vendor_id, orderCode);
  return order;
}

module.exports = {
  createMenuItem,
  deleteMenuItem,
  getOrders,
  getShop,
  listMenu,
  saveShop,
  setMenuItemAvailability,
  setShopOpen,
  updateMenuItem,
  updateOrderStatus,
};
