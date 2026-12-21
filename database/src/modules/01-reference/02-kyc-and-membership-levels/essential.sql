-- =====================================================================
-- ESSENTIAL DATA (always loaded)  01 REFERENCE  >  02-kyc-and-membership-levels  (KYC and membership levels)
-- Schema: m01_reference
-- =====================================================================

-- kyc_tiers (4)
INSERT INTO m01_reference.kyc_tiers (tier, name, daily_limit_paise, monthly_limit_paise, description) VALUES (0, 'Unverified', 0, 0, 'Cannot move money');
INSERT INTO m01_reference.kyc_tiers (tier, name, daily_limit_paise, monthly_limit_paise, description) VALUES (1, 'Basic', 10000000, 50000000, 'Rs 1,00,000 per day');
INSERT INTO m01_reference.kyc_tiers (tier, name, daily_limit_paise, monthly_limit_paise, description) VALUES (2, 'Verified Sovereign Patron', 200000000, 1000000000, 'Rs 20,00,000 per day');
INSERT INTO m01_reference.kyc_tiers (tier, name, daily_limit_paise, monthly_limit_paise, description) VALUES (3, 'Sovereign Infinite', 1000000000, 30000000000, 'Rs 1,00,00,000 per day');

-- membership_tiers (4)
INSERT INTO m01_reference.membership_tiers (code, name, cashback_multiplier, perks_json) VALUES ('standard', 'Standard', 1.0, '[]');
INSERT INTO m01_reference.membership_tiers (code, name, cashback_multiplier, perks_json) VALUES ('private', 'Private Tier', 1.5, '["Priority concierge","Zero fee transfers"]');
INSERT INTO m01_reference.membership_tiers (code, name, cashback_multiplier, perks_json) VALUES ('elite', 'Elite Sovereign Patron', 2.0, '["Dedicated banker","Lounge access"]');
INSERT INTO m01_reference.membership_tiers (code, name, cashback_multiplier, perks_json) VALUES ('imperial', 'Imperial Sovereign', 3.0, '["Air charter pass","Bespoke routing"]');

