'use strict';

const { query } = require('../../config/db');
const { HttpError } = require('../../middleware/errors');
const { parseJson } = require('./catalog');
const { decryptPickupCode } = require('./pickup-code');

const orderStatuses = new Set(['pending', 'confirmed', 'preparing', 'ready', 'collected']);
const statusTransitions = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'collected',
};
const orderMessages = {
  confirmed: ['Order confirmed', shop => `${shop} confirmed your order and is getting it ready.`],
  preparing: ['Your order is being prepared', shop => `${shop} has started preparing your order.`],
  ready: ['Your order is ready for pickup', shop => `${shop} has prepared your order for pickup.`],
  collected: ['Order picked up', shop => `Your order from ${shop} has been picked up.`],
};

function formatDate(value) {
  return new Date(value).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function timestamp(value) {
  const result = new Date(value).getTime();
  return Number.isFinite(result) ? result : 0;
}

function mapOrderItems(rowsByOrder, orderId) {
  return (rowsByOrder.get(String(orderId)) || []).map(row => ({
    id: Number(row.order_item_id),
    menuItemId: row.item_id === null ? null : Number(row.item_id),
    cartKey: String(row.order_item_id),
    name: row.item_name,
    qty: Number(row.quantity),
    price: Number(row.unit_price),
    addonsSummary: row.customization_summary || '',
    customizations: parseJson(row.customizations_json, 'order customization'),
  }));
}

async function loadOrderItems(execute, orderIds) {
  if (!orderIds.length) return new Map();
  const placeholders = orderIds.map(() => '?').join(', ');
  const [rows] = await execute(
    `SELECT order_item_id, order_id, item_id, item_name, unit_price, quantity,
            customization_summary, customizations_json
     FROM order_items WHERE order_id IN (${placeholders}) ORDER BY order_item_id`,
    orderIds,
  );
  const grouped = new Map();
  for (const row of rows) {
    const key = String(row.order_id);
    const list = grouped.get(key) || [];
    list.push(row);
    grouped.set(key, list);
  }
  return grouped;
}

function customerOrder(row, itemRows, includePickupCode = false) {
  return {
    id: Number(row.order_id),
    code: row.order_code,
    vendorId: Number(row.vendor_id),
    vendor: row.vendor_name,
    date: formatDate(row.created_at),
    createdAt: timestamp(row.created_at),
    total: Number(row.total_amount),
    status: row.status,
    payment: row.payment_status,
    paymentMethod: row.payment_method === 'momo' ? 'Mobile Money' : 'Card',
    fulfillmentType: 'pickup',
    location: row.pickup_location,
    items: mapOrderItems(itemRows, row.order_id),
    pickupCode: includePickupCode && row.status === 'ready' ? decryptPickupCode(row) : null,
  };
}

function vendorOrder(row, itemRows) {
  return {
    code: row.order_code,
    vendorId: Number(row.vendor_id),
    customer: `${row.first_name} ${row.last_name}`.trim(),
    phone: row.customer_phone || '',
    location: row.pickup_location,
    items: mapOrderItems(itemRows, row.order_id),
    total: Number(row.total_amount),
    status: row.status,
    payment: row.payment_status,
    paymentMethod: row.payment_method === 'momo' ? 'Mobile Money' : 'Card',
    accepted: row.status !== 'pending',
    fulfillmentType: 'pickup',
    time: formatDate(row.created_at),
    createdAt: timestamp(row.created_at),
  };
}

async function loadCustomerOrders(userId, orderCode) {
  const values = [userId];
  let condition = 'o.customer_user_id = ?';
  if (orderCode) {
    condition += ' AND o.order_code = ?';
    values.push(orderCode);
  }
  const [rows] = await query(
    `SELECT o.*, v.name AS vendor_name
     FROM orders o JOIN vendors v ON v.vendor_id = o.vendor_id
     WHERE ${condition}
     ORDER BY o.created_at DESC`,
    values,
  );
  if (orderCode && !rows.length) throw new HttpError(404, 'Order not found.', 'ORDER_NOT_FOUND');
  const itemRows = await loadOrderItems(query, rows.map(row => row.order_id));
  return rows.map(row => customerOrder(row, itemRows, true));
}

async function loadVendorOrders(vendorId, orderCode) {
  const values = [vendorId, 'successful'];
  let condition = 'o.vendor_id = ? AND o.payment_status = ?';
  if (orderCode) {
    condition += ' AND o.order_code = ?';
    values.push(orderCode);
  }
  const [rows] = await query(
    `SELECT o.*, u.first_name, u.last_name, u.phone AS customer_phone
     FROM orders o JOIN users u ON u.user_id = o.customer_user_id
     WHERE ${condition}
     ORDER BY o.created_at ASC`,
    values,
  );
  if (orderCode && !rows.length) throw new HttpError(404, 'Order not found.', 'ORDER_NOT_FOUND');
  const itemRows = await loadOrderItems(query, rows.map(row => row.order_id));
  return rows.map(row => vendorOrder(row, itemRows));
}

module.exports = {
  formatDate,
  loadOrderItems,
  loadCustomerOrders,
  loadVendorOrders,
  orderMessages,
  orderStatuses,
  statusTransitions,
};
