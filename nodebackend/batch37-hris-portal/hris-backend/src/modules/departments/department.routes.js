// src/modules/department/department.route.js
const express = require("express");

const DepartmentRepository = require("./department.repository");
const createDepartmentService = require("./department.service");
const createDepartmentController = require("./department.controller");
const schemas = require("./department.validator");

const AuthRepository = require("../auth/auth.repository");
const createAuthenticate = require("../../shared/middlewares/authenticate");
const authorize = require("../../shared/middlewares/authorize");
const validate = require("../../shared/middlewares/validate");

// Dependency Injection: Repository -> Service -> Controller
const departmentService = createDepartmentService(DepartmentRepository);
const departmentController = createDepartmentController(departmentService);
//const authenticate = createAuthenticate(AuthRepository);

const router = express.Router();
//router.use(authenticate);

router.get(
  "/",
  validate({ query: schemas.listDepartmentsQuery }),
  departmentController.getAll,
);
router.get(
  "/:id",
  validate({ params: schemas.departmentIdParam }),
  departmentController.getById,
);
router.post(
  "/",
  validate({ body: schemas.createDepartmentSchema }),
  departmentController.create,
);

// {{base_dev_url}}/api/department/10
router.put(
  "/:id",
  validate({
    params: schemas.departmentIdParam,
    body: schemas.updateDepartmentSchema,
  }),
  departmentController.update,
);
router.delete(
  "/:id",
  validate({ params: schemas.departmentIdParam }),
  departmentController.remove,
);

/* router.get('/', authorize('department:read'), validate({ query: schemas.listDepartmentsQuery }), departmentController.getAll);
router.get('/:id', authorize('department:read'), validate({ params: schemas.departmentIdParam }), departmentController.getById);
router.post('/', authorize('department:write'), validate({ body: schemas.createDepartmentSchema }), departmentController.create);
router.put(
  '/:id',
  authorize('department:write'),
  validate({ params: schemas.departmentIdParam, body: schemas.updateDepartmentSchema }),
  departmentController.update
);
router.delete('/:id', authorize('department:delete'), validate({ params: schemas.departmentIdParam }), departmentController.remove); */

module.exports = router;
