'use strict';

const express = require('express');
const { query } = require('../config/db');
const { HttpError, asyncHandler } = require('../middleware/errors');
const authRoutes = require('../modules/auth/auth.routes');
const customerRoutes = require('../modules/customer/customer.routes');
const notificationRoutes = require('../modules/customer/notifications.routes');
const vendorRoutes = require('../modules/vendor/vendor.routes');

const router = express.Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.get('/health/ready', asyncHandler(async (req, res) => {
  await query('SELECT 1');
  res.json({ status: 'ready', database: 'connected' });
}));

router.use(authRoutes);
router.use(customerRoutes);
router.use(notificationRoutes);
router.use(vendorRoutes);
router.use((req, res, next) => next(new HttpError(404, 'API route not found.', 'API_ROUTE_NOT_FOUND')));

module.exports = router;
