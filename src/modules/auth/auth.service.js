'use strict';

const bcrypt = require('bcryptjs');
const { query } = require('../../config/db');
const {
  createSession,
  publicUser,
  revokeSession,
} = require('../../middleware/auth');
const { loadShopByUser, mapShop } = require('../shared/catalog');
const { HttpError } = require('../../middleware/errors');

async function getCurrentAccount(user) {
  if (!user) return { user: null, shop: null };
  const shop = await loadShopByUser(user.user_id);
  return { user: publicUser(user, shop), shop: mapShop(shop) };
}

async function signup(input, response) {
  const email = input.email.toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, 12);
  const [result] = await query(
    `INSERT INTO users (email, password_hash, first_name, last_name, phone)
     VALUES (?, ?, ?, ?, ?)`,
    [email, passwordHash, input.firstName, input.lastName, input.phone || null],
  );
  const [rows] = await query('SELECT * FROM users WHERE user_id = ?', [result.insertId]);
  await createSession(result.insertId, response);
  return { user: publicUser(rows[0]), shop: null };
}

async function login(input, response) {
  const [rows] = await query(
    'SELECT * FROM users WHERE email = ? AND is_active = TRUE LIMIT 1',
    [input.email.toLowerCase()],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(input.password, user.password_hash))) {
    throw new HttpError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS');
  }
  await query('UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE user_id = ?', [user.user_id]);
  const shop = await loadShopByUser(user.user_id);
  await createSession(user.user_id, response);
  return { user: publicUser(user, shop), shop: mapShop(shop) };
}

async function logout(request, response) {
  await revokeSession(request, response);
}

async function updateProfile(userId, input) {
  const parts = input.name.split(/\s+/);
  const firstName = parts.shift();
  const lastName = parts.join(' ');
  const email = input.email.toLowerCase();
  await query(
    `UPDATE users
     SET first_name = ?, last_name = ?,
         email_verified_at = IF(email = ?, email_verified_at, NULL),
         email = ?, phone = ?
     WHERE user_id = ?`,
    [firstName, lastName, email, email, input.phone || null, userId],
  );
  const [rows] = await query('SELECT * FROM users WHERE user_id = ?', [userId]);
  const shop = await loadShopByUser(userId);
  return { user: publicUser(rows[0], shop) };
}

module.exports = { getCurrentAccount, login, logout, signup, updateProfile };
