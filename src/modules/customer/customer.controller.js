'use strict';

const service = require('./customer.service');
const { favoriteSchema, orderSchema, paymentResultSchema } = require('./customer.validation');
const { positiveId, validate } = require('../shared/validation');

async function listShops(req, res) {
  res.json({ shops: await service.listShops() });
}

async function listMenuItems(req, res) {
  res.json({ items: await service.listMenuItems() });
}

async function getShop(req, res) {
  res.json({ shop: await service.getShop(positiveId(req.params.id, 'Shop ID')) });
}

async function getShopMenu(req, res) {
  res.json({ items: await service.getShopMenu(positiveId(req.params.id, 'Shop ID')) });
}

async function getFavorites(req, res) {
  res.json(await service.getFavorites(req.user.user_id));
}

async function setVendorFavorite(req, res) {
  const vendorId = positiveId(req.params.id, 'Shop ID');
  const { favorite } = validate(favoriteSchema, req.body);
  res.json(await service.setVendorFavorite(req.user.user_id, vendorId, favorite));
}

async function setMenuFavorite(req, res) {
  const itemId = positiveId(req.params.id, 'Menu item ID');
  const { favorite } = validate(favoriteSchema, req.body);
  res.json(await service.setMenuFavorite(req.user.user_id, itemId, favorite));
}

async function getOrders(req, res) {
  res.json({ orders: await service.getOrders(req.user.user_id) });
}

async function getOrder(req, res) {
  const order = await service.getOrder(req.user.user_id, req.params.code);
  res.json({ order });
}

async function createOrder(req, res) {
  const input = validate(orderSchema, req.body);
  const order = await service.createOrder(req.user.user_id, input);
  res.status(201).json({ order });
}

async function retryPayment(req, res) {
  const { result } = validate(paymentResultSchema, req.body);
  const order = await service.retryPayment(req.user.user_id, req.params.code, result);
  res.json({ order });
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
