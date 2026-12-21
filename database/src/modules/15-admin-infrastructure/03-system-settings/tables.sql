-- =====================================================================
-- 15 ADMIN INFRASTRUCTURE  >  03-system-settings  (System settings)
-- Schema: m15_admin_infrastructure
-- =====================================================================

CREATE TABLE m15_admin_infrastructure.system_settings (
  key         TEXT PRIMARY KEY,                       -- 'rewards.paise_per_point','kyc.max_failed_logins'
  value       TEXT NOT NULL,
  description TEXT,
  updated_by  INTEGER REFERENCES m02_users_security.users(id),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
