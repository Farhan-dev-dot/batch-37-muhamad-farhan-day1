// src/models/user.model.js
module.exports = (sequelize, DataTypes) =>
  sequelize.define('User', {
    userId: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    fullName: DataTypes.STRING(200),
    phoneNumber: DataTypes.STRING(20),
    profilePictureUrl: DataTypes.STRING(500),
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isEmailVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    emailVerifiedAt: DataTypes.DATE,
    failedAttempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    lockedUntil: DataTypes.DATE,
    lastLoginAt: DataTypes.DATE,
    lastLoginIp: DataTypes.STRING(45),
    passwordResetToken: DataTypes.STRING(255),
    passwordResetExpires: DataTypes.DATE,
    authProvider: { type: DataTypes.STRING(30), defaultValue: 'local' },
    hasPassword: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, {
    tableName: 'users',
    schema: 'account',
    timestamps: true,
    paranoid: true, // soft delete: otomatis menambahkan "deleted_at IS NULL" di semua query
  });
