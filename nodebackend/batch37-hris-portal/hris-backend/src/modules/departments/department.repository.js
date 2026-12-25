// src/modules/department/department.repository.js
const { Op } = require("sequelize");
const { Department, Employee, Location } = require("../../database/models");

const DepartmentRepository = {
  findAll({ page, limit, search, sortBy, order }) {
    const where = {};
    if (search) where.department_name = { [Op.iLike]: `%${search}%` };

    return Department.findAndCountAll({
      where,
      limit,
      offset: (page - 1) * limit,
      order: [[sortBy, order.toUpperCase()]],
      raw: true,
    });
  },

  findById: (departmentId) => Department.findByPk(departmentId, { raw: true }),

  async create(data) {
    const department = await Department.create(data);
    return department.get({ plain: true });
  },

  async update(departmentId, data) {
    await Department.update(data, { where: { department_id: departmentId } });
  },

  async remove(departmentId) {
    await Department.destroy({ where: { department_id: departmentId } });
  },

  countEmployees: (departmentId) =>
    Employee.count({ where: { department_id: departmentId } }),

  findByIdWithEmployees: (departmentId) =>
    Department.findByPk(departmentId, {
      include: [
        // many2one
        {
          model: Location,
          as: "location",
          attributes: ["location_id", "city"],
        },
        // one2many
        {
          model: Employee,
          as: "employees",
          attributes: ["employee_id", "first_name", "last_name"],
        },
      ],
      order: [[{ model: Employee, as: "employees" }, "first_name", "ASC"]], // urut nama karyawan A-Z
    }),
};

module.exports = DepartmentRepository;
