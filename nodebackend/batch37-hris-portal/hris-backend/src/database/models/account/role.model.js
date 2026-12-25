// src/models/role.model.js
module.exports = (sequelize, DataTypes) =>
  sequelize.define('Role', {
    roleId: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    roleCode: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    roleName: { type: DataTypes.STRING(100), allowNull: false },
    description: DataTypes.STRING(255),
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, { tableName: 'roles', schema: 'account', timestamps: true });
