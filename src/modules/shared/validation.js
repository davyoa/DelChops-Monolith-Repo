'use strict';

const { HttpError } = require('../../middleware/errors');

function validate(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new HttpError(400, issue.message, 'VALIDATION_FAILED');
  }
  return result.data;
}

function positiveId(value, label = 'ID') {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, `${label} is invalid.`, 'INVALID_ID');
  }
  return id;
}

module.exports = { positiveId, validate };
