// src/modules/auth/auth.service.js
const argon2 = require('argon2');
const { v4: uuid } = require('uuid');
const config = require('../../config');
const AppError = require('../../shared/utils/AppError');
const tokenHelper = require('../../shared/utils/tokenHelper');
const emailService = require('../../shared/utils/emailService');
const authHelper = require('../../shared/utils/authHelper');

// Factory + Dependency Injection
const createAuthService = (authRepository) => {

  const logger = require('../../config/logger');

  // Dipakai signup/sendOtp: buat OTP, simpan hash, kirim email
  const issueOtp = async (user, purpose) => {
    const otp = authHelper.generateOtp();
    const otpHash = await argon2.hash(otp, config.argon2Otp);
    await authRepository.createOtp({
      userId: user.userId, otpHash, purpose, expiresAt: authHelper.otpExpiresAt(),
    });

    try {
      await emailService.sendOtp({ to: user.email, username: user.username, otp, purpose });
    } catch (err) {
      // OTP sudah tersimpan; user bisa minta kirim ulang
      logger.error({ err, to: user.email }, 'Gagal mengirim email OTP');
    }
  };

  // Sebelumnya blok ini di-copy 3x (verifyOtp, login, refresh)
  const issueTokens = async (user, meta) => {
    const { roles, permissions } = await authRepository.getUserRolesAndPermissions(user.userId);
    const accessToken = tokenHelper.signAccess(authHelper.buildJwtPayload(user, roles, permissions));
    const refreshToken = uuid();
    const decoded = tokenHelper.decode(accessToken);

    await Promise.all([
      authRepository.saveToken({
        userId: user.userId, tokenType: 'ACCESS_JTI', tokenValue: decoded.jti,
        expiresAt: new Date(decoded.exp * 1000), ipAddress: meta.ip,
      }),
      authRepository.saveToken({
        userId: user.userId, tokenType: 'REFRESH', tokenValue: refreshToken,
        expiresAt: authHelper.refreshExpiresAt(), deviceInfo: meta.userAgent, ipAddress: meta.ip,
      }),
    ]);

    return authHelper.buildAuthResponse(user, roles, permissions, accessToken, refreshToken);
  };

  return {
    // SIGNUP
    async signup({ username, email, password, fullName }, meta = {}) {
      const [existEmail, existUsername] = await Promise.all([
        authRepository.findByEmail(email),
        authRepository.findByUsername(username),
      ]);
      if (existEmail) throw new AppError('Email sudah terdaftar', 409);
      if (existUsername) throw new AppError('Username sudah dipakai', 409);

      const passwordHash = await argon2.hash(password, config.argon2);
      const userId = await authRepository.createUserWithDefaultRole({ username, email, passwordHash, fullName });

      await issueOtp({ userId, email, username }, 'EMAIL_VERIFY');

      await authRepository.createAuditLog({
        userId, action: 'REGISTER', status: 'SUCCESS',
        ipAddress: meta.ip, userAgent: meta.userAgent, detail: `User ${username} registered`,
      });

      return { userId, email, message: `OTP verifikasi telah dikirim ke ${email}` };
    },

    // SEND OTP
    async sendOtp({ email, purpose }) {
      const user = await authRepository.findByEmail(email);
      if (!user) throw new AppError('Email tidak ditemukan', 404);
      if (purpose === 'EMAIL_VERIFY' && user.isActive) throw new AppError('Akun sudah terverifikasi', 400);

      await issueOtp(user, purpose);
      return { message: `OTP baru telah dikirim ke ${email}` };
    },

    // VERIFY OTP
    async verifyOtp({ email, otp, purpose }, meta = {}) {
      const user = await authRepository.findByEmail(email);
      if (!user) throw new AppError('Email tidak ditemukan', 404);

      const otpRecord = await authRepository.findActiveOtp(user.userId, purpose);
      if (!otpRecord) throw new AppError('OTP tidak valid atau sudah expired. Minta OTP baru.', 400);

      if (otpRecord.attempts >= otpRecord.maxAttempts) {
        await authRepository.markOtpUsed(otpRecord.otpId);
        throw new AppError('Terlalu banyak percobaan. Minta OTP baru.', 429);
      }

      const valid = await argon2.verify(otpRecord.otpHash, otp);
      if (!valid) {
        await authRepository.incrementOtpAttempts(otpRecord.otpId);
        const remaining = otpRecord.maxAttempts - (otpRecord.attempts + 1);
        throw new AppError(`OTP salah. Sisa percobaan: ${remaining}`, 400);
      }

      await authRepository.markOtpUsed(otpRecord.otpId);

      if (purpose !== 'EMAIL_VERIFY') {
        return { verified: true, message: 'OTP berhasil diverifikasi', userId: user.userId };
      }

      await authRepository.activateUser(user.userId);
      const auth = await issueTokens({ ...user, isActive: true }, meta);

      await authRepository.createAuditLog({
        userId: user.userId, action: 'EMAIL_VERIFY', status: 'SUCCESS',
        ipAddress: meta.ip, detail: 'Email berhasil diverifikasi',
      });

      return { verified: true, message: 'Akun berhasil diverifikasi', ...auth };
    },

    // LOGIN
    async login({ identifier, password }, meta = {}) {
      const user = identifier.includes('@')
        ? await authRepository.findByEmail(identifier.toLowerCase())
        : await authRepository.findByUsername(identifier);

      const INVALID = 'Email/username atau password salah';
      if (!user) throw new AppError(INVALID, 401);
      if (!user.isActive) throw new AppError('Akun belum diverifikasi. Cek email untuk kode OTP.', 403);

      if (user.lockedUntil && new Date(user.lockedUntil) > new Date())
        throw new AppError(`Akun terkunci sampai ${new Date(user.lockedUntil).toLocaleString('id-ID')}.`, 423);

      const valid = await argon2.verify(user.passwordHash, password);

      if (!valid) {
        const newAttempts = (user.failedAttempts || 0) + 1;
        const shouldLock = newAttempts >= config.lockout.maxFailedAttempts;
        const lockoutAt = shouldLock ? new Date(Date.now() + config.lockout.lockMinutes * 60 * 1000) : null;

        await authRepository.incrementFailedAttempts(user.userId, lockoutAt);
        await authRepository.createAuditLog({
          userId: user.userId, action: 'LOGIN', status: 'FAILED',
          ipAddress: meta.ip, userAgent: meta.userAgent,
          detail: `Attempt ${newAttempts}/${config.lockout.maxFailedAttempts}`,
        });

        if (shouldLock)
          throw new AppError(`Akun dikunci ${config.lockout.lockMinutes} menit karena terlalu banyak percobaan gagal.`, 423);
        throw new AppError(INVALID, 401);
      }

      await authRepository.resetFailedAttempts(user.userId, meta.ip);
      const auth = await issueTokens(user, meta);

      await authRepository.createAuditLog({
        userId: user.userId, action: 'LOGIN', status: 'SUCCESS',
        ipAddress: meta.ip, userAgent: meta.userAgent, detail: `Login dari ${meta.ip || 'unknown'}`,
      });

      return auth;
    },

    // REFRESH TOKEN (rotation: token lama dicabut)
    async refreshToken({ refreshToken }, meta = {}) {
      const tokenRecord = await authRepository.findRefreshToken(refreshToken);
      if (!tokenRecord) throw new AppError('Refresh token tidak valid atau sudah expired', 401);

      const user = await authRepository.findUserById(tokenRecord.userId);
      if (!user || !user.isActive) throw new AppError('Akun tidak aktif', 403);

      await authRepository.revokeToken(refreshToken, 'REFRESH');
      const auth = await issueTokens(user, meta);

      await authRepository.createAuditLog({
        userId: user.userId, action: 'TOKEN_REFRESH', status: 'SUCCESS', ipAddress: meta.ip,
      });
      return auth;
    },

    // LOGOUT
    async logout({ userId }, meta = {}) {
      await authRepository.revokeAllUserTokens(userId, 'LOGOUT');
      await authRepository.createAuditLog({ userId, action: 'LOGOUT', status: 'SUCCESS', ipAddress: meta.ip });
      return { message: 'Logout berhasil' };
    },

    // ME
    async me(userId) {
      const user = await authRepository.findUserById(userId);
      if (!user) throw new AppError('User tidak ditemukan', 404);
      const { roles, permissions } = await authRepository.getUserRolesAndPermissions(userId);
      return { user, roles, permissions };
    },

    // GET USERS
    async getUsers({ page, limit, search }) {
      return authRepository.findAllUsers({ page, limit, search });
    },
  };
};

module.exports = createAuthService;
