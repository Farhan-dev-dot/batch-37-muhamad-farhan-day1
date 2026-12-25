// src/models/index.js
const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');

const User = require('./user.model')(sequelize, DataTypes);
const Role = require('./role.model')(sequelize, DataTypes);
const Permission = require('./permission.model')(sequelize, DataTypes);
const UserRole = require('./userRole.model')(sequelize, DataTypes);
const RolePermission = require('./rolePermission.model')(sequelize, DataTypes);
const UserToken = require('./userToken.model')(sequelize, DataTypes);
const OtpCode = require('./otpCode.model')(sequelize, DataTypes);
const AuditLog = require('./auditLog.model')(sequelize, DataTypes);
const { OauthProvider, UserOauthAccount, OauthState } = require('./oauth.model')(sequelize, DataTypes);

// ----- Relasi (alias dipakai di include: 'roles', 'permissions') -----
User.belongsToMany(Role, { through: UserRole, foreignKey: 'userId', otherKey: 'roleId', as: 'roles' });
Role.belongsToMany(User, { through: UserRole, foreignKey: 'roleId', otherKey: 'userId', as: 'users' });

Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'roleId', otherKey: 'permissionId', as: 'permissions' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permissionId', otherKey: 'roleId', as: 'roles' });

User.hasMany(UserToken, { foreignKey: 'userId', as: 'tokens' });
UserToken.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(OtpCode, { foreignKey: 'userId', as: 'otpCodes' });
OtpCode.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize, User, Role, Permission, UserRole, RolePermission, UserToken, OtpCode, AuditLog,
  OauthProvider,UserOauthAccount, OauthState
};
