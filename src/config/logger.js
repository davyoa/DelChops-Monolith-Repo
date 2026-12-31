'use strict';

const pino = require('pino');

const isProduction = process.env.NODE_ENV === 'production';
const loggerOptions = {
  level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
  base: {
    service: 'delchops',
    environment: process.env.NODE_ENV || 'development',
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers.set-cookie',
      'req.body.email',
      'req.body.password',
      'req.body.phone',
      'req.body.pickupCode',
      'password',
      'password_hash',
      'token',
      'accessToken',
      'refreshToken',
      'authorization',
      'cookie',
      'pickupCode',
      'pickup_code_iv',
      'pickup_code_ciphertext',
      'pickup_code_tag',
      'pickup_code_hash',
      'encryptionKey',
      'secret',
      'sql',
      'query',
      'values',
      'params',
      '*.password',
      '*.password_hash',
      '*.token',
      '*.accessToken',
      '*.refreshToken',
      '*.authorization',
      '*.cookie',
      '*.pickupCode',
      '*.pickup_code_ciphertext',
      '*.pickup_code_hash',
      '*.encryptionKey',
      '*.secret',
      '*.sql',
      '*.query',
      '*.values',
      '*.params',
    ],
    censor: '[REDACTED]',
  },
};

if (!isProduction) {
  loggerOptions.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
      singleLine: true,
    },
  };
}

const logger = pino(loggerOptions);

module.exports = logger;
