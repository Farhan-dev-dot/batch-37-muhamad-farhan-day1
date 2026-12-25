// src/modules/departments/departments.controller.js
const { response } = require("../../shared/utils/response");
const asyncHandler = require("../../shared/utils/asyncHandler");

const createDepartmentController = (departmentService) => ({
  getAll: asyncHandler(async (req, res) => {
    const { data, pagination } = await departmentService.getDepartments(
      req.validated.query,
    );
    response.paginate(res, data, pagination);
  }),

  getById: asyncHandler(async (req, res) => {
    const data = await departmentService.getDepartmentById(
      req.validated.params.id,
    );
    response.success(res, data);
  }),

  create: asyncHandler(async (req, res) => {
    const data = await departmentService.createDepartment(req.validated.body);
    response.success(res, data, "Department berhasil dibuat", 201);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await departmentService.updateDepartment(
      req.validated.params.id,
      req.validated.body,
    );
    response.success(res, data, "Department berhasil diperbarui");
  }),

  remove: asyncHandler(async (req, res) => {
    await departmentService.deleteDepartment(req.validated.params.id);
    response.success(res, null, "Department berhasil dihapus");
  }),
});

module.exports = createDepartmentController;
