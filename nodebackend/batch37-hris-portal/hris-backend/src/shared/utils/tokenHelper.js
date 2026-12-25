// src/shared/utils/tokenHelper.js
const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const config = require('../../config');
const AppError = require('./AppError');

const tokenHelper = {
  signAccess(payload) {
    return jwt.sign(payload, config.jwt.accessSecret, {
      algorithm: 'HS256',
      expiresIn: config.jwt.accessExpiresIn,
      jwtid: uuid(),
    });
  },

  verifyAccess(token) {
    try {
      return jwt.verify(token, config.jwt.accessSecret, { algorithms: ['HS256'] });
    } catch (err) {
      if (err.name === 'TokenExpiredError') throw new AppError('Token sudah expired', 401);
      throw new AppError('Token tidak valid', 401);
    }
  },

  decode(token) {
    return jwt.decode(token);
  },
};

module.exports = tokenHelper;
