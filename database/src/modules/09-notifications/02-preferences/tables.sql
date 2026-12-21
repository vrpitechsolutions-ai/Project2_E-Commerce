-- =====================================================================
-- 09 NOTIFICATIONS  >  02-preferences  (Preferences)
-- Schema: m09_notifications
-- =====================================================================

CREATE TABLE m09_notifications.notification_preferences (
  user_id         INTEGER PRIMARY KEY REFERENCES m02_users_security.users(id) ON DELETE CASCADE,
  focus_mode      BOOLEAN NOT NULL DEFAULT FALSE,  -- 'Executive Focus Mode'
  channels_json   JSONB,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
