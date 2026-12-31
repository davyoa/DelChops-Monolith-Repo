'use strict';

require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const pinoHttp = require('pino-http');
const path = require('node:path');
const logger = require('./config/logger');
const { createRequestId, requestLogLevel, requestPath, serializeError } = require('./config/logging');
const api = require('./routes/api');
const { HttpError } = require('./middleware/errors');

const app = express();
const frontendDirectory = path.join(__dirname, 'frontend');
const modulesDirectory = path.join(__dirname, '..', 'node_modules');

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(pinoHttp({
  logger,
  genReqId: createRequestId,
  customAttributeKeys: {
    req: 'request',
    res: 'response',
    err: 'error',
    responseTime: 'durationMs',
    reqId: 'requestId',
  },
  serializers: {
    req: req => ({
      id: req.id,
      method: req.method,
      path: requestPath(req),
    }),
    res: res => ({ statusCode: res.statusCode }),
  },
  customProps: (req, res) => ({
    requestId: req.id,
    ...(res.locals.errorCode ? { errorCode: res.locals.errorCode } : {}),
  }),
  customSuccessMessage: req => `${req.method} ${requestPath(req)} completed`,
  customErrorMessage: (req, res) => `${req.method} ${requestPath(req)} failed (${res.statusCode})`,
  customLogLevel: requestLogLevel,
  autoLogging: {
    ignore: req => /^\/(?:vendor|css|js|images)\//.test(requestPath(req)),
  },
}));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '32kb' }));

app.use('/api', api);
app.use('/vendor/alpinejs', express.static(path.join(modulesDirectory, 'alpinejs', 'dist')));
app.use('/vendor/lucide', express.static(path.join(modulesDirectory, 'lucide', 'dist', 'umd')));
app.use('/vendor/fonts', express.static(path.join(modulesDirectory, '@fontsource', 'nunito-sans')));
app.use(express.static(frontendDirectory));

app.get('*', (req, res, next) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    next(new HttpError(404, 'API route not found.', 'API_ROUTE_NOT_FOUND'));
    return;
  }
  if (!req.accepts('html')) {
    next(new HttpError(404, 'Resource not found.', 'NOT_FOUND'));
    return;
  }
  res.sendFile(path.join(frontendDirectory, 'index.html'));
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  let status = Number.isInteger(err.status) ? err.status : 500;
  let code = err.code || 'INTERNAL_SERVER_ERROR';
  let message = status < 500 ? err.message : 'The server could not complete the request.';
  if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    code = 'DUPLICATE_RECORD';
    message = 'A record with those details already exists.';
  }
  res.locals.errorCode = code;
  if (status >= 500) {
    req.log.error({
      statusCode: status,
      errorCode: code,
      errorDetails: serializeError(err),
    }, 'Request failed');
  }
  res.status(status).json({ error: message, code, requestId: req.id });
});

module.exports = app;
