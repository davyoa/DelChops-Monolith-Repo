'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const { splitStatements } = require('../scripts/run-sql-file');

test('splits SQL statements and ignores whole-line comments', () => {
  assert.deepEqual(
    splitStatements('-- first comment\nCREATE TABLE sample (id INT);\n-- next\nINSERT INTO sample VALUES (1);'),
    ['CREATE TABLE sample (id INT)', 'INSERT INTO sample VALUES (1)'],
  );
});

test('the demo account hashes match the documented passwords', async () => {
  const vendorHash = '$2a$12$BSH/K8zxxrxsb493tQnaO.qNpC.HzKcy2hLE2gVjBSAVLpZmEqhre';
  const customerHash = '$2a$12$k1RQjuM2hOor18KW1FF16.m4h8B7ULbUSJGFa92JHTlKmYD32UESa';

  assert.equal(await bcrypt.compare('DemoVendor123!', vendorHash), true);
  assert.equal(await bcrypt.compare('DemoCustomer123!', customerHash), true);
});
