const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('EmployeeBankAccount', {
    bank_account_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    employee_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'employees',
        key: 'employee_id'
      }
    },
    bank_name: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    bank_code: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    account_number: {
      type: DataTypes.STRING(34),
      allowNull: false
    },
    account_holder_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    is_primary: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    sequelize,
    tableName: 'employee_bank_accounts',
    schema: 'hr',
    hasTrigger: true,
    timestamps: true,
    indexes: [
      {
        name: "employee_bank_accounts_pkey",
        unique: true,
        fields: [
          { name: "bank_account_id" },
        ]
      },
      {
        name: "uq_employee_bank_accounts_one_primary",
        unique: true,
        fields: [
          { name: "employee_id" },
        ]
      },
    ]
  });
};
