// src/modules/employee/employee.repository.js
const { Op } = require("sequelize");
const { Employee, Department, Job } = require("../../database/models");

const EmployeeRepository = {
  findAll({
    page,
    limit,
    search,
    department_id,
    job_id,
    employment_status,
    employment_type,
    sortBy,
    order,
  }) {
    const where = {};
    if (search) {
      where[Op.or] = ["first_name", "last_name", "email"].map((field) => ({
        [field]: { [Op.iLike]: `%${search}%` },
      }));
    }
    if (department_id) where.department_id = department_id;
    if (job_id) where.job_id = job_id;
    if (employment_status) where.employment_status = employment_status;
    if (employment_type) where.employment_type = employment_type;

    return Employee.findAndCountAll({
      where,
      limit,
      offset: (page - 1) * limit,
      order: [[sortBy, order.toUpperCase()]],
      raw: true,
    });
  },

  findById: (employeeId) => Employee.findByPk(employeeId, { raw: true }),

  findByEmail: (email) => Employee.findOne({ where: { email }, raw: true }),

  async create(data) {
    const employee = await Employee.create(data);
    return employee.get({ plain: true });
  },

  async update(employeeId, data) {
    await Employee.update(data, { where: { employee_id: employeeId } });
  },

  async remove(employeeId) {
    await Employee.destroy({ where: { employee_id: employeeId } });
  },

  countSubordinates: (employeeId) =>
    Employee.count({ where: { manager_id: employeeId } }),

  findByIdWithRelations: (employeeId) =>
    Employee.findByPk(employeeId, {
      include: [
        {
          model: Department,
          as: "department",
          attributes: ["department_id", "department_name"],
        },
        { model: Job, as: "job", attributes: ["job_id", "job_title"] },
        {
          model: Employee,
          as: "manager",
          attributes: ["employee_id", "first_name", "last_name"],
        },
      ],
    }),
};

module.exports = EmployeeRepository;
