// src/models/userRole.model.js
module.exports = (sequelize, DataTypes) =>
  sequelize.define('UserRole', {
    userId: { type: DataTypes.UUID, primaryKey: true },
    roleId: { type: DataTypes.UUID, primaryKey: true },
    assignedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    assignedBy: DataTypes.UUID,
    expiresAt: DataTypes.DATE,
  }, { tableName: 'user_roles', schema: 'account', timestamps: false });
