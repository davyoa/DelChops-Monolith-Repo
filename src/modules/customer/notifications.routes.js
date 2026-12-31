'use strict';

const express = require('express');
const { requireUser } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errors');
const controller = require('./notifications.controller');

const router = express.Router();

router.get('/notifications', requireUser, asyncHandler(controller.list));
router.patch('/notifications/read-all', requireUser, asyncHandler(controller.markAllRead));
router.patch('/notifications/:id/read', requireUser, asyncHandler(controller.markRead));

module.exports = router;
