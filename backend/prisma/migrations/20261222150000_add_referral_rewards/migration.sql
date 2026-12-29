BEGIN;

-- Create referral status enums

CREATE TYPE "ReferralStatus" AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED'
);

CREATE TYPE "ReferralRewardStatus" AS ENUM (
    'PENDING',
    'CREDITED',
    'CANCELLED'
);

-- Add referral code to existing user table

ALTER TABLE "user_accounts"
ADD COLUMN IF NOT EXISTS "referral_code" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS
"user_accounts_referral_code_key"
ON "user_accounts"("referral_code");

-- Create referrals table

CREATE TABLE "referrals" (
    "id" TEXT NOT NULL,

    "referrer_user_id" TEXT NOT NULL,

    "referred_user_id" TEXT NOT NULL,

    "referral_code" TEXT NOT NULL,

    "status" "ReferralStatus"
        NOT NULL DEFAULT 'PENDING',

    "applied_at" TIMESTAMP(3)
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    "reviewed_at" TIMESTAMP(3),

    "reviewed_by_user_id" TEXT,

    "rejection_reason" TEXT,

    CONSTRAINT "referrals_pkey"
        PRIMARY KEY ("id"),

    CONSTRAINT "referrals_no_self_referral_check"
        CHECK ("referrer_user_id" <> "referred_user_id")
);

-- Referral indexes

CREATE UNIQUE INDEX "referrals_referred_user_id_key"
ON "referrals"("referred_user_id");

CREATE INDEX "referrals_referrer_user_id_status_idx"
ON "referrals"("referrer_user_id", "status");

CREATE INDEX "referrals_status_applied_at_idx"
ON "referrals"("status", "applied_at");

-- Referral foreign keys

ALTER TABLE "referrals"
ADD CONSTRAINT "referrals_referrer_user_id_fkey"
FOREIGN KEY ("referrer_user_id")
REFERENCES "user_accounts"("user_id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "referrals"
ADD CONSTRAINT "referrals_referred_user_id_fkey"
FOREIGN KEY ("referred_user_id")
REFERENCES "user_accounts"("user_id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "referrals"
ADD CONSTRAINT "referrals_reviewed_by_user_id_fkey"
FOREIGN KEY ("reviewed_by_user_id")
REFERENCES "user_accounts"("user_id")
ON DELETE SET NULL ON UPDATE CASCADE;

-- Create referral rewards table

CREATE TABLE "referral_rewards" (
    "id" TEXT NOT NULL,

    "referral_id" TEXT NOT NULL,

    "referrer_user_id" TEXT NOT NULL,

    "amount_paise" BIGINT NOT NULL,

    "status" "ReferralRewardStatus"
        NOT NULL DEFAULT 'PENDING',

    "created_at" TIMESTAMP(3)
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    "credited_at" TIMESTAMP(3),

    CONSTRAINT "referral_rewards_pkey"
        PRIMARY KEY ("id"),

    CONSTRAINT "referral_rewards_amount_positive_check"
        CHECK ("amount_paise" > 0)
);

-- Reward indexes

CREATE UNIQUE INDEX "referral_rewards_referral_id_key"
ON "referral_rewards"("referral_id");

CREATE INDEX "referral_rewards_referrer_user_id_status_idx"
ON "referral_rewards"("referrer_user_id", "status");

-- Reward foreign keys

ALTER TABLE "referral_rewards"
ADD CONSTRAINT "referral_rewards_referral_id_fkey"
FOREIGN KEY ("referral_id")
REFERENCES "referrals"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "referral_rewards"
ADD CONSTRAINT "referral_rewards_referrer_user_id_fkey"
FOREIGN KEY ("referrer_user_id")
REFERENCES "user_accounts"("user_id")
ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;