// src/modules/oauth/oauth.validator.js
const { z } = require('zod');


const PROVIDERS = ['google', 'github', 'facebook', 'microsoft', 'apple', 'linkedin'];

const providerParam = z.object({
  provider: z.string().trim().toLowerCase().pipe(z.enum(PROVIDERS, { errorMap: () => ({ message: 'provider tidak dikenal' }) })),
});

const authorizeQuery = z.object({
  redirectAfter: z.string().trim().max(500, 'redirectAfter maksimal 500 karakter').optional(),
  redirect: z.enum(['true', 'false']).optional(), // true -> server langsung 302 ke provider
});

// Dipakai untuk GET (query, provider redirect browser) dan POST (body, dari SPA)
const callbackSchema = z
  .object({
    code: z.string().min(1).max(2000).optional(),
    state: z.string({ required_error: 'state wajib diisi' }).min(1, 'state wajib diisi').max(255),
    error: z.string().max(200).optional(),
    error_description: z.string().max(500).optional(),
  })
  .refine((v) => v.code || v.error, { message: 'code atau error wajib ada', path: ['code'] });

module.exports = { providerParam, authorizeQuery, callbackSchema };