// src/models/auditLog.model.js
module.exports = (sequelize, DataTypes) =>
  sequelize.define('AuditLog', {
    logId: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    userId: DataTypes.UUID,
    action: { type: DataTypes.STRING(50), allowNull: false },
    status: { type: DataTypes.STRING(10), allowNull: false },
    ipAddress: DataTypes.STRING(45),
    userAgent: DataTypes.STRING(500),
    detail: DataTypes.STRING(1000),
  }, { tableName: 'audit_logs', schema: 'account', timestamps: true, updatedAt: false });
