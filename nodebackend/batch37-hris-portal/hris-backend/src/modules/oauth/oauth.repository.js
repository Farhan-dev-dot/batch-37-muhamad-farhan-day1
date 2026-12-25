// src/modules/oauth/oauth.repository.js
const { Op } = require('sequelize');
const {
  sequelize, User, Role, UserRole, OauthProvider, UserOauthAccount, OauthState,
} = require('../../database/models');

// Tanpa access_token / refresh_token / id_token / raw_profile
const SAFE_ACCOUNT_ATTRS = [
  'oauthAccountId', 'providerCode', 'providerUserId', 'providerUsername', 'providerEmail',
  'providerName', 'providerAvatarUrl', 'isActive', 'lastUsedAt', 'createdAt',
];

const OauthRepository = {
  // ---------- PROVIDER ----------
  findActiveProvider: (providerCode) =>
    OauthProvider.findOne({ where: { providerCode, isActive: true }, raw: true }),

  listActiveProviders: () =>
    OauthProvider.findAll({
      where: { isActive: true },
      attributes: ['providerCode', 'providerName'],
      order: [['providerName', 'ASC']],
      raw: true,
    }),

  // ---------- STATE (PKCE + CSRF) ----------
  async createState({ stateValue, codeVerifier, codeChallenge, providerCode, redirectAfter, deviceInfo, ipAddress, userId, expiresAt }) {
    // Bersihkan state kadaluarsa (best effort, tidak menahan request)
    OauthState.destroy({ where: { expiresAt: { [Op.lt]: new Date() } } }).catch(() => {});
    await OauthState.create({
      stateValue, codeVerifier, codeChallenge, providerCode,
      redirectAfter: redirectAfter || null, deviceInfo: deviceInfo || null,
      ipAddress: ipAddress || null, userId: userId || null, expiresAt,
    });
  },

  // Atomik: hanya satu request yang bisa "memakai" state (cegah replay)
  async consumeState(stateValue, providerCode) {
    const [affected, rows] = await OauthState.update(
      { isUsed: true, usedAt: new Date() },
      {
        where: { stateValue, providerCode, isUsed: false, expiresAt: { [Op.gt]: new Date() } },
        returning: true,
      }
    );
    return affected ? rows[0].get({ plain: true }) : null;
  },

  // ---------- OAUTH ACCOUNT ----------
  findAccountByProviderUser: (providerId, providerUserId) =>
    UserOauthAccount.findOne({ where: { providerId, providerUserId }, raw: true }),

  findAccountByUserProvider: (userId, providerId) =>
    UserOauthAccount.findOne({ where: { userId, providerId }, raw: true }),

  findAccountsByUser: (userId) =>
    UserOauthAccount.findAll({
      where: { userId, isActive: true },
      attributes: SAFE_ACCOUNT_ATTRS,
      order: [['createdAt', 'ASC']],
      raw: true,
    }),

  countAccountsByUser: (userId) => UserOauthAccount.count({ where: { userId, isActive: true } }),

  async createAccount(data) {
    const acc = await UserOauthAccount.create({ ...data, lastUsedAt: new Date() });
    return acc.get({ plain: true });
  },

  async updateAccount(oauthAccountId, data) {
    await UserOauthAccount.update({ ...data, lastUsedAt: new Date() }, { where: { oauthAccountId } });
  },

  async deleteAccount(userId, providerCode) {
    return UserOauthAccount.destroy({ where: { userId, providerCode } });
  },

  // ---------- USER ----------
  findUserById: (userId) =>
    User.findOne({
      where: { userId },
      attributes: [
        'userId', 'username', 'email', 'fullName', 'isActive', 'isEmailVerified',
        'failedAttempts', 'lockedUntil', 'hasPassword', 'authProvider',
      ],
      raw: true,
    }),

  // User + role default + akun OAuth atomik
  createUserWithAccount({ user, account }) {
    return sequelize.transaction(async (transaction) => {
      const created = await User.create(
        {
          ...user,
          isActive: true,
          isEmailVerified: true,
          emailVerifiedAt: new Date(),
          hasPassword: false,
        },
        { transaction }
      );
      const role = await Role.findOne({ where: { roleCode: 'USER', isActive: true }, transaction });
      if (role) await UserRole.create({ userId: created.userId, roleId: role.roleId }, { transaction });
      await UserOauthAccount.create(
        { ...account, userId: created.userId, lastUsedAt: new Date() },
        { transaction }
      );
      return created.userId;
    });
  },
};

module.exports = OauthRepository;