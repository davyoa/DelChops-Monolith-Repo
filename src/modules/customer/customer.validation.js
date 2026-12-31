'use strict';

const { z } = require('zod');

const orderSchema = z.object({
  vendorId: z.number().int().positive(),
  paymentMethod: z.enum(['momo', 'card']),
  paymentResult: z.enum(['success', 'failure']),
  items: z.array(z.object({
    menuItemId: z.number().int().positive(),
    quantity: z.number().int().min(1).max(50),
    selections: z.object({
      template: z.record(z.unknown()).optional().default({}),
      groups: z.record(z.unknown()).optional().default({}),
    }).optional().default({ template: {}, groups: {} }),
  })).min(1).max(40),
});
const paymentResultSchema = z.object({ result: z.enum(['success', 'failure']) });
const favoriteSchema = z.object({ favorite: z.boolean() });

module.exports = { favoriteSchema, orderSchema, paymentResultSchema };
