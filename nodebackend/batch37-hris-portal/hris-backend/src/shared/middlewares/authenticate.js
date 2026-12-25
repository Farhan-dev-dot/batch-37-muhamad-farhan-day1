// src/shared/middlewares/authenticate.js
const AppError = require('../utils/AppError');
const tokenHelper = require('../utils/tokenHelper');

// Factory: dependency (cek JTI revoked) di-inject, bukan di-import langsung
const createAuthenticate = ({ isJtiRevoked }) => async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw new AppError('Token tidak ditemukan', 401);

    const payload = tokenHelper.verifyAccess(token);
    if (await isJtiRevoked(payload.jti)) throw new AppError('Token sudah dicabut', 401);

    req.user = {
      userId: payload.sub,
      jti: payload.jti,
      roles: payload.roles || [],
      permissions: payload.permissions || [],
    };
    next();
  } catch (e) { next(e); }
};

module.exports = createAuthenticate;
