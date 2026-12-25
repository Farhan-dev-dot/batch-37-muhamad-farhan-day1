// src/database/models/index.js
// Buat satu main entry untuk model
const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');



const load = (path) => require(path)(sequelize, DataTypes);

// AUTH (schema: account)
const User = load('./account/user.model');
const Role = load('./account/role.model');
const Permission = load('./account/permission.model');
const UserRole = load('./account/userRole.model');
const RolePermission = load('./account/rolePermission.model');
const UserToken = load('./account/userToken.model');
const OtpCode = load('./account/otpCode.model');
const AuditLog = load('./account/auditLog.model');
const { OauthProvider, UserOauthAccount, OauthState } = load('./account/oauth.model');

// HR (schema: hr)
const Region = load('./hr/region');
const Country = load('./hr/country');
const Location = load('./hr/location');
const Department = load('./hr/department');
const Job = load('./hr/job');
const Employee = load('./hr/employee');
const Dependent = load('./hr/dependent');
const EmployeeBankAccount = load('./hr/employee_bank_account');

// RELASI AUTH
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

// RELASI HR
Region.hasMany(Country, { as: 'countries', foreignKey: 'region_id' });
Country.belongsTo(Region, { as: 'region', foreignKey: 'region_id' });

Country.hasMany(Location, { as: 'locations', foreignKey: 'country_id' });
Location.belongsTo(Country, { as: 'country', foreignKey: 'country_id' });

Location.hasMany(Department, { as: 'departments', foreignKey: 'location_id' });
Department.belongsTo(Location, { as: 'location', foreignKey: 'location_id' });

Department.hasMany(Employee, { as: 'employees', foreignKey: 'department_id' });
Employee.belongsTo(Department, { as: 'department', foreignKey: 'department_id' });

Job.hasMany(Employee, { as: 'employees', foreignKey: 'job_id' });
Employee.belongsTo(Job, { as: 'job', foreignKey: 'job_id' });

Employee.hasMany(Employee, { as: 'employees', foreignKey: 'manager_id' });
Employee.belongsTo(Employee, { as: 'manager', foreignKey: 'manager_id' });

Employee.hasMany(Dependent, { as: 'dependents', foreignKey: 'employee_id' });
Dependent.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });

Employee.hasMany(EmployeeBankAccount, { as: 'employee_bank_accounts', foreignKey: 'employee_id' });
EmployeeBankAccount.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });

module.exports = {
  sequelize,
  // auth
  User, Role, Permission, UserRole, RolePermission, UserToken, OtpCode, AuditLog,
  OauthProvider, UserOauthAccount, OauthState,
  // hr
  Region, Country, Location, Department, Job, Employee, Dependent, EmployeeBankAccount,
  //payroll next
};