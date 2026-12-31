'use strict';

require('dotenv').config();

const path = require('node:path');
const { closePool, getPool } = require('../src/config/db');
const { executeSqlFile } = require('./run-sql-file');

async function run() {
  const pool = getPool();
  let connection;
  try {
    connection = await pool.getConnection();
    const count = await executeSqlFile(
      connection,
      path.join(__dirname, '..', 'database.sql'),
    );
    console.log(`Database setup complete (${count} schema statements).`);
  } finally {
    if (connection) connection.release();
    await closePool();
  }
}

if (require.main === module) {
  run().catch(error => {
    console.error('Database setup failed.', error.message);
    process.exitCode = 1;
  });
}

module.exports = { run };
