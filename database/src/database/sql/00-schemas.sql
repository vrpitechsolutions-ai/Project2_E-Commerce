-- Creates one PostgreSQL schema per category. In pgAdmin each schema is a folder:
-- aura_luxe -> Schemas -> m04_money -> Tables

CREATE SCHEMA m01_reference;
COMMENT ON SCHEMA m01_reference IS 'Category 01 - Reference';
CREATE SCHEMA m02_users_security;
COMMENT ON SCHEMA m02_users_security IS 'Category 02 - Users and Security';
CREATE SCHEMA m03_payment_gateways;
COMMENT ON SCHEMA m03_payment_gateways IS 'Category 03 - Payment Gateways';
CREATE SCHEMA m04_money;
COMMENT ON SCHEMA m04_money IS 'Category 04 - Money';
CREATE SCHEMA m05_bills_autopay_recharges;
COMMENT ON SCHEMA m05_bills_autopay_recharges IS 'Category 05 - Bills, Autopay and Recharges';
CREATE SCHEMA m06_marketplace_orders_cards;
COMMENT ON SCHEMA m06_marketplace_orders_cards IS 'Category 06 - Marketplace, Orders and Cards';
CREATE SCHEMA m07_gift_cards;
COMMENT ON SCHEMA m07_gift_cards IS 'Category 07 - Gift Cards';
CREATE SCHEMA m08_flights;
COMMENT ON SCHEMA m08_flights IS 'Category 08 - Flights';
CREATE SCHEMA m09_notifications;
COMMENT ON SCHEMA m09_notifications IS 'Category 09 - Notifications';
CREATE SCHEMA m10_support_chat_calls;
COMMENT ON SCHEMA m10_support_chat_calls IS 'Category 10 - Support, Chat and Calls';
CREATE SCHEMA m11_e_locker_vault;
COMMENT ON SCHEMA m11_e_locker_vault IS 'Category 11 - E-Locker and Vault';
CREATE SCHEMA m12_rewards_referrals;
COMMENT ON SCHEMA m12_rewards_referrals IS 'Category 12 - Rewards and Referrals';
CREATE SCHEMA m13_developer_rails;
COMMENT ON SCHEMA m13_developer_rails IS 'Category 13 - Developer Rails';
CREATE SCHEMA m14_qr_scanner;
COMMENT ON SCHEMA m14_qr_scanner IS 'Category 14 - QR Scanner';
CREATE SCHEMA m15_admin_infrastructure;
COMMENT ON SCHEMA m15_admin_infrastructure IS 'Category 15 - Admin Infrastructure';

-- Lets plain queries like  SELECT * FROM users  work without typing the schema name.
DO $$ BEGIN
  EXECUTE format('ALTER DATABASE %I SET search_path TO %s, public', current_database(),
                 'm01_reference, m02_users_security, m03_payment_gateways, m04_money, m05_bills_autopay_recharges, m06_marketplace_orders_cards, m07_gift_cards, m08_flights, m09_notifications, m10_support_chat_calls, m11_e_locker_vault, m12_rewards_referrals, m13_developer_rails, m14_qr_scanner, m15_admin_infrastructure');
EXCEPTION WHEN insufficient_privilege THEN NULL;
END $$;
