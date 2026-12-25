// src/modules/department/department.validator.js
const { z } = require("zod");

const departmentName = z
  .string({
    error: (iss) =>
      iss.input === undefined
        ? "department_name wajib diisi"
        : "department_name harus berupa teks",
  })
  .trim()
  .min(1, "department_name tidak boleh kosong")
  .max(30, "department_name maksimal 30 karakter");

const locationId = z
  .number({ error: "location_id harus berupa angka" })
  .int("location_id harus bilangan bulat")
  .positive("location_id harus lebih dari 0")
  .nullable()
  .optional();

const departmentIdParam = z.object({
  id: z.coerce.number().int().positive(),
});

const listDepartmentsQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  sortBy: z
    .enum(["department_id", "department_name", "location_id"])
    .default("department_id"),
  order: z.enum(["asc", "desc"]).default("asc"),
});

const createDepartmentSchema = z.strictObject({
  department_name: departmentName,
  location_id: locationId,
});

const updateDepartmentSchema = z.strictObject({
  department_name: departmentName,
  location_id: locationId,
});

module.exports = {
  departmentIdParam,
  listDepartmentsQuery,
  createDepartmentSchema,
  updateDepartmentSchema,
};
