'use strict';

const express = require('express');
const { requireUser } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errors');
const controller = require('./vendor.controller');

const router = express.Router();

router.get('/vendor/shop', requireUser, asyncHandler(controller.getShop));
router.put('/vendor/shop', requireUser, asyncHandler(controller.saveShop));
router.patch('/vendor/shop/open', requireUser, asyncHandler(controller.setShopOpen));
router.get('/vendor/menu', requireUser, asyncHandler(controller.listMenu));
router.post('/vendor/menu', requireUser, asyncHandler(controller.createMenuItem));
router.put('/vendor/menu/:id', requireUser, asyncHandler(controller.updateMenuItem));
router.delete('/vendor/menu/:id', requireUser, asyncHandler(controller.deleteMenuItem));
router.patch('/vendor/menu/:id/availability', requireUser, asyncHandler(controller.setMenuItemAvailability));
router.get('/vendor/orders', requireUser, asyncHandler(controller.getOrders));
router.patch('/vendor/orders/:code/status', requireUser, asyncHandler(controller.updateOrderStatus));

module.exports = router;
