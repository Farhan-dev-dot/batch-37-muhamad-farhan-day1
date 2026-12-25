// src/modules/employee/employee.service.js
const AppError = require("../../shared/utils/AppError");

// Factory + Dependency Injection
const createEmployeeService = (employeeRepository) => {
  const findOrFail = async (employeeId) => {
    const employee = await employeeRepository.findById(employeeId);
    if (!employee) throw new AppError("Employee tidak ditemukan", 404);
    return employee;
  };

  const ensureEmailAvailable = async (email, employeeId) => {
    const existing = await employeeRepository.findByEmail(email);
    if (existing && existing.employee_id !== employeeId) {
      throw new AppError("Email sudah digunakan", 409);
    }
  };

  // Format YYYY-MM-DD bisa dibandingkan langsung sebagai string
  const ensureValidDates = ({ hire_date, termination_date }) => {
    if (termination_date && termination_date < hire_date) {
      throw new AppError("termination_date tidak boleh sebelum hire_date", 400);
    }
  };

  return {
    async getEmployees(query) {
      const { rows, count } = await employeeRepository.findAll(query);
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

    async getEmployeeById(employeeId) {
      const employee =
        await employeeRepository.findByIdWithRelations(employeeId);
      if (!employee) throw new AppError("Employee tidak ditemukan", 404);
      return employee;
    },

    async createEmployee(data) {
      ensureValidDates(data);
      await ensureEmailAvailable(data.email);
      return employeeRepository.create(data);
    },

    async updateEmployee(employeeId, data) {
      const current = await findOrFail(employeeId);
      ensureValidDates({ ...current, ...data });
      if (data.email) await ensureEmailAvailable(data.email, employeeId);
      if (data.manager_id === employeeId) {
        throw new AppError(
          "Employee tidak bisa menjadi manager dirinya sendiri",
          400,
        );
      }
      await employeeRepository.update(employeeId, data);
      return findOrFail(employeeId);
    },

    async deleteEmployee(employeeId) {
      await findOrFail(employeeId);
      const used = await employeeRepository.countSubordinates(employeeId);
      if (used)
        throw new AppError(
          `Employee masih menjadi manager dari ${used} employee`,
          409,
        );
      await employeeRepository.remove(employeeId);
    },
  };
};

module.exports = createEmployeeService;
