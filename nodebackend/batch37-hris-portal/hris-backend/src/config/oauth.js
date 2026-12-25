// src/config/oauth.js

// file ini hanya validasi value di config/index.js pake zod
const { z } = require('zod');

const OAUTH_PROVIDERS = ['google', 'github', 'facebook', 'microsoft', 'apple', 'linkedin'];

// String kosong (KEY=) dianggap tidak diisi -> undefined -> service fallback ke tabel DB
const optStr = z.string().trim().optional().transform((v) => v || undefined);

// OAUTH_<PROVIDER>_CLIENT_ID / _CLIENT_SECRET / _REDIRECT_URI / _SCOPE
const providerEnvShape = Object.fromEntries(
  OAUTH_PROVIDERS.flatMap((code) => {
    const p = code.toUpperCase();
    return ['CLIENT_ID', 'CLIENT_SECRET', 'REDIRECT_URI', 'SCOPE'].map((f) => [`OAUTH_${p}_${f}`, optStr]);
  })
);

const oauthEnvShape = {
  OAUTH_TOKEN_ENC_KEY: z.string().min(32, 'OAUTH_TOKEN_ENC_KEY minimal 32 karakter'),
  OAUTH_STATE_TTL_MINUTES: z.coerce.number().int().positive().default(10),
  OAUTH_ALLOWED_REDIRECT_ORIGINS: optStr, // pisahkan dengan koma
  ...providerEnvShape,
};

const splitList = (v) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

const buildOauthConfig = (env) => ({
  encryptionKey: env.OAUTH_TOKEN_ENC_KEY,
  stateTtlMinutes: env.OAUTH_STATE_TTL_MINUTES,
  allowedRedirectOrigins: splitList(env.OAUTH_ALLOWED_REDIRECT_ORIGINS),
  // Override per provider; nilai kosong dibuang supaya tidak menimpa DB
  providers: Object.fromEntries(
    OAUTH_PROVIDERS.map((code) => {
      const p = code.toUpperCase();
      const entry = {
        clientId: env[`OAUTH_${p}_CLIENT_ID`],
        clientSecret: env[`OAUTH_${p}_CLIENT_SECRET`],
        redirectUri: env[`OAUTH_${p}_REDIRECT_URI`],
        scope: env[`OAUTH_${p}_SCOPE`],
      };
      return [code, Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== undefined))];
    })
  ),
});

module.exports = { OAUTH_PROVIDERS, oauthEnvShape, buildOauthConfig };