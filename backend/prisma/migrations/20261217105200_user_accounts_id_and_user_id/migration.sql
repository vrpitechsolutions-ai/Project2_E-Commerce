-- Normalize source column name if still `id` (text)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_accounts' AND column_name = 'id' AND data_type = 'text'
  ) THEN
    ALTER TABLE "user_accounts" RENAME COLUMN "id" TO "user_id";
  END IF;
END $$;

-- Drop foreign keys referencing user_accounts
ALTER TABLE "sessions" DROP CONSTRAINT IF EXISTS "sessions_user_id_fkey";
ALTER TABLE "password_resets" DROP CONSTRAINT IF EXISTS "password_resets_user_id_fkey";
ALTER TABLE "otp_codes" DROP CONSTRAINT IF EXISTS "otp_codes_user_id_fkey";
ALTER TABLE "login_attempts" DROP CONSTRAINT IF EXISTS "login_attempts_user_id_fkey";
ALTER TABLE "audit_logs" DROP CONSTRAINT IF EXISTS "audit_logs_user_id_fkey";

-- Recreate user_accounts with `id` (SERIAL PK) as column #1 and `user_id` (UUID UNIQUE) as column #2
CREATE TABLE "user_accounts_new" (
    "id" SERIAL NOT NULL,
    "user_id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "display_name" TEXT,
    "title" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'client',
    "role_id" INTEGER,
    "membership_tier" TEXT DEFAULT 'standard',
    "kyc_tier" INTEGER NOT NULL DEFAULT 0,
    "kyc_status" TEXT NOT NULL DEFAULT 'pending',
    "status" TEXT NOT NULL DEFAULT 'active',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "phone_verified" BOOLEAN NOT NULL DEFAULT false,
    "failed_login_count" INTEGER NOT NULL DEFAULT 0,
    "locked_until" TIMESTAMPTZ(6),
    "last_login_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "user_accounts_new_pkey" PRIMARY KEY ("id")
);

INSERT INTO "user_accounts_new" (
    "user_id", "full_name", "display_name", "title", "email", "phone",
    "password_hash", "role", "role_id", "membership_tier", "kyc_tier",
    "kyc_status", "status", "is_active", "email_verified", "phone_verified",
    "failed_login_count", "locked_until", "last_login_at", "created_at", "updated_at"
)
SELECT
    "user_id", "full_name", "display_name", "title", "email", "phone",
    "password_hash", "role", "role_id", "membership_tier", "kyc_tier",
    "kyc_status", "status", "is_active", "email_verified", "phone_verified",
    "failed_login_count", "locked_until", "last_login_at", "created_at", "updated_at"
FROM "user_accounts";

DROP TABLE "user_accounts";
ALTER TABLE "user_accounts_new" RENAME TO "user_accounts";
ALTER SEQUENCE "user_accounts_new_id_seq" RENAME TO "user_accounts_id_seq";
ALTER TABLE "user_accounts" RENAME CONSTRAINT "user_accounts_new_pkey" TO "user_accounts_pkey";

-- Recreate indexes & foreign keys on user_accounts(user_id)
CREATE UNIQUE INDEX "user_accounts_user_id_key" ON "user_accounts"("user_id");
CREATE UNIQUE INDEX "user_accounts_email_key" ON "user_accounts"("email");
CREATE UNIQUE INDEX "user_accounts_phone_key" ON "user_accounts"("phone");

ALTER TABLE "user_accounts" ADD CONSTRAINT "user_accounts_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "user_accounts" ADD CONSTRAINT "user_accounts_membership_tier_fkey" FOREIGN KEY ("membership_tier") REFERENCES "membership_tiers"("code") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "user_accounts" ADD CONSTRAINT "user_accounts_kyc_tier_fkey" FOREIGN KEY ("kyc_tier") REFERENCES "kyc_tiers"("tier") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "password_resets" ADD CONSTRAINT "password_resets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "otp_codes" ADD CONSTRAINT "otp_codes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "login_attempts" ADD CONSTRAINT "login_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
