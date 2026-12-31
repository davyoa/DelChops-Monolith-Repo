'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateOrderLine } = require('../src/modules/shared/menu-pricing');

test('recalculates a custom single-choice price from saved menu options', () => {
  const line = calculateOrderLine({
    price: '10.00',
    template: 'none',
    customizationGroups: [{
      id: 4,
      name: 'Sauce',
      type: 'single',
      required: true,
      options: [{ id: 8, name: 'Shito', price: '2.50' }],
    }],
  }, {
    groups: { 4: 8 },
  });

  assert.equal(line.unitPrice, 12.5);
  assert.equal(line.customizationSummary, 'Sauce: Shito');
});

test('rejects missing required customizations and stale option ids', () => {
  const item = {
    price: 10,
    template: 'none',
    customizationGroups: [{
      id: 4,
      name: 'Side',
      type: 'single',
      required: true,
      options: [{ id: 8, name: 'Plantain', price: 3 }],
    }],
  };

  assert.throws(() => calculateOrderLine(item), /Choose an option for Side/);
  assert.throws(
    () => calculateOrderLine(item, { groups: { 4: 999 } }),
    /Choose a valid option for Side/,
  );
});

test('validates preset quantities and calculates the matching server price', () => {
  const line = calculateOrderLine({
    price: 20,
    template: 'rice',
    customizationGroups: [],
  }, {
    template: { extraRice: 2, chicken: 1, sauce: 'Shito', sides: ['Plantain'] },
  });

  assert.equal(line.unitPrice, 53);
  assert.equal(line.customizationSummary, '2 extra rice, 1 chicken, Shito, Plantain');
  assert.throws(
    () => calculateOrderLine({ price: 20, template: 'rice', customizationGroups: [] }, {
      template: { extraRice: 6 },
    }),
    /between 0 and 5/,
  );
});

test('charges selected quantity-group options and rejects unknown option ids', () => {
  const item = {
    price: 12,
    template: 'none',
    customizationGroups: [{
      id: 2,
      name: 'Extras',
      type: 'quantity',
      required: false,
      options: [{ id: 3, name: 'Egg', price: 1.5 }],
    }],
  };

  const line = calculateOrderLine(item, { groups: { 2: { 3: 2 } } });
  assert.equal(line.unitPrice, 15);
  assert.equal(line.customizationSummary, 'Extras: 2 × Egg');
  assert.throws(() => calculateOrderLine(item, { groups: { 2: { 99: 1 } } }), /invalid/);
});
