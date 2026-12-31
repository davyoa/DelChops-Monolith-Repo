'use strict';

const fs = require('node:fs/promises');

function splitStatements(sql) {
  const withoutLineComments = sql
    .split(/\r?\n/)
    .filter(line => !line.trim().startsWith('--'))
    .join('\n');
  return withoutLineComments
    .split(/;\s*(?:\r?\n|$)/)
    .map(statement => statement.trim())
    .filter(Boolean);
}

async function executeSqlFile(connection, filePath) {
  const sql = await fs.readFile(filePath, 'utf8');
  const statements = splitStatements(sql);
  for (const statement of statements) {
    await connection.query(statement);
  }
  return statements.length;
}

module.exports = { executeSqlFile, splitStatements };
