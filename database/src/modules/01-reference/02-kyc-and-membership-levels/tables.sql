-- =====================================================================
-- 01 REFERENCE  >  02-kyc-and-membership-levels  (KYC and membership levels)
-- Schema: m01_reference
-- =====================================================================

-- KYC tiers decide how much money a user can move (shown on Wallet screen)
CREATE TABLE m01_reference.kyc_tiers (
  tier                INTEGER PRIMARY KEY,           -- 0,1,2,3
  name                TEXT NOT NULL,
  daily_limit_paise   BIGINT NOT NULL,
  monthly_limit_paise BIGINT NOT NULL,
  description         TEXT
);

-- Membership level ("Private Tier #8821") - NOT the same thing as KYC tier
CREATE TABLE m01_reference.membership_tiers (
  code                TEXT PRIMARY KEY,              -- 'standard','private','elite','imperial'
  name                TEXT NOT NULL,
  cashback_multiplier DOUBLE PRECISION NOT NULL DEFAULT 1.0,     -- Wallet screen: "Tier 2 multiplier 1.5x"
  perks_json          JSONB
);
