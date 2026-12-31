'use strict';

const crypto = require('node:crypto');
const { query, withTransaction } = require('../../config/db');
const { HttpError } = require('../../middleware/errors');
const { calculateOrderLine } = require('../shared/menu-pricing');
const {
  loadCustomizationGroups,
  loadMenuItems,
  mapMenuItem,
  mapShop,
} = require('../shared/catalog');
const {
  encryptPickupCode,
  pickupCodeHash,
  pickupEncryptionKey,
} = require('../shared/pickup-code');
const { loadCustomerOrders } = require('../shared/orders');

function demoPaymentsEnabled() {
  if (process.env.DEMO_PAYMENTS_ENABLED === 'true') return true;
  if (process.env.DEMO_PAYMENTS_ENABLED === 'false') return false;
  return process.env.NODE_ENV !== 'production';
}

async function listShops() {
  const [rows] = await query('SELECT * FROM vendors ORDER BY is_open DESC, created_at DESC');
  return rows.map(mapShop);
}

async function listMenuItems() {
  return loadMenuItems({ execute: query }, 'WHERE is_available = TRUE');
}

async function getShop(id) {
  const [rows] = await query('SELECT * FROM vendors WHERE vendor_id = ? LIMIT 1', [id]);
  if (!rows[0]) throw new HttpError(404, 'Shop not found.', 'SHOP_NOT_FOUND');
  return mapShop(rows[0]);
}

async function getShopMenu(id) {
  const [shops] = await query('SELECT vendor_id FROM vendors WHERE vendor_id = ? LIMIT 1', [id]);
  if (!shops[0]) throw new HttpError(404, 'Shop not found.', 'SHOP_NOT_FOUND');
  return loadMenuItems(
    { execute: query },
    'WHERE vendor_id = ? AND is_available = TRUE',
    [id],
  );
}

async function getFavorites(userId) {
  const [[vendors], [items]] = await Promise.all([
    query('SELECT vendor_id FROM vendor_favorites WHERE user_id = ?', [userId]),
    query('SELECT item_id FROM menu_favorites WHERE user_id = ?', [userId]),
  ]);
  return {
    vendorIds: vendors.map(row => Number(row.vendor_id)),
    foodIds: items.map(row => Number(row.item_id)),
  };
}

async function setVendorFavorite(userId, vendorId, favorite) {
  const [rows] = await query('SELECT vendor_id FROM vendors WHERE vendor_id = ?', [vendorId]);
  if (!rows.length) throw new HttpError(404, 'Shop not found.', 'SHOP_NOT_FOUND');
  if (favorite) {
    await query(
      'INSERT IGNORE INTO vendor_favorites (user_id, vendor_id) VALUES (?, ?)',
      [userId, vendorId],
    );
  } else {
    await query(
      'DELETE FROM vendor_favorites WHERE user_id = ? AND vendor_id = ?',
      [userId, vendorId],
    );
  }
  return { favorite };
}

async function setMenuFavorite(userId, itemId, favorite) {
  const [rows] = await query('SELECT item_id FROM menu_items WHERE item_id = ?', [itemId]);
  if (!rows.length) throw new HttpError(404, 'Menu item not found.', 'MENU_ITEM_NOT_FOUND');
  if (favorite) {
    await query(
      'INSERT IGNORE INTO menu_favorites (user_id, item_id) VALUES (?, ?)',
      [userId, itemId],
    );
  } else {
    await query(
      'DELETE FROM menu_favorites WHERE user_id = ? AND item_id = ?',
      [userId, itemId],
    );
  }
  return { favorite };
}

async function getOrders(userId) {
  return loadCustomerOrders(userId);
}

async function getOrder(userId, orderCode) {
  const [order] = await loadCustomerOrders(userId, orderCode);
  return order;
}

async function createOrder(userId, input) {
  if (!demoPaymentsEnabled()) {
    throw new HttpError(503, 'Demo payments are disabled. Payment processing is not configured.', 'PAYMENTS_UNAVAILABLE');
  }
  const key = pickupEncryptionKey();
  const pickupCode = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const encryptedCode = encryptPickupCode(pickupCode, key);
  const orderCode = `ORD-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  await withTransaction(async connection => {
    const [vendors] = await connection.execute(
      'SELECT vendor_id, location FROM vendors WHERE vendor_id = ? AND is_open = TRUE FOR UPDATE',
      [input.vendorId],
    );
    const vendor = vendors[0];
    if (!vendor) throw new HttpError(409, 'This shop is closed or no longer available.', 'SHOP_UNAVAILABLE');

    const itemIds = [...new Set(input.items.map(item => item.menuItemId))];
    const placeholders = itemIds.map(() => '?').join(', ');
    const [menuRows] = await connection.execute(
      `SELECT item_id, vendor_id, name, price, description, category, template, is_available
       FROM menu_items
       WHERE vendor_id = ? AND is_available = TRUE AND item_id IN (${placeholders})
       FOR UPDATE`,
      [input.vendorId, ...itemIds],
    );
    if (menuRows.length !== itemIds.length) {
      throw new HttpError(409, 'One or more menu items are unavailable. Refresh the menu and try again.', 'ITEM_UNAVAILABLE');
    }
    const groupsByItem = await loadCustomizationGroups(connection, itemIds);
    const itemsById = new Map(menuRows.map(row => [
      String(row.item_id),
      mapMenuItem({ ...row, customizationGroups: groupsByItem.get(String(row.item_id)) || [] }),
    ]));
    let totalCents = 0;
    const orderLines = input.items.map(line => {
      const menuItem = itemsById.get(String(line.menuItemId));
      const priced = calculateOrderLine(menuItem, line.selections);
      totalCents += Math.round(priced.unitPrice * 100) * line.quantity;
      return { line, menuItem, priced };
    });
    if (!Number.isSafeInteger(totalCents) || totalCents < 1) {
      throw new HttpError(400, 'Order total is invalid.', 'INVALID_ORDER_TOTAL');
    }
    const total = totalCents / 100;
    await connection.execute(
      `INSERT INTO orders
         (order_code, customer_user_id, vendor_id, payment_method, status, payment_status,
          total_amount, pickup_location, pickup_code_iv, pickup_code_ciphertext,
          pickup_code_tag, pickup_code_hash)
       VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderCode, userId, input.vendorId, input.paymentMethod,
        input.paymentResult === 'success' ? 'successful' : 'failed',
        total, vendor.location, encryptedCode.iv, encryptedCode.ciphertext,
        encryptedCode.tag, pickupCodeHash(pickupCode, key),
      ],
    );
    const [orderRows] = await connection.execute(
      'SELECT order_id FROM orders WHERE order_code = ?',
      [orderCode],
    );
    const orderId = orderRows[0].order_id;
    for (const { line, menuItem, priced } of orderLines) {
      await connection.execute(
        `INSERT INTO order_items
           (order_id, item_id, item_name, unit_price, quantity, customization_summary, customizations_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId, menuItem.id, menuItem.name, priced.unitPrice, line.quantity,
          priced.customizationSummary, JSON.stringify(priced.customizations),
        ],
      );
    }
    await connection.execute(
      `INSERT INTO payments (order_id, payment_method, status, amount, completed_at)
       VALUES (?, ?, ?, ?, UTC_TIMESTAMP())`,
      [
        orderId, input.paymentMethod,
        input.paymentResult === 'success' ? 'successful' : 'failed',
        total,
      ],
    );
  });
  return getOrder(userId, orderCode);
}

async function retryPayment(userId, orderCode, result) {
  if (!demoPaymentsEnabled()) {
    throw new HttpError(503, 'Demo payments are disabled. Payment processing is not configured.', 'PAYMENTS_UNAVAILABLE');
  }
  await withTransaction(async connection => {
    const [rows] = await connection.execute(
      `SELECT o.order_id, o.payment_status, o.payment_method, o.total_amount
       FROM orders o
       WHERE o.order_code = ? AND o.customer_user_id = ?
       FOR UPDATE`,
      [orderCode, userId],
    );
    const order = rows[0];
    if (!order) throw new HttpError(404, 'Order not found.', 'ORDER_NOT_FOUND');
    if (order.payment_status === 'successful') {
      throw new HttpError(409, 'This order has already been paid.', 'PAYMENT_ALREADY_COMPLETE');
    }
    await connection.execute(
      `INSERT INTO payments (order_id, payment_method, status, amount, completed_at)
       VALUES (?, ?, ?, ?, UTC_TIMESTAMP())`,
      [order.order_id, order.payment_method, result === 'success' ? 'successful' : 'failed', order.total_amount],
    );
    await connection.execute(
      'UPDATE orders SET payment_status = ? WHERE order_id = ?',
      [result === 'success' ? 'successful' : 'failed', order.order_id],
    );
  });
  return getOrder(userId, orderCode);
}

module.exports = {
  createOrder,
  getFavorites,
  getOrder,
  getOrders,
  getShop,
  getShopMenu,
  listMenuItems,
  listShops,
  retryPayment,
  setMenuFavorite,
  setVendorFavorite,
};
