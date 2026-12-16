-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateTable
CREATE TABLE "kyc_tiers" (
    "tier" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "daily_limit_paise" BIGINT NOT NULL,
    "monthly_limit_paise" BIGINT NOT NULL,
    "description" TEXT,
    CONSTRAINT "kyc_tiers_pkey" PRIMARY KEY ("tier")
);

-- CreateTable
CREATE TABLE "membership_tiers" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cashback_multiplier" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "perks_json" TEXT,
    CONSTRAINT "membership_tiers_pkey" PRIMARY KEY ("code")
);

-- AlterTable user_accounts
ALTER TABLE "user_accounts"
ADD COLUMN "display_name" TEXT,
ADD COLUMN "title" TEXT,
ADD COLUMN "phone" TEXT,
ADD COLUMN "role_id" INTEGER,
ADD COLUMN "membership_tier" TEXT DEFAULT 'standard',
ADD COLUMN "kyc_tier" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "kyc_status" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active',
ADD COLUMN "email_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "phone_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "last_login_at" TIMESTAMPTZ(6),
ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE UNIQUE INDEX "user_accounts_phone_key" ON "user_accounts"("phone");

-- AlterTable sessions
ALTER TABLE "sessions"
ADD COLUMN "device" TEXT,
ADD COLUMN "location" TEXT,
ADD COLUMN "last_seen_at" TIMESTAMPTZ(6);

-- AlterTable otp_codes (rename email -> identifier)
DROP INDEX "otp_codes_email_purpose_idx";
ALTER TABLE "otp_codes" RENAME COLUMN "email" TO "identifier";
CREATE INDEX "otp_codes_identifier_purpose_idx" ON "otp_codes"("identifier", "purpose");

-- CreateTable login_attempts
CREATE TABLE "login_attempts" (
    "id" SERIAL NOT NULL,
    "identifier" TEXT NOT NULL,
    "user_id" TEXT,
    "ip_address" TEXT,
    "method" TEXT,
    "success" BOOLEAN NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "login_attempts_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "login_attempts_identifier_created_at_idx" ON "login_attempts"("identifier", "created_at");
CREATE INDEX "login_attempts_ip_address_created_at_idx" ON "login_attempts"("ip_address", "created_at");

-- CreateTable audit_logs
CREATE TABLE "audit_logs" (
    "id" SERIAL NOT NULL,
    "actor_id" TEXT,
    "actor_role" TEXT,
    "action" TEXT NOT NULL,
    "entity_type" TEXT,
    "entity_id" TEXT,
    "ip_address" TEXT,
    "details_json" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "audit_logs_actor_id_created_at_idx" ON "audit_logs"("actor_id", "created_at");
CREATE INDEX "audit_logs_action_ip_address_created_at_idx" ON "audit_logs"("action", "ip_address", "created_at");

-- ForeignKeys
ALTER TABLE "user_accounts" ADD CONSTRAINT "user_accounts_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "user_accounts" ADD CONSTRAINT "user_accounts_membership_tier_fkey" FOREIGN KEY ("membership_tier") REFERENCES "membership_tiers"("code") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "user_accounts" ADD CONSTRAINT "user_accounts_kyc_tier_fkey" FOREIGN KEY ("kyc_tier") REFERENCES "kyc_tiers"("tier") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "login_attempts" ADD CONSTRAINT "login_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "user_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
