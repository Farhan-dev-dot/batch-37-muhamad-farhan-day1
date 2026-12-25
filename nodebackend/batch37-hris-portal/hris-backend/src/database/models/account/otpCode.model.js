// src/models/otpCode.model.js
module.exports = (sequelize, DataTypes) =>
  sequelize.define('OtpCode', {
    otpId: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    userId: { type: DataTypes.UUID, allowNull: false },
    otpHash: { type: DataTypes.STRING(255), allowNull: false },
    purpose: { type: DataTypes.STRING(30), allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    maxAttempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 3 },
    isUsed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    usedAt: DataTypes.DATE,
  }, { tableName: 'otp_codes', schema: 'account', timestamps: true, updatedAt: false });
