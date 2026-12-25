// src/shared/utils/authHelper.js
const crypto = require('crypto');
const config = require('../../config');

const addMs = (ms) => new Date(Date.now() + ms);

const authHelper = {
  // OTP 6 digit, CSPRNG (bukan Math.random)
  generateOtp: () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0'),

  otpExpiresAt: () => addMs(config.otp.expiresMinutes * 60 * 1000),
  refreshExpiresAt: () => addMs(config.jwt.refreshDays * 24 * 60 * 60 * 1000),

  buildJwtPayload(user, roles = [], permissions = []) {
    return {
      sub: user.userId,
      username: user.username,
      email: user.email,
      roles: roles.map((r) => r.roleCode),
      permissions: permissions.map((p) => p.permissionCode),
    };
  },

  buildAuthResponse(user, roles, permissions, accessToken, refreshToken) {
    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: config.jwt.accessExpiresIn,
      user: {
        userId: user.userId,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
      },
      roles: roles.map((r) => ({ roleId: r.roleId, roleCode: r.roleCode, roleName: r.roleName })),
      permissions: permissions.map((p) => p.permissionCode),
    };
  },
};

module.exports = authHelper;
