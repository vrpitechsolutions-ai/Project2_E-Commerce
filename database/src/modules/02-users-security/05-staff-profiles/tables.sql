-- =====================================================================
-- 02 USERS AND SECURITY  >  05-staff-profiles  (Staff (agents and bankers))
-- Schema: m02_users_security
-- =====================================================================

-- Staff only: concierge agents / bankers / admins shown on Chat, Support, Tickets
CREATE TABLE m02_users_security.agent_profiles (
  user_id          INTEGER PRIMARY KEY REFERENCES m02_users_security.users(id) ON DELETE CASCADE,
  designation      TEXT,                              -- 'Senior Client Director'
  credentials      TEXT,                              -- 'CFA Charterholder - Bar Council Advisor'
  extension        TEXT,                              -- 'EXT #882-VIP'
  direct_phone     TEXT,
  secure_line      TEXT,
  rating           DOUBLE PRECISION,
  escrows_managed  INTEGER NOT NULL DEFAULT 0,
  on_duty          BOOLEAN NOT NULL DEFAULT FALSE,
  capacity_pct     INTEGER NOT NULL DEFAULT 0,
  shift_start      TIME,
  shift_end        TIME
);
