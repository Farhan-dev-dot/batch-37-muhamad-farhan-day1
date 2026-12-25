INSERT INTO account.permissions (permission_code, module, action, description)
SELECT m || ':' || a, upper(m), upper(a), initcap(a) || ' ' || m
FROM unnest(ARRAY['region','country','location','department']) AS m
CROSS JOIN unnest(ARRAY['read','write','delete']) AS a
ON CONFLICT (permission_code) DO NOTHING;

-- SUPER_ADMIN & ADMIN: semua. Role lain: read saja.
INSERT INTO account.role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM account.roles r
JOIN account.permissions p
  ON p.module IN ('REGION','COUNTRY','LOCATION','DEPARTMENT')
WHERE r.role_code IN ('SUPER_ADMIN','ADMIN') OR p.action = 'READ'
ON CONFLICT DO NOTHING;
