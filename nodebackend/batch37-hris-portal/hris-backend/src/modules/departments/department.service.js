// src/modules/department/department.service.js
const AppError = require("../../shared/utils/AppError");

// Factory + Dependency Injection
const createDepartmentService = (departmentRepository) => {
  const findOrFail = async (departmentId) => {
    const department = await departmentRepository.findById(departmentId);
    if (!department) throw new AppError("Department tidak ditemukan", 404);
    return department;
  };

  return {
    async getDepartments(query) {
      const { rows, count } = await departmentRepository.findAll(query);
      const { page, limit } = query;
      const totalPages = Math.ceil(count / limit);
      return {
        data: rows,
        pagination: {
          page,
          limit,
          total: count,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      };
    },

    createDepartment: (data) => departmentRepository.create(data),

    async updateDepartment(departmentId, data) {
      await findOrFail(departmentId);
      await departmentRepository.update(departmentId, data);
      return findOrFail(departmentId);
    },

    async deleteDepartment(departmentId) {
      await findOrFail(departmentId);
      const used = await departmentRepository.countEmployees(departmentId);
      if (used)
        throw new AppError(
          `Department masih dipakai oleh ${used} employee`,
          409,
        );
      await departmentRepository.remove(departmentId);
    },

    async getDepartmentById(departmentId) {
      const department =
        await departmentRepository.findByIdWithEmployees(departmentId);
      if (!department) throw new AppError("Department tidak ditemukan", 404);
      return department;
    },
  };
};

module.exports = createDepartmentService;
