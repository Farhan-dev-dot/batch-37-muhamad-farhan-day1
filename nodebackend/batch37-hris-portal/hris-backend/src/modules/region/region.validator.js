// src/modules/region/region.validator.js 
const { z } = require('zod');

const regionName = z
  .string({ error: (iss) => (iss.input === undefined ? 'region_name wajib diisi' : 'region_name harus berupa teks') })
  .trim()
  .min(1, 'region_name tidak boleh kosong')
  .max(25, 'region_name maksimal 25 karakter');

const regionIdParam = z.object({
  id: z.coerce.number().int().positive(),
});

const listRegionsQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  sortBy: z.enum(['region_id', 'region_name']).default('region_id'),
  order: z.enum(['asc', 'desc']).default('asc'),
});

const createRegionSchema = z.strictObject({ region_name: regionName });
const updateRegionSchema = z.strictObject({ region_name: regionName });

module.exports = { regionIdParam, listRegionsQuery, createRegionSchema, updateRegionSchema };