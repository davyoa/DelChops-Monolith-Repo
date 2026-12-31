'use strict';

require('dotenv').config();

const mysql = require('mysql2/promise');
const { HttpError } = require('../middleware/errors');
const logger = require('./logger');
const { serializeError } = require('./logging');

let pool;

function getPool() {
  if (pool) return pool;

  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const database = process.env.DB_NAME;
  const port = Number(process.env.DB_PORT || 3306);
  if (!host || !user || !database || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new HttpError(503, 'Database configuration is incomplete.', 'DATABASE_UNAVAILABLE');
  }

  const connectionLimit = Number(process.env.DB_CONNECTION_LIMIT || 2);
  if (!Number.isInteger(connectionLimit) || connectionLimit < 1 || connectionLimit > 20) {
    throw new HttpError(503, 'Database connection limit is invalid.', 'DATABASE_UNAVAILABLE');
  }

  pool = mysql.createPool({
    host,
    port,
    user,
    password: process.env.DB_PASSWORD || '',
    database,
    waitForConnections: true,
    connectionLimit,
    queueLimit: 0,
    enableKeepAlive: true,
    timezone: 'Z',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
  });
  return pool;
}

async function query(sql, values = []) {
  try {
    return await getPool().execute(sql, values);
  } catch (error) {
    error.databaseOperation = describeDatabaseOperation(sql);
    throw error;
  }
}

function describeDatabaseOperation(sql) {
  const operation = sql.match(/^\s*(SELECT|INSERT|UPDATE|DELETE|REPLACE)\b/i)?.[1]?.toUpperCase()
    || 'QUERY';
  const table = sql.match(/^\s*UPDATE\s+`?([A-Za-z0-9_]+)/i)?.[1]
    || sql.match(/\b(?:FROM|INTO|JOIN)\s+`?([A-Za-z0-9_]+)/i)?.[1];
  return table ? `${operation} ${table}` : operation;
}

async function withTransaction(callback) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      logger.error({
        error: serializeError(rollbackError),
        databaseOperation: 'ROLLBACK',
      }, 'Database transaction rollback failed');
    }
    if (!error.databaseOperation) error.databaseOperation = 'transaction';
    throw error;
  } finally {
    connection.release();
  }
}

async function closePool() {
  if (!pool) return;
  const activePool = pool;
  pool = null;
  await activePool.end();
}

module.exports = { describeDatabaseOperation, getPool, query, withTransaction, closePool };
