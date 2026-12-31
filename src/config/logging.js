'use strict';

const crypto = require('node:crypto');

function requestPath(req) {
  try {
    return new URL(req.originalUrl || req.url || '/', 'http://localhost').pathname;
  } catch {
    return '/';
  }
}

function createRequestId(req, res) {
  const suppliedId = req.headers['x-request-id'];
  const requestId = typeof suppliedId === 'string' && /^[A-Za-z0-9._-]{1,128}$/.test(suppliedId)
    ? suppliedId
    : crypto.randomUUID();
  res.setHeader('X-Request-Id', requestId);
  return requestId;
}

function requestLogLevel(req, res, error) {
  if (res.statusCode === 304 || (res.statusCode >= 500 && res.locals.errorCode)) return 'silent';
  if (error || res.statusCode >= 500) return 'error';
  if (res.statusCode >= 400) return 'warn';
  return 'info';
}

function serializeError(error) {
  const isDatabaseError = Number.isInteger(error.errno)
    || (typeof error.code === 'string' && error.code.startsWith('ER_'));
  const details = { type: error.name || 'Error' };

  if (error.code) details.code = error.code;
  if (Number.isInteger(error.status)) details.status = error.status;
  if (Number.isInteger(error.errno)) details.errno = error.errno;
  if (error.sqlState) details.sqlState = error.sqlState;
  if (error.databaseOperation) details.databaseOperation = error.databaseOperation;

  if (isDatabaseError) {
    if (error.stack) details.stack = error.stack.split('\n').slice(1).join('\n');
  } else {
    if (error.message) details.message = error.message;
    if (error.stack) details.stack = error.stack;
  }
  return details;
}

module.exports = { createRequestId, requestLogLevel, requestPath, serializeError };
