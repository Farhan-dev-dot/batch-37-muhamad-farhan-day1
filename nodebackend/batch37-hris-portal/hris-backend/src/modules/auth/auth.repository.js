// src/modules/auth/auth.repository.js
const { Op } = require('sequelize');
const {
  sequelize, User, Role, Permission, UserRole, UserToken, OtpCode, AuditLog,
} = require('../../database/models');

// gunakan soft delete (deleted_at IS NULL)untuk user agar data tetep di keep di db
// raw: true -> hasil berupa objek biasa (camelCase), bukan instance Sequelize.
const USER_ATTRS = [
  'userId', 'username', 'email', 'passwordHash', 'fullName',
  'isActive', 'isEmailVerified', 'failedAttempts', 'lockedUntil',
];

const AuthRepository = {
  // ---------- USER ----------
  findByEmail: (email) => User.findOne({ where: { email }, attributes: USER_ATTRS, raw: true }),

  findByUsername: (username) => User.findOne({ where: { username }, attributes: USER_ATTRS, raw: true }),

  findUserById: (userId) =>
    User.findOne({
      where: { userId },
      attributes: ['userId', 'username', 'email', 'fullName', 'phoneNumber', 'profilePictureUrl', 'isActive', 'createdAt'],
      raw: true,
    }),

  // User + default role berlaku atomik, artinya jika saat insert gagal salah satu, maka data yg udah masuk ke db rollback semua
  createUserWithDefaultRole({ username, email, passwordHash, fullName }) {
    return sequelize.transaction(async (transaction) => {
      const user = await User.create({ username, email, passwordHash, fullName }, { transaction });
      const role = await Role.findOne({ where: { roleCode: 'USER', isActive: true }, transaction });
      if (role) await UserRole.create({ userId: user.userId, roleId: role.roleId }, { transaction });
      return user.userId;
    });
  },

  async activateUser(userId) {
    await User.update(
      { isActive: true, isEmailVerified: true, emailVerifiedAt: new Date() },
      { where: { userId } }
    );
  },

  async incrementFailedAttempts(userId, lockoutAt = null) {
    const data = { failedAttempts: sequelize.literal('failed_attempts + 1') };
    if (lockoutAt) data.lockedUntil = lockoutAt;
    await User.update(data, { where: { userId } });
  },

  async resetFailedAttempts(userId, ipAddress) {
    await User.update(
      { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date(), lastLoginIp: ipAddress || null },
      { where: { userId } }
    );
  },

  // ---------- ROLES & PERMISSIONS ----------
  async getUserRolesAndPermissions(userId) {
    const user = await User.findOne({
      where: { userId },
      attributes: ['userId'],
      include: [{
        model: Role,
        as: 'roles',
        attributes: ['roleId', 'roleCode', 'roleName'],
        where: { isActive: true },
        required: false,
        through: {
          attributes: [],
          where: { [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: new Date() } }] },
        },
        include: [{
          model: Permission,
          as: 'permissions',
          attributes: ['permissionCode', 'module', 'action'],
          required: false,
          through: { attributes: [] },
        }],
      }],
    });
    if (!user) return { roles: [], permissions: [] };

    const plainRoles = user.get({ plain: true }).roles || [];

    const permMap = new Map();
    for (const role of plainRoles)
      for (const perm of role.permissions || []) permMap.set(perm.permissionCode, perm);

    return {
      roles: plainRoles.map(({ roleId, roleCode, roleName }) => ({ roleId, roleCode, roleName })),
      permissions: [...permMap.values()],
    };
  },

  // ---------- TOKENS ----------
  async saveToken({ userId, tokenType, tokenValue, expiresAt, deviceInfo, ipAddress }) {
    await UserToken.create({
      userId, tokenType, tokenValue, expiresAt,
      deviceInfo: deviceInfo || null, ipAddress: ipAddress || null,
    });
  },

  findRefreshToken: (tokenValue) =>
    UserToken.findOne({
      where: { tokenValue, tokenType: 'REFRESH', isRevoked: false, expiresAt: { [Op.gt]: new Date() } },
      attributes: ['tokenId', 'userId', 'expiresAt'],
      raw: true,
    }),

  async revokeToken(tokenValue, revokedBy = 'LOGOUT') {
    await UserToken.update(
      { isRevoked: true, revokedAt: new Date(), revokedBy },
      { where: { tokenValue, isRevoked: false } }
    );
  },

  async revokeAllUserTokens(userId, revokedBy = 'LOGOUT') {
    await UserToken.update(
      { isRevoked: true, revokedAt: new Date(), revokedBy },
      { where: { userId, isRevoked: false } }
    );
  },

  async isJtiRevoked(jti) {
    const t = await UserToken.findOne({
      where: { tokenValue: jti, tokenType: 'ACCESS_JTI', isRevoked: true },
      attributes: ['tokenId'],
      raw: true,
    });
    return !!t;
  },

  // ---------- OTP ----------
  createOtp({ userId, otpHash, purpose, expiresAt }) {
    return sequelize.transaction(async (transaction) => {
      // OTP lama untuk purpose yang sama dinonaktifkan
      await OtpCode.update({ isUsed: true }, { where: { userId, purpose, isUsed: false }, transaction });
      await OtpCode.create({ userId, otpHash, purpose, expiresAt }, { transaction });
    });
  },

  findActiveOtp: (userId, purpose) =>
    OtpCode.findOne({
      where: {
        userId, purpose, isUsed: false,
        expiresAt: { [Op.gt]: new Date() },
        attempts: { [Op.lt]: sequelize.col('max_attempts') }, // bandingkan dua kolom
      },
      order: [['createdAt', 'DESC']],
      raw: true,
    }),

  async incrementOtpAttempts(otpId) {
    await OtpCode.update({ attempts: sequelize.literal('attempts + 1') }, { where: { otpId } });
  },

  async markOtpUsed(otpId) {
    await OtpCode.update({ isUsed: true, usedAt: new Date() }, { where: { otpId } });
  },

  // ---------- AUDIT ----------
  async createAuditLog({ userId, action, status, ipAddress, userAgent, detail }) {
    await AuditLog.create({
      userId: userId || null, action, status,
      ipAddress: ipAddress || null, userAgent: userAgent || null, detail: detail || null,
    });
  },

  // ---------- LIST ----------
  async findAllUsers({ page = 1, limit = 10, search } = {}) {
    const where = {};
    if (search) {
      where[Op.or] = [
        { username: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { fullName: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await User.findAndCountAll({
      where,
      limit,
      offset: (page - 1) * limit,
      attributes: ['userId', 'username', 'email', 'fullName', 'phoneNumber', 'profilePictureUrl', 'isActive', 'isEmailVerified', 'createdAt'],
      include: [{
        model: Role,
        as: 'roles',
        attributes: ['roleId', 'roleCode', 'roleName'],
        through: { attributes: [] },
        where: { isActive: true },
        required: false,
      }],
      order: [['createdAt', 'DESC']],
      distinct: true, // wajib saat ada include agar count benar
    });

    const totalPages = Math.ceil(count / limit);
    return {
      data: rows.map((r) => r.get({ plain: true })),
      pagination: { page, limit, total: count, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    };
  },
};

module.exports = AuthRepository;
