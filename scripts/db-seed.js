'use strict';

require('dotenv').config();

const path = require('node:path');
const { closePool, getPool } = require('../src/config/db');
const { executeSqlFile } = require('./run-sql-file');

async function run() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo database seeding is disabled when NODE_ENV=production.');
  }

  const pool = getPool();
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    let count;
    try {
      count = await executeSqlFile(
        connection,
        path.join(__dirname, '..', 'database_seed.sql'),
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    console.log(`Demo data inserted (${count} seed statements).`);
    console.log('Vendor: demo-vendor@example.test / DemoVendor123!');
    console.log('Customer: demo-customer@example.test / DemoCustomer123!');
  } finally {
    if (connection) connection.release();
    await closePool();
  }
}

if (require.main === module) {
  run().catch(error => {
    console.error('Database seeding failed.', error.message);
    process.exitCode = 1;
  });
}

module.exports = { run };
