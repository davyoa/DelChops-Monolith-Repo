'use strict';

const express = require('express');
const { requireUser } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errors');
const controller = require('./customer.controller');

const router = express.Router();

router.get('/shops', asyncHandler(controller.listShops));
router.get('/menu-items', asyncHandler(controller.listMenuItems));
router.get('/shops/:id', asyncHandler(controller.getShop));
router.get('/shops/:id/menu', asyncHandler(controller.getShopMenu));
router.get('/favorites', requireUser, asyncHandler(controller.getFavorites));
router.put('/favorites/vendors/:id', requireUser, asyncHandler(controller.setVendorFavorite));
router.put('/favorites/menu-items/:id', requireUser, asyncHandler(controller.setMenuFavorite));
router.get('/orders', requireUser, asyncHandler(controller.getOrders));
router.get('/orders/:code', requireUser, asyncHandler(controller.getOrder));
router.post('/orders', requireUser, asyncHandler(controller.createOrder));
router.post('/orders/:code/demo-payment', requireUser, asyncHandler(controller.retryPayment));

module.exports = router;
