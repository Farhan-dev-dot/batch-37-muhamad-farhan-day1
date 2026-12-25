// src/config/index.js
require('dotenv').config();

const { z } = require('zod');
const argon2 = require('argon2');
const { oauthEnvShape, buildOauthConfig } = require('./oauth');

const envSchema = z.object({
  PREFIX_API: z.string().default('/api'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  CORS_ORIGIN: z.string().default('*'),
  DATABASE_URL: z.string().min(1),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET minimal 32 karakter'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_DAYS: z.coerce.number().default(7),
  OTP_EXPIRES_MINUTES: z.coerce.number().default(5),

  LOCKOUT_MAX_ATTEMPTS: z.coerce.number().default(5),
  LOCKOUT_MINUTES: z.coerce.number().default(15),

  ARGON2_MEMORY_COST: z.coerce.number().default(65536),
  ARGON2_TIME_COST: z.coerce.number().default(3),

  MAIL_HOST: z.string(),
  MAIL_USER: z.string(),
  MAIL_PASSWORD: z.string(),
  MAIL_PORT: z.coerce.number().default(587),
  MAIL_SECURE: z.coerce.boolean().default(true),
  MAIL_FROM: z.string().default('My App <no-reply@example.com>'),
  PIN_EXPIRY_MINUTES: z.coerce.number().default(10),
  PIN_MAX_ATTEMPTS: z.coerce.number().default(3),
  PIN_LENGTH: z.coerce.number().default(6),


    //magic link
  MAGIC_LINK_TTL_SECONDS: z.coerce.number().default(900),
  MAGIC_LINK_BASE_URL: z.string().optional(),
  //oauth
   ...oauthEnvShape,
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Konfigurasi .env tidak valid:');
  for (const i of parsed.error.issues) console.error(`  - ${i.path.join('.')}: ${i.message}`);
  process.exit(1);
}
const env = parsed.data;

module.exports = {
  env: env.NODE_ENV,
  prefixApi: env.PREFIX_API,
  isProd: env.NODE_ENV === 'production',
  port: env.PORT,
  corsOrigin: env.CORS_ORIGIN,
  databaseUrl: env.DATABASE_URL,
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    accessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshDays: env.REFRESH_TOKEN_DAYS,
  },
  otp: { expiresMinutes: env.OTP_EXPIRES_MINUTES },
  lockout: {
    maxFailedAttempts: env.LOCKOUT_MAX_ATTEMPTS,
    lockMinutes: env.LOCKOUT_MINUTES,
  },
  argon2: {
    type: argon2.argon2id,
    memoryCost: env.ARGON2_MEMORY_COST,
    timeCost: env.ARGON2_TIME_COST,
    parallelism: 1,
  },
  // OTP pendek umurnya, hash-nya boleh lebih ringan
  argon2Otp: { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 },
  smtp: {
    host: env.MAIL_HOST,
    port: env.MAIL_PORT,
    secure: env.MAIL_SECURE,
    user: env.MAIL_USER,
    pass: env.MAIL_PASSWORD,
    from: env.MAIL_FROM,
    pin: {
      expiryMinutes: env.PIN_EXPIRY_MINUTES,
      maxAttempts: env.PIN_MAX_ATTEMPTS,
      length: env.PIN_LENGTH,
    },
  },
   oauth: buildOauthConfig(env)
};
