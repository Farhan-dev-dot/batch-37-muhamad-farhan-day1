-- database/02-seed-role-permissions.sql
-- Jalankan SETELAH 01-ddl-auth.sql. Tanpa ini, GET /users akan 403 (kecuali SUPER_ADMIN).
INSERT INTO account.role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM account.roles r
JOIN account.permissions p ON p.permission_code IN ('user:read', 'user:write')
WHERE r.role_code = 'ADMIN'
ON CONFLICT DO NOTHING;

INSERT INTO account.role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM account.roles r
JOIN account.permissions p ON p.permission_code = 'user:read'
WHERE r.role_code = 'MANAGER'
ON CONFLICT DO NOTHING;

-- client_id/secret/redirect_uri sebenarnya dibaca dari .env (OAUTH_LINKEDIN_*), isi di sini hanya placeholder
INSERT INTO account.oauth_providers
  (provider_code, provider_name, client_id, client_secret, authorization_url, token_url, userinfo_url, scope, redirect_uri)
VALUES
  ('linkedin', 'LinkedIn', 'set-in-env', 'set-in-env',
   'https://www.linkedin.com/oauth/v2/authorization',
   'https://www.linkedin.com/oauth/v2/accessToken',
   'https://api.linkedin.com/v2/userinfo',
   'openid profile email',
   'http://localhost:3000/oauth/linkedin/callback')
ON CONFLICT (provider_code) DO NOTHING;