// src/models/permission.model.js
module.exports = (sequelize, DataTypes) =>
  sequelize.define('Permission', {
    permissionId: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    permissionCode: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    module: { type: DataTypes.STRING(50), allowNull: false },
    action: { type: DataTypes.STRING(50), allowNull: false },
    description: DataTypes.STRING(255),
  }, { tableName: 'permissions', schema: 'account', timestamps: true, updatedAt: false });
