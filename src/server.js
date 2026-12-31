const app = require('./app');
const logger = require('./config/logger');
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  const server = app.listen(PORT, () => {
    logger.info({
      port: Number(PORT),
      environment: process.env.NODE_ENV || 'development',
    }, 'Delta Chops server listening');
  });
  server.on('error', error => {
    logger.fatal({ err: error, port: PORT }, 'Delta Chops server failed to start');
    process.exitCode = 1;
  });
}

module.exports = app;
