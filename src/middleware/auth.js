'use strict';

const crypto = require('node:crypto');
const { query } = require('../config/db');
const { HttpError, asyncHandler } = require('./errors');

const COOKIE_NAME = 'dc_session';
const DEFAULT_TTL_HOURS = 168;

function sessionTtlHours() {
  const ttl = Number(process.env.SESSION_TTL_HOURS || DEFAULT_TTL_HOURS);
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > 720) {
    throw new HttpError(503, 'Session lifetime configuration is invalid.', 'SERVER_CONFIGURATION_ERROR');
  }
  return ttl;
}

function parseCookies(header = '') {
  const cookies = {};
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    const name = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (!name) continue;
    try {
      cookies[name] = decodeURIComponent(value);
    } catch {
      throw new HttpError(400, 'Malformed session cookie.', 'INVALID_COOKIE');
    }
  }
  return cookies;
}

function cookieHeader(token, maxAge) {
  const parts = [`${COOKIE_NAME}=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest();
}

async function createSession(userId, res) {
  const token = crypto.randomBytes(32).toString('base64url');
  const ttl = sessionTtlHours();
  const expiresAt = new Date(Date.now() + ttl * 60 * 60 * 1000);
  await query(
    'INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [userId, hashToken(token), expiresAt],
  );
  res.append('Set-Cookie', cookieHeader(token, ttl * 60 * 60));
}

async function revokeSession(req, res) {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  if (token) {
    await query(
      'UPDATE user_sessions SET revoked_at = UTC_TIMESTAMP() WHERE token_hash = ? AND revoked_at IS NULL',
      [hashToken(token)],
    );
  }
  res.append('Set-Cookie', cookieHeader('', 0));
}

async function currentSession(token) {
  const [rows] = await query(
    `SELECT u.user_id, u.email, u.first_name, u.last_name, u.phone, u.is_active, u.email_verified_at
     FROM user_sessions s
     JOIN users u ON u.user_id = s.user_id
     WHERE s.token_hash = ? AND s.revoked_at IS NULL
       AND s.expires_at > UTC_TIMESTAMP() AND u.is_active = TRUE
     LIMIT 1`,
    [hashToken(token)],
  );
  return rows[0] || null;
}

const requireUser = asyncHandler(async (req, res, next) => {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  if (!token) throw new HttpError(401, 'Sign in to continue.', 'AUTHENTICATION_REQUIRED');
  const user = await currentSession(token);
  if (!user) throw new HttpError(401, 'Your session has expired. Please sign in again.', 'SESSION_EXPIRED');
  req.user = user;
  next();
});

const optionalUser = asyncHandler(async (req, res, next) => {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  req.user = token ? await currentSession(token) : null;
  next();
});

function publicUser(row, shop = null) {
  if (!row) return null;
  return {
    id: Number(row.user_id),
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    name: `${row.first_name} ${row.last_name}`.trim(),
    phone: row.phone || '',
    active: Boolean(row.is_active),
    emailVerified: Boolean(row.email_verified_at),
    hasVendor: Boolean(shop),
    vendorId: shop ? Number(shop.vendor_id) : null,
  };
}

module.exports = {
  COOKIE_NAME,
  createSession,
  currentSession,
  hashToken,
  optionalUser,
  parseCookies,
  publicUser,
  requireUser,
  revokeSession,
};
