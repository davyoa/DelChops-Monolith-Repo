'use strict';

const crypto = require('node:crypto');
const { HttpError } = require('../../middleware/errors');

function pickupEncryptionKey(value = process.env.PICKUP_CODE_ENCRYPTION_KEY || '') {
  if (!/^[a-f0-9]{64}$/i.test(value)) {
    throw new HttpError(503, 'Pickup code encryption is not configured.', 'SERVER_CONFIGURATION_ERROR');
  }
  return Buffer.from(value, 'hex');
}

function encryptPickupCode(code, key) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(code, 'utf8'), cipher.final()]);
  return { iv, ciphertext, tag: cipher.getAuthTag() };
}

function decryptPickupCode(orderRow) {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    pickupEncryptionKey(),
    orderRow.pickup_code_iv,
  );
  decipher.setAuthTag(orderRow.pickup_code_tag);
  return Buffer.concat([
    decipher.update(orderRow.pickup_code_ciphertext),
    decipher.final(),
  ]).toString('utf8');
}

function pickupCodeHash(code, key) {
  return crypto.createHmac('sha256', key).update(code).digest();
}

module.exports = {
  decryptPickupCode,
  encryptPickupCode,
  pickupCodeHash,
  pickupEncryptionKey,
};
