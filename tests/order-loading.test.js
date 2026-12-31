'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOrderItems } = require('../src/modules/shared/orders');

test('loads and groups order items through the shared query function', async () => {
  const expectedRows = [
    { order_id: 12, order_item_id: 120 },
    { order_id: 13, order_item_id: 130 },
  ];
  let executedSql;
  let executedValues;

  const result = await loadOrderItems(async (sql, values) => {
    executedSql = sql;
    executedValues = values;
    return [expectedRows, []];
  }, [12, 13]);

  assert.match(executedSql, /order_id IN \(\?, \?\)/);
  assert.deepEqual(executedValues, [12, 13]);
  assert.deepEqual(result.get('12'), [expectedRows[0]]);
  assert.deepEqual(result.get('13'), [expectedRows[1]]);
});

test('does not query when there are no order IDs', async () => {
  let queried = false;
  const result = await loadOrderItems(async () => {
    queried = true;
    return [[], []];
  }, []);

  assert.equal(queried, false);
  assert.equal(result.size, 0);
});
