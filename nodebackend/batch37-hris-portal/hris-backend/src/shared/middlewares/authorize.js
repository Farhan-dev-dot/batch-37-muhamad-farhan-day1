// src/shared/middlewares/authorize.js
const AppError = require('../utils/AppError');

// authorize('user:read') -> harus punya salah satu permission
const authorize = (...required) => (req, res, next) => {
  const owned = req.user?.permissions || [];
  const isSuper = req.user?.roles?.includes('SUPER_ADMIN');
  if (isSuper || required.some((p) => owned.includes(p))) return next();
  next(new AppError('Tidak punya akses', 403));
};

module.exports = authorize;
