// src/modules/employee/employee.validator.js
const { z } = require("zod");

const requiredString = (field, max) =>
  z
    .string({
      error: (iss) =>
        iss.input === undefined
          ? `${field} wajib diisi`
          : `${field} harus berupa teks`,
    })
    .trim()
    .min(1, `${field} tidak boleh kosong`)
    .max(max, `${field} maksimal ${max} karakter`);

const id = (field) =>
  z
    .number({
      error: (iss) =>
        iss.input === undefined
          ? `${field} wajib diisi`
          : `${field} harus berupa angka`,
    })
    .int(`${field} harus bilangan bulat`)
    .positive(`${field} harus lebih dari 0`);

// Sesuaikan dengan nilai yang diizinkan di database
const EMPLOYMENT_STATUS = ["ACTIVE", "INACTIVE", "TERMINATED"];
const EMPLOYMENT_TYPE = ["PERMANENT", "CONTRACT", "INTERN"];

const employeeBody = z.strictObject({
  first_name: requiredString("first_name", 20).nullable().optional(),
  last_name: requiredString("last_name", 25),
  email: z.email("email tidak valid").max(100, "email maksimal 100 karakter"),
  phone_number: requiredString("phone_number", 20).nullable().optional(),
  hire_date: z.iso.date("hire_date harus berformat YYYY-MM-DD"),
  job_id: id("job_id"),
  salary: z
    .number({ error: "salary wajib diisi dan harus berupa angka" })
    .positive("salary harus lebih dari 0"),
  manager_id: id("manager_id").nullable().optional(),
  department_id: id("department_id").nullable().optional(),
  employment_status: z.enum(EMPLOYMENT_STATUS).optional(),
  employment_type: z.enum(EMPLOYMENT_TYPE).optional(),
  termination_date: z.iso
    .date("termination_date harus berformat YYYY-MM-DD")
    .nullable()
    .optional(),
});

const employeeIdParam = z.object({
  id: z.coerce.number().int().positive(),
});

const listEmployeesQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  department_id: z.coerce.number().int().positive().optional(),
  job_id: z.coerce.number().int().positive().optional(),
  employment_status: z.enum(EMPLOYMENT_STATUS).optional(),
  employment_type: z.enum(EMPLOYMENT_TYPE).optional(),
  sortBy: z
    .enum(["employee_id", "first_name", "last_name", "hire_date", "salary"])
    .default("employee_id"),
  order: z.enum(["asc", "desc"]).default("asc"),
});

const createEmployeeSchema = employeeBody;
const updateEmployeeSchema = employeeBody
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Minimal satu field harus diisi",
  );

module.exports = {
  employeeIdParam,
  listEmployeesQuery,
  createEmployeeSchema,
  updateEmployeeSchema,
};
