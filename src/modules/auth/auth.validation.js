'use strict';

const { z } = require('zod');

const signupSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  phone: z.string().trim().max(30).optional().default(''),
});
const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});
const profileSchema = z.object({
  name: z.string().trim().min(1).max(201),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30),
});

module.exports = { loginSchema, profileSchema, signupSchema };
