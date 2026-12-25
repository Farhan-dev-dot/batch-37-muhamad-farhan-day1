// src/modules/employee/employee.controller.js
const { response } = require("../../shared/utils/response");
const asyncHandler = require("../../shared/utils/asyncHandler");

const createEmployeeController = (employeeService) => ({
  getAll: asyncHandler(async (req, res) => {
    const { data, pagination } = await employeeService.getEmployees(
      req.validated.query,
    );
    response.paginate(res, data, pagination);
  }),

  getById: asyncHandler(async (req, res) => {
    const data = await employeeService.getEmployeeById(req.validated.params.id);
    response.success(res, data);
  }),

  create: asyncHandler(async (req, res) => {
    const data = await employeeService.createEmployee(req.validated.body);
    response.success(res, data, "Employee berhasil dibuat", 201);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await employeeService.updateEmployee(
      req.validated.params.id,
      req.validated.body,
    );
    response.success(res, data, "Employee berhasil diperbarui");
  }),

  remove: asyncHandler(async (req, res) => {
    await employeeService.deleteEmployee(req.validated.params.id);
    response.success(res, null, "Employee berhasil dihapus");
  }),
});

module.exports = createEmployeeController;
