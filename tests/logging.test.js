'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { createRequestId, requestLogLevel, requestPath, serializeError } = require('../src/config/logging');
const { describeDatabaseOperation } = require('../src/config/db');

test('request paths omit query strings and fall back safely', () => {
  assert.equal(requestPath({ originalUrl: '/api/orders/17?pickupCode=private' }), '/api/orders/17');
  assert.equal(requestPath({ originalUrl: 'http://[invalid' }), '/');
});

test('request IDs preserve only safe supplied values', () => {
  const headers = {};
  const validId = createRequestId({ headers: { 'x-request-id': 'trace.test-123' } }, {
    setHeader: (name, value) => { headers[name] = value; },
  });
  assert.equal(validId, 'trace.test-123');
  assert.equal(headers['X-Request-Id'], validId);

  const generatedId = createRequestId({ headers: { 'x-request-id': 'bad id\r\nInjected: true' } }, {
    setHeader: (name, value) => { headers[name] = value; },
  });
  assert.match(generatedId, /^[A-Fa-f0-9-]{36}$/);
  assert.equal(headers['X-Request-Id'], generatedId);
});

test('request log levels suppress conditional responses and duplicate handled server errors', () => {
  assert.equal(requestLogLevel({}, { statusCode: 304, locals: {} }), 'silent');
  assert.equal(requestLogLevel({}, {
    statusCode: 503,
    locals: { errorCode: 'SERVER_CONFIGURATION_ERROR' },
  }), 'silent');
  assert.equal(requestLogLevel({}, { statusCode: 503, locals: {} }), 'error');
  assert.equal(requestLogLevel({}, { statusCode: 404, locals: {} }), 'warn');
});

test('database errors omit raw messages and SQL while preserving diagnostic metadata', () => {
  const error = Object.assign(new Error('SQL included sensitive-value'), {
    code: 'ER_ACCESS_DENIED_ERROR',
    errno: 1045,
    sql: 'SELECT * FROM users WHERE password = "sensitive-value"',
    sqlState: '28000',
    databaseOperation: 'SELECT users',
  });
  const serialized = serializeError(error);
  const output = JSON.stringify(serialized);

  assert.equal(serialized.code, 'ER_ACCESS_DENIED_ERROR');
  assert.equal(serialized.errno, 1045);
  assert.equal(serialized.databaseOperation, 'SELECT users');
  assert.doesNotMatch(output, /sensitive-value|password|SELECT \*/);
});

test('database operation summaries identify common SQL statements without values', () => {
  assert.equal(describeDatabaseOperation('UPDATE `users` SET password = ? WHERE id = ?'), 'UPDATE users');
  assert.equal(describeDatabaseOperation('SELECT * FROM `menu_items` WHERE id = ?'), 'SELECT menu_items');
});

test('production logger redacts sensitive root and nested fields', () => {
  const loggerPath = path.resolve(__dirname, '../src/config/logger');
  const script = `
    const logger = require(${JSON.stringify(loggerPath)});
    logger.info({
      password: 'password-sentinel',
      pickup_code_hash: 'pickup-sentinel',
      sql: 'sql-sentinel',
      req: {
        headers: { authorization: 'token-sentinel' },
        body: { password: 'nested-password-sentinel' },
      },
    }, 'redaction test');
  `;
  const result = spawnSync(process.execPath, ['-e', script], {
    encoding: 'utf8',
    env: { ...process.env, NODE_ENV: 'production' },
  });

  assert.equal(result.status, 0, result.stderr);
  const output = result.stdout.trim();
  assert.doesNotMatch(output, /sentinel/);
  const record = JSON.parse(output);
  assert.equal(record.password, '[REDACTED]');
  assert.equal(record.pickup_code_hash, '[REDACTED]');
  assert.equal(record.sql, '[REDACTED]');
  assert.equal(record.req.headers.authorization, '[REDACTED]');
  assert.equal(record.req.body.password, '[REDACTED]');
});
