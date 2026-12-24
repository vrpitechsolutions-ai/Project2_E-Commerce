-- =====================================================================
-- Align PostgreSQL tables with merged PR #16 (3dd93c9) schema.prisma
-- Renames:
--   sessions      -> auth_sessions
--   audit_logs    -> auth_audit_logs
--   bank_accounts -> app_bank_accounts
-- Type change:
--   membership_tiers.perks_json: TEXT -> JSONB
-- =====================================================================

ALTER TABLE IF EXISTS "sessions" RENAME TO "auth_sessions";
ALTER TABLE IF EXISTS "audit_logs" RENAME TO "auth_audit_logs";
ALTER TABLE IF EXISTS "bank_accounts" RENAME TO "app_bank_accounts";

ALTER TABLE "membership_tiers"
  ALTER COLUMN "perks_json" TYPE JSONB
  USING CASE
    WHEN "perks_json" IS NULL THEN NULL
    ELSE "perks_json"::jsonb
  END;
