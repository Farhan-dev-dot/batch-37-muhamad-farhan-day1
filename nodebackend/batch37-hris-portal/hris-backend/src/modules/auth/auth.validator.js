// src/modules/auth/auth.validator.js
const { z } = require('zod');

// kita gunakan zod untuk validasi saat datang data dari depan
const PURPOSES = ['EMAIL_VERIFY', 'PASSWORD_RESET', 'TWO_FACTOR', 'PIN_SETUP', 'PIN_RESET'];

const email = z
  .string({ required_error: 'email wajib diisi' })
  .trim()
  .toLowerCase()
  .email('format email tidak valid')
  .max(150, 'email maksimal 150 karakter');

const purpose = z.enum(PURPOSES, { required_error: 'purpose wajib diisi' });

const signupSchema = z.object({
  username: z
    .string({ required_error: 'username wajib diisi' })
    .min(3, 'username minimal 3 karakter')
    .max(50, 'username maksimal 50 karakter')
    .regex(/^[a-zA-Z0-9_]+$/, 'username hanya boleh huruf, angka, dan underscore'),
  email,
  password: z
    .string({ required_error: 'password wajib diisi' })
    .min(8, 'password minimal 8 karakter')
    .max(100, 'password maksimal 100 karakter')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'password harus mengandung huruf besar, huruf kecil, dan angka'),
  fullName: z
    .string({ required_error: 'fullName wajib diisi' })
    .min(2, 'fullName minimal 2 karakter')
    .max(200, 'fullName maksimal 200 karakter'),
});

const loginSchema = z.object({
  identifier: z.string({ required_error: 'email atau username wajib diisi' }).trim().min(1, 'email atau username wajib diisi'),
  password: z.string({ required_error: 'password wajib diisi' }).min(1, 'password wajib diisi'),
});

const sendOtpSchema = z.object({ email, purpose });

const verifyOtpSchema = z.object({
  email,
  otp: z
    .string({ required_error: 'otp wajib diisi' })
    .length(6, 'otp harus 6 digit')
    .regex(/^\d+$/, 'otp hanya boleh angka'),
  purpose,
});

const tokenBody = z.object({
  refreshToken: z.string({ required_error: 'refreshToken wajib diisi' }).min(1, 'refreshToken wajib diisi'),
});

const listUsersQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
});

module.exports = { signupSchema, loginSchema, sendOtpSchema, verifyOtpSchema, refreshSchema: tokenBody, logoutSchema: tokenBody, listUsersQuery };
