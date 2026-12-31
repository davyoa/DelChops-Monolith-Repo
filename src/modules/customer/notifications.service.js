'use strict';

const { query } = require('../../config/db');
const { HttpError } = require('../../middleware/errors');
const { formatDate } = require('../shared/orders');

async function listNotifications(userId) {
  const [rows] = await query(
    `SELECT n.notification_id, n.event_type, n.title, n.message, n.read_at, n.created_at,
            o.order_code, v.name AS vendor_name
     FROM notifications n
     JOIN orders o ON o.order_id = n.order_id
     JOIN vendors v ON v.vendor_id = o.vendor_id
     WHERE n.user_id = ?
     ORDER BY n.created_at DESC
     LIMIT 100`,
    [userId],
  );
  return rows.map(row => ({
    id: Number(row.notification_id),
    orderCode: row.order_code,
    vendor: row.vendor_name,
    title: row.title,
    message: row.message,
    timestamp: formatDate(row.created_at),
    read: Boolean(row.read_at),
  }));
}

async function markAllNotificationsRead(userId) {
  await query(
    'UPDATE notifications SET read_at = UTC_TIMESTAMP() WHERE user_id = ? AND read_at IS NULL',
    [userId],
  );
}

async function markNotificationRead(userId, notificationId) {
  const [result] = await query(
    'UPDATE notifications SET read_at = UTC_TIMESTAMP() WHERE notification_id = ? AND user_id = ?',
    [notificationId, userId],
  );
  if (result.affectedRows === 0) {
    const [rows] = await query(
      'SELECT notification_id FROM notifications WHERE notification_id = ? AND user_id = ?',
      [notificationId, userId],
    );
    if (!rows.length) {
      throw new HttpError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND');
    }
  }
}

module.exports = { listNotifications, markAllNotificationsRead, markNotificationRead };
