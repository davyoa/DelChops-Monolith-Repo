'use strict';

const service = require('./notifications.service');
const { positiveId } = require('../shared/validation');

async function list(req, res) {
  res.json({ notifications: await service.listNotifications(req.user.user_id) });
}

async function markAllRead(req, res) {
  await service.markAllNotificationsRead(req.user.user_id);
  res.status(204).end();
}

async function markRead(req, res) {
  const notificationId = positiveId(req.params.id, 'Notification ID');
  await service.markNotificationRead(req.user.user_id, notificationId);
  res.status(204).end();
}

module.exports = { list, markAllRead, markRead };
