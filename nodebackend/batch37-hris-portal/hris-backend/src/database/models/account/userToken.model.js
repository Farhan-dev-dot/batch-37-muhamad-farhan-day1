// src/models/userToken.model.js
module.exports = (sequelize, DataTypes) =>
  sequelize.define('UserToken', {
    tokenId: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    userId: { type: DataTypes.UUID, allowNull: false },
    tokenType: { type: DataTypes.STRING(20), allowNull: false },
    tokenValue: { type: DataTypes.STRING(500), allowNull: false },
    deviceInfo: DataTypes.STRING(255),
    ipAddress: DataTypes.STRING(45),
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    isRevoked: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    revokedAt: DataTypes.DATE,
    revokedBy: DataTypes.STRING(50),
  }, { tableName: 'user_tokens', schema: 'account', timestamps: true, updatedAt: false });
