// src/models/rolePermission.model.js
module.exports = (sequelize, DataTypes) =>
  sequelize.define('RolePermission', {
    roleId: { type: DataTypes.UUID, primaryKey: true },
    permissionId: { type: DataTypes.UUID, primaryKey: true },
    grantedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    grantedBy: DataTypes.UUID,
  }, { tableName: 'role_permissions', schema: 'account', timestamps: false });
