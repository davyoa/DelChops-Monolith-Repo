'use strict';

const service = require('./vendor.service');
const {
  availabilitySchema,
  menuSchema,
  openSchema,
  shopSchema,
  statusSchema,
} = require('./vendor.validation');
const { positiveId, validate } = require('../shared/validation');

async function getShop(req, res) {
  res.json({ shop: await service.getShop(req.user.user_id) });
}

async function saveShop(req, res) {
  const input = validate(shopSchema, req.body);
  res.json({ shop: await service.saveShop(req.user.user_id, input) });
}

async function setShopOpen(req, res) {
  const { open } = validate(openSchema, req.body);
  res.json({ shop: await service.setShopOpen(req.user.user_id, open) });
}

async function listMenu(req, res) {
  res.json({ items: await service.listMenu(req.user.user_id) });
}

async function createMenuItem(req, res) {
  const input = validate(menuSchema, req.body);
  const item = await service.createMenuItem(req.user.user_id, input);
  res.status(201).json({ item });
}

async function updateMenuItem(req, res) {
  const itemId = positiveId(req.params.id, 'Menu item ID');
  const input = validate(menuSchema, req.body);
  res.json({ item: await service.updateMenuItem(req.user.user_id, itemId, input) });
}

async function deleteMenuItem(req, res) {
  const itemId = positiveId(req.params.id, 'Menu item ID');
  await service.deleteMenuItem(req.user.user_id, itemId);
  res.status(204).end();
}

async function setMenuItemAvailability(req, res) {
  const itemId = positiveId(req.params.id, 'Menu item ID');
  const { available } = validate(availabilitySchema, req.body);
  res.json({
    item: await service.setMenuItemAvailability(req.user.user_id, itemId, available),
  });
}

async function getOrders(req, res) {
  res.json({ orders: await service.getOrders(req.user.user_id) });
}

async function updateOrderStatus(req, res) {
  const input = validate(statusSchema, req.body);
  const order = await service.updateOrderStatus(req.user.user_id, req.params.code, input);
  res.json({ order });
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
