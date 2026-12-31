'use strict';

const service = require('./auth.service');
const { loginSchema, profileSchema, signupSchema } = require('./auth.validation');
const { validate } = require('../shared/validation');

async function currentAccount(req, res) {
  res.json(await service.getCurrentAccount(req.user));
}

async function signup(req, res) {
  const input = validate(signupSchema, req.body);
  res.status(201).json(await service.signup(input, res));
}

async function login(req, res) {
  const input = validate(loginSchema, req.body);
  res.json(await service.login(input, res));
}

async function logout(req, res) {
  await service.logout(req, res);
  res.status(204).end();
}

async function updateProfile(req, res) {
  const input = validate(profileSchema, req.body);
  res.json(await service.updateProfile(req.user.user_id, input));
}

module.exports = { currentAccount, login, logout, signup, updateProfile };
