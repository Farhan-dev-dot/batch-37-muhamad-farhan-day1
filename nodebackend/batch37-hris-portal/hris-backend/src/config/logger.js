// src/config/logger.js
const pino = require('pino');
const config = require('./index');

module.exports = pino({
  level: config.isProd ? 'info' : 'debug',
  redact: ['req.headers.authorization', 'password', 'otp', 'refreshToken'],
});
