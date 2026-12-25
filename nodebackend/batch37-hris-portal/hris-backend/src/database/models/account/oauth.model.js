// src/models/oauth.js
// Daftarkan di src/models/index.js:
//   Object.assign(db, require('./oauth')(sequelize, DataTypes));
// Pastikan option `underscored: true` sama dengan model lain (camelCase <-> snake_case).
module.exports = (sequelize, DataTypes) => {
  const common = { schema: 'account', underscored: true, timestamps: true };
  const uuidPk = (name) => ({ [name]: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true } });

  const OauthProvider = sequelize.define('OauthProvider', {
    ...uuidPk('providerId'),
    providerCode: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    providerName: { type: DataTypes.STRING(100), allowNull: false },
    clientId: { type: DataTypes.STRING(500), allowNull: false },
    clientSecret: { type: DataTypes.STRING(500), allowNull: false },
    authorizationUrl: { type: DataTypes.STRING(500), allowNull: false },
    tokenUrl: { type: DataTypes.STRING(500), allowNull: false },
    userinfoUrl: { type: DataTypes.STRING(500) },
    scope: { type: DataTypes.STRING(500), allowNull: false },
    redirectUri: { type: DataTypes.STRING(500), allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, { ...common, tableName: 'oauth_providers' });

  const UserOauthAccount = sequelize.define('UserOauthAccount', {
    ...uuidPk('oauthAccountId'),
    userId: { type: DataTypes.UUID, allowNull: false },
    providerId: { type: DataTypes.UUID, allowNull: false },
    providerCode: { type: DataTypes.STRING(30), allowNull: false },
    providerUserId: { type: DataTypes.STRING(255), allowNull: false },
    providerUsername: { type: DataTypes.STRING(200) },
    providerEmail: { type: DataTypes.STRING(150) },
    providerName: { type: DataTypes.STRING(200) },
    providerAvatarUrl: { type: DataTypes.STRING(500) },
    accessToken: { type: DataTypes.TEXT },
    refreshToken: { type: DataTypes.TEXT },
    tokenExpiresAt: { type: DataTypes.DATE },
    idToken: { type: DataTypes.TEXT },
    rawProfile: { type: DataTypes.JSONB },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    lastUsedAt: { type: DataTypes.DATE },
  }, { ...common, tableName: 'user_oauth_accounts' });

  const OauthState = sequelize.define('OauthState', {
    ...uuidPk('stateId'),
    stateValue: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    codeVerifier: { type: DataTypes.STRING(500) },
    codeChallenge: { type: DataTypes.STRING(500) },
    providerCode: { type: DataTypes.STRING(30), allowNull: false },
    redirectAfter: { type: DataTypes.STRING(500) },
    deviceInfo: { type: DataTypes.STRING(500) },
    ipAddress: { type: DataTypes.STRING(45) },
    userId: { type: DataTypes.UUID },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    isUsed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    usedAt: { type: DataTypes.DATE },
  }, { ...common, tableName: 'oauth_states', updatedAt: false });

  return { OauthProvider, UserOauthAccount, OauthState };
};

