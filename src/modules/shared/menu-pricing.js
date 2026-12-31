'use strict';

const { HttpError } = require('../../middleware/errors');

const TEMPLATE_PRICES = Object.freeze({
  rice: { extraRice: 5, chicken: 15, fish: 15, eggs: 4, sauce: 3, side: 5 },
  swallow: { extraSwallow: 4, protein: 12, soup: 5 },
  drink: { pearls: 5 },
});

const TEMPLATE_CHOICES = Object.freeze({
  rice: {
    sauce: new Set(['Shito', 'Green sauce', 'Stew']),
    sides: new Set(['Salad', 'Plantain']),
    quantities: ['extraRice', 'chicken', 'fish', 'eggs'],
  },
  swallow: {
    soup: new Set(['Palm nut', 'Groundnut', 'Light']),
    protein: new Set(['Fish', 'Meat']),
  },
  drink: {
    flavor: new Set(['Classic', 'Strawberry', 'Mango', 'Vanilla']),
  },
});

function toCents(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new HttpError(400, 'Menu price is invalid.', 'INVALID_MENU_PRICE');
  }
  return Math.round(amount * 100);
}

function boundedQuantity(value, field) {
  if (!Number.isInteger(value) || value < 0 || value > 5) {
    throw new HttpError(400, `${field} must be a whole number between 0 and 5.`, 'INVALID_CUSTOMIZATION');
  }
  return value;
}

function calculateTemplate(template, raw = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpError(400, 'Menu customization data is invalid.', 'INVALID_CUSTOMIZATION');
  }
  let cents = 0;
  const summary = [];
  const addQuantity = (field, label, unitPrice) => {
    const quantity = boundedQuantity(raw[field] ?? 0, field);
    if (quantity > 0) {
      cents += quantity * toCents(unitPrice);
      summary.push(`${quantity} ${label}`);
    }
  };

  if (template === 'none') {
    if (Object.keys(raw).length) {
      throw new HttpError(400, 'This menu item does not accept preset options.', 'INVALID_CUSTOMIZATION');
    }
    return { cents, summary };
  }
  if (!TEMPLATE_PRICES[template]) {
    throw new HttpError(400, 'Menu item preset is invalid.', 'INVALID_MENU_TEMPLATE');
  }

  if (template === 'rice') {
    const prices = TEMPLATE_PRICES.rice;
    for (const field of TEMPLATE_CHOICES.rice.quantities) {
      const labels = { extraRice: 'extra rice', chicken: 'chicken', fish: 'fish', eggs: 'egg' };
      addQuantity(field, labels[field], prices[field]);
    }
    const sauce = raw.sauce ?? '';
    if (sauce !== '' && !TEMPLATE_CHOICES.rice.sauce.has(sauce)) {
      throw new HttpError(400, 'Choose a valid sauce.', 'INVALID_CUSTOMIZATION');
    }
    if (sauce) {
      cents += toCents(prices.sauce);
      summary.push(sauce);
    }
    const sides = raw.sides ?? [];
    if (!Array.isArray(sides) || sides.some(side => !TEMPLATE_CHOICES.rice.sides.has(side))
      || new Set(sides).size !== sides.length) {
      throw new HttpError(400, 'Choose valid side options.', 'INVALID_CUSTOMIZATION');
    }
    cents += sides.length * toCents(prices.side);
    summary.push(...sides);
  } else if (template === 'swallow') {
    addQuantity('extraSwallow', 'extra swallow', TEMPLATE_PRICES.swallow.extraSwallow);
    const soup = raw.soup ?? '';
    if (soup !== '' && !TEMPLATE_CHOICES.swallow.soup.has(soup)) {
      throw new HttpError(400, 'Choose a valid soup.', 'INVALID_CUSTOMIZATION');
    }
    if (soup) {
      cents += toCents(TEMPLATE_PRICES.swallow.soup);
      summary.push(`${soup} soup`);
    }
    const protein = raw.swallowProtein ?? 'none';
    if (protein !== 'none' && !TEMPLATE_CHOICES.swallow.protein.has(protein)) {
      throw new HttpError(400, 'Choose a valid protein.', 'INVALID_CUSTOMIZATION');
    }
    if (protein !== 'none') {
      cents += toCents(TEMPLATE_PRICES.swallow.protein);
      summary.push(protein);
    }
  } else if (template === 'drink') {
    const flavor = raw.drinkFlavor ?? 'Classic';
    if (!TEMPLATE_CHOICES.drink.flavor.has(flavor)) {
      throw new HttpError(400, 'Choose a valid drink flavor.', 'INVALID_CUSTOMIZATION');
    }
    summary.push(flavor);
    if (raw.extraPearls !== undefined && typeof raw.extraPearls !== 'boolean') {
      throw new HttpError(400, 'Extra pearls selection is invalid.', 'INVALID_CUSTOMIZATION');
    }
    if (raw.extraPearls) {
      cents += toCents(TEMPLATE_PRICES.drink.pearls);
      summary.push('extra pearls');
    }
    if (raw.noIce !== undefined && typeof raw.noIce !== 'boolean') {
      throw new HttpError(400, 'Ice selection is invalid.', 'INVALID_CUSTOMIZATION');
    }
    if (raw.noIce) summary.push('no ice');
  }

  return { cents, summary };
}

function calculateCustomGroups(groups, raw = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpError(400, 'Menu customization data is invalid.', 'INVALID_CUSTOMIZATION');
  }
  const knownIds = new Set(groups.map(group => String(group.id)));
  if (Object.keys(raw).some(id => !knownIds.has(String(id)))) {
    throw new HttpError(400, 'A selected option group is no longer available.', 'INVALID_CUSTOMIZATION');
  }

  let cents = 0;
  const summary = [];
  for (const group of groups) {
    const selected = raw[String(group.id)];
    const options = group.options || [];
    const optionById = new Map(options.map(option => [String(option.id), option]));
    const addOption = (option, quantity = 1) => {
      cents += toCents(option.price) * quantity;
      summary.push(`${group.name}: ${quantity > 1 ? `${quantity} × ` : ''}${option.name}`);
    };

    if (group.type === 'single') {
      if (selected === undefined || selected === null || selected === '') {
        if (group.required) throw new HttpError(400, `Choose an option for ${group.name}.`, 'REQUIRED_CUSTOMIZATION');
        continue;
      }
      const option = optionById.get(String(selected));
      if (!option) throw new HttpError(400, `Choose a valid option for ${group.name}.`, 'INVALID_CUSTOMIZATION');
      addOption(option);
    } else if (group.type === 'multiple') {
      const selectedIds = selected ?? [];
      if (!Array.isArray(selectedIds) || new Set(selectedIds.map(String)).size !== selectedIds.length) {
        throw new HttpError(400, `Selections for ${group.name} are invalid.`, 'INVALID_CUSTOMIZATION');
      }
      const selectedOptions = selectedIds.map(id => optionById.get(String(id)));
      if (selectedOptions.some(option => !option)) {
        throw new HttpError(400, `Choose valid options for ${group.name}.`, 'INVALID_CUSTOMIZATION');
      }
      if (group.required && selectedOptions.length === 0) {
        throw new HttpError(400, `Choose at least one option for ${group.name}.`, 'REQUIRED_CUSTOMIZATION');
      }
      selectedOptions.forEach(option => addOption(option));
    } else if (group.type === 'quantity') {
      const quantities = selected ?? {};
      if (!quantities || typeof quantities !== 'object' || Array.isArray(quantities)
        || Object.keys(quantities).some(id => !optionById.has(String(id)))) {
        throw new HttpError(400, `Selections for ${group.name} are invalid.`, 'INVALID_CUSTOMIZATION');
      }
      let selectedCount = 0;
      for (const [optionId, quantityValue] of Object.entries(quantities)) {
        const quantity = boundedQuantity(quantityValue, group.name);
        if (quantity === 0) continue;
        selectedCount += quantity;
        addOption(optionById.get(String(optionId)), quantity);
      }
      if (group.required && selectedCount === 0) {
        throw new HttpError(400, `Choose at least one option for ${group.name}.`, 'REQUIRED_CUSTOMIZATION');
      }
    } else {
      throw new HttpError(400, `Selection type for ${group.name} is invalid.`, 'INVALID_CUSTOMIZATION');
    }
  }
  return { cents, summary };
}

function calculateOrderLine(menuItem, selections = {}) {
  const template = calculateTemplate(menuItem.template || 'none', selections.template || {});
  const custom = calculateCustomGroups(menuItem.customizationGroups || [], selections.groups || {});
  const unitCents = toCents(menuItem.price) + template.cents + custom.cents;
  return {
    unitPrice: unitCents / 100,
    customizationSummary: [...template.summary, ...custom.summary].join(', '),
    customizations: {
      template: selections.template || {},
      groups: selections.groups || {},
    },
  };
}

module.exports = { calculateOrderLine };
