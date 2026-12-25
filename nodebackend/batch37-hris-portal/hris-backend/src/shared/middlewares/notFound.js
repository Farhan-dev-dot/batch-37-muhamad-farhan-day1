// src/shared/middlewares/notFound.js
const AppError = require('../utils/AppError');
module.exports = (req, res, next) =>
  next(new AppError(`Route ${req.method} ${req.originalUrl} tidak ditemukan`, 404));
