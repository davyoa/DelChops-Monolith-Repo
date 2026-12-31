'use strict';

const { z } = require('zod');

const categories = ['Meals', 'Quick Meals', 'Snacks', 'Drinks'];
const templates = ['none', 'rice', 'swallow', 'drink'];

const shopSchema = z.object({
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(500).default(''),
  location: z.string().trim().min(1).max(200),
  phone: z.string().trim().min(1).max(30),
  categories: z.array(z.enum(categories)).min(1).max(categories.length),
  openingTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  closingTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  prepMinutes: z.number().int().refine(value => [10, 15, 20, 30, 45, 60].includes(value)),
  isOpen: z.boolean().optional(),
});
const groupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  type: z.enum(['single', 'multiple', 'quantity']),
  required: z.boolean(),
  options: z.array(z.object({
    name: z.string().trim().min(1).max(100),
    price: z.number().finite().min(0).max(1000000),
  })).min(1).max(40),
});
const menuSchema = z.object({
  name: z.string().trim().min(1).max(150),
  desc: z.string().trim().min(1).max(500),
  price: z.number().finite().positive().max(1000000),
  category: z.enum(categories),
  template: z.enum(templates),
  available: z.boolean(),
  customizationGroups: z.array(groupSchema).max(20),
});
const availabilitySchema = z.object({ available: z.boolean() });
const openSchema = z.object({ open: z.boolean() });
const statusSchema = z.object({
  status: z.enum(['confirmed', 'preparing', 'ready', 'collected']),
  pickupCode: z.string().regex(/^\d{6}$/).optional(),
});

module.exports = {
  availabilitySchema,
  menuSchema,
  openSchema,
  shopSchema,
  statusSchema,
};
