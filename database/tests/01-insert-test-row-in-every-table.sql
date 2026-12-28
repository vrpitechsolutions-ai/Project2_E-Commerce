-- =====================================================================
-- TEST 1 of 3: save one test row in EVERY table (77 tables)
--
-- HOW TO RUN (pgAdmin):
--   1. Right-click your database -> Query Tool
--   2. Paste this whole file, click Run (F5)
--   3. The result grid at the bottom lists all 77 tables with their row count.
--      Every table should show 1 or more (roles shows 4).
--   4. Then run ONE of these in the same Query Tool tab:
--        ROLLBACK;   -> undo everything, database stays clean   (recommended)
--        COMMIT;     -> keep the test rows
--
-- If you get an error part-way, run  ROLLBACK;  first, then fix and run again.
-- The rows are inserted in the right order (a user before their wallet, and so on).
-- Money is in paise: 100000 = Rs 1,000.00
-- =====================================================================

BEGIN;

-- kyc_tiers
INSERT INTO kyc_tiers (tier, name, daily_limit_paise, monthly_limit_paise)
VALUES (9001, 'test_name', 100000, 100000);

-- membership_tiers
INSERT INTO membership_tiers (code, name)
VALUES ('test_code', 'test_name');

-- roles
-- roles: already holds its 4 fixed rows (member, support_agent, admin, super_admin); nothing to insert.

-- users
INSERT INTO users (public_id, role_id, full_name, email)
VALUES ('test_public_id', (SELECT id FROM roles ORDER BY 1 LIMIT 1), 'test_full_name', 'test1@example.com');

-- gateways
INSERT INTO gateways (code, name)
VALUES ('test_code', 'test_name');

-- accounts
INSERT INTO accounts (user_id, type, name)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'wallet', 'test_name');

-- bank_accounts
INSERT INTO bank_accounts (user_id, bank_name, holder_name, account_number_encrypted, account_last4, ifsc)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_bank_name', 'test_holder_name', 'test_account_number_encrypted', 'test_account_last4', 'test_ifsc');

-- bank_balance_snapshots
INSERT INTO bank_balance_snapshots (bank_account_id, book_balance_paise)
VALUES ((SELECT id FROM bank_accounts ORDER BY 1 LIMIT 1), 100000);

-- beneficiaries
INSERT INTO beneficiaries (user_id, type, name)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'bank', 'test_name');

-- transactions
INSERT INTO transactions (txn_ref, user_id, account_id, direction, category, amount_paise)
VALUES ('test_txn_ref', (SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM accounts ORDER BY 1 LIMIT 1), 'debit', 'transfer', 100000);

-- wallet_rules
INSERT INTO wallet_rules (user_id, rule_type)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'auto_reload');

-- biller_categories
INSERT INTO biller_categories (code, name)
VALUES ('test_code', 'test_name');

-- billers
INSERT INTO billers (category_id, name)
VALUES ((SELECT id FROM biller_categories ORDER BY 1 LIMIT 1), 'test_name');

-- bills
INSERT INTO bills (user_id, biller_id, consumer_number)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM billers ORDER BY 1 LIMIT 1), 'test_consumer_number');

-- coupons
INSERT INTO coupons (code, discount_type, value)
VALUES ('test_code', 'flat', 100000);

-- telecom_operators
INSERT INTO telecom_operators (name, type)
VALUES ('test_name', 'mobile');

-- card_products
INSERT INTO card_products (issuer, name, annual_fee_paise)
VALUES ('test_issuer', 'test_name', 100000);

-- orders
INSERT INTO orders (order_ref, user_id, subtotal_paise, total_paise)
VALUES ('test_order_ref', (SELECT id FROM users ORDER BY 1 LIMIT 1), 100000, 100000);

-- product_categories
INSERT INTO product_categories (code, name)
VALUES ('test_code', 'test_name');

-- products
INSERT INTO products (category_id, sku, name, price_paise)
VALUES ((SELECT id FROM product_categories ORDER BY 1 LIMIT 1), 'test_sku', 'test_name', 100000);

-- subscriptions
INSERT INTO subscriptions (user_id, product_id, billing_period, starts_on)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM products ORDER BY 1 LIMIT 1), 'monthly', CURRENT_DATE);

-- voucher_brands
INSERT INTO voucher_brands (name)
VALUES ('test_name');

-- voucher_denominations
INSERT INTO voucher_denominations (brand_id, value_paise)
VALUES ((SELECT id FROM voucher_brands ORDER BY 1 LIMIT 1), 100000);

-- vouchers
INSERT INTO vouchers (code, brand_id, face_value_paise, balance_paise)
VALUES ('test_code', (SELECT id FROM voucher_brands ORDER BY 1 LIMIT 1), 100000, 100000);

-- flights
INSERT INTO flights (carrier_code, carrier_name, flight_no, origin, destination, depart_at, arrive_at, cabin, fare_paise)
VALUES ('test_carrier_code', 'test_carrier_name', 'test_flight_no', 'test_origin', 'test_destination', now(), now(), 'first_suite', 100000);

-- dispatch_channels
INSERT INTO dispatch_channels (user_id, channel_type, label)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'email', 'test_label');

-- notification_preferences
INSERT INTO notification_preferences (user_id)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1));

-- notifications
INSERT INTO notifications (user_id, category, title)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'transaction', 'test_title');

-- attachments
INSERT INTO attachments (filename, storage_path)
VALUES ('test_filename', 'test_storage_path');

-- call_bookings
INSERT INTO call_bookings (user_id, channel)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'voice');

-- conversations
INSERT INTO conversations (user_id, agent_id)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM users ORDER BY 1 LIMIT 1));

-- faqs
INSERT INTO faqs (question, answer)
VALUES ('test_question', 'test_answer');

-- messages
INSERT INTO messages (conversation_id, sender_id)
VALUES ((SELECT id FROM conversations ORDER BY 1 LIMIT 1), (SELECT id FROM users ORDER BY 1 LIMIT 1));

-- tickets
INSERT INTO tickets (ticket_ref, user_id, category, subject)
VALUES ('test_ticket_ref', (SELECT id FROM users ORDER BY 1 LIMIT 1), 'wire_transfers', 'test_subject');

-- consignments
INSERT INTO consignments (tracking_no, user_id, item_name, category, declared_value_paise)
VALUES ('test_tracking_no', (SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_item_name', 'horology', 100000);

-- vault_documents
INSERT INTO vault_documents (user_id, name, storage_path)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_name', 'test_storage_path');

-- perks
INSERT INTO perks (user_id, perk_code, title)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_perk_code', 'test_title');

-- points_ledger
INSERT INTO points_ledger (user_id, delta_points, reason)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 1, 'test_reason');

-- redeem_catalog
INSERT INTO redeem_catalog (name, points_cost)
VALUES ('test_name', 1);

-- redemptions
INSERT INTO redemptions (user_id, catalog_id, points_spent)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM redeem_catalog ORDER BY 1 LIMIT 1), 1);

-- referral_tiers
INSERT INTO referral_tiers (code, name, min_invites)
VALUES ('test_code', 'test_name', 1);

-- referrals
INSERT INTO referrals (referrer_id)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1));

-- ip_whitelist
INSERT INTO ip_whitelist (user_id, cidr)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_cidr');

-- webhooks
INSERT INTO webhooks (user_id, url)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_url');

-- merchants
INSERT INTO merchants (name)
VALUES ('test_name');

-- qr_scans
INSERT INTO qr_scans (user_id)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1));

-- request_logs
INSERT INTO request_logs DEFAULT VALUES;

-- service_health
INSERT INTO service_health (service_name, status)
VALUES ('test_service_name', 'operational');

-- service_uptime_daily
INSERT INTO service_uptime_daily (service_name, day, uptime_pct)
VALUES ('test_service_name', CURRENT_DATE, 1);

-- system_settings
INSERT INTO system_settings (key, value)
VALUES ('test_key', 'test_value');

-- addresses
INSERT INTO addresses (user_id, line1, city)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_line1', 'test_city');

-- agent_profiles
INSERT INTO agent_profiles (user_id)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1));

-- approval_requests
INSERT INTO approval_requests (action_type, requested_by)
VALUES ('test_action_type', (SELECT id FROM users ORDER BY 1 LIMIT 1));

-- audit_logs
INSERT INTO audit_logs (action)
VALUES ('test_action');

-- kyc_steps
INSERT INTO kyc_steps (user_id, step_code)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'aadhaar_pan');

-- sessions
INSERT INTO sessions (user_id, refresh_token_hash, expires_at)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_refresh_token_hash', now());

-- two_factor_methods
INSERT INTO two_factor_methods (user_id, method)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'totp');

-- gateway_health_checks
INSERT INTO gateway_health_checks (gateway_id, ok)
VALUES ((SELECT id FROM gateways ORDER BY 1 LIMIT 1), false);

-- gateway_metrics
INSERT INTO gateway_metrics (gateway_id, bucket_start)
VALUES ((SELECT id FROM gateways ORDER BY 1 LIMIT 1), now());

-- failed_settlements
INSERT INTO failed_settlements (transaction_id)
VALUES ((SELECT id FROM transactions ORDER BY 1 LIMIT 1));

-- transfers
INSERT INTO transfers (transfer_ref, user_id, transfer_type, rail, amount_paise)
VALUES ('test_transfer_ref', (SELECT id FROM users ORDER BY 1 LIMIT 1), 'bank', 'RTGS', 100000);

-- autopay_mandates
INSERT INTO autopay_mandates (user_id, payee_name, mandate_type, limit_paise, frequency)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_payee_name', 'bbps_sweep', 100000, 'per_bill');

-- bill_items
INSERT INTO bill_items (bill_id, label, amount_paise)
VALUES ((SELECT id FROM bills ORDER BY 1 LIMIT 1), 'test_label', 100000);

-- recharge_plans
INSERT INTO recharge_plans (operator_id, price_paise)
VALUES ((SELECT id FROM telecom_operators ORDER BY 1 LIMIT 1), 100000);

-- saved_lines
INSERT INTO saved_lines (user_id, label, identifier, line_type)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_label', 'test_identifier', 'mobile');

-- card_applications
INSERT INTO card_applications (user_id, card_product_id)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM card_products ORDER BY 1 LIMIT 1));

-- order_items
INSERT INTO order_items (order_id, product_id, unit_paise)
VALUES ((SELECT id FROM orders ORDER BY 1 LIMIT 1), (SELECT id FROM products ORDER BY 1 LIMIT 1), 100000);

-- voucher_transfers
INSERT INTO voucher_transfers (voucher_id, from_user_id)
VALUES ((SELECT id FROM vouchers ORDER BY 1 LIMIT 1), (SELECT id FROM users ORDER BY 1 LIMIT 1));

-- flight_bookings
INSERT INTO flight_bookings (booking_ref, user_id, flight_id, total_paise)
VALUES ('test_booking_ref', (SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM flights ORDER BY 1 LIMIT 1), 100000);

-- flight_seats
INSERT INTO flight_seats (flight_id, seat_no)
VALUES ((SELECT id FROM flights ORDER BY 1 LIMIT 1), 'test_seat_no');

-- ticket_messages
INSERT INTO ticket_messages (ticket_id, sender_type, body)
VALUES ((SELECT id FROM tickets ORDER BY 1 LIMIT 1), 'patron', 'test_body');

-- consignment_events
INSERT INTO consignment_events (consignment_id, step_no, title)
VALUES ((SELECT id FROM consignments ORDER BY 1 LIMIT 1), 1, 'test_title');

-- document_share_keys
INSERT INTO document_share_keys (document_id, key_hash, expires_at)
VALUES ((SELECT id FROM vault_documents ORDER BY 1 LIMIT 1), 'test_key_hash', now());

-- pickups
INSERT INTO pickups (user_id, address_id, window_start, window_end)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM addresses ORDER BY 1 LIMIT 1), now(), now());

-- api_keys
INSERT INTO api_keys (user_id, client_identifier, secret_hash)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), 'test_client_identifier', 'test_secret_hash');

-- api_usage_daily
INSERT INTO api_usage_daily (api_key_id, usage_date)
VALUES ((SELECT id FROM api_keys ORDER BY 1 LIMIT 1), CURRENT_DATE);

-- recharges
INSERT INTO recharges (user_id, line_id, plan_id, base_paise, net_paise)
VALUES ((SELECT id FROM users ORDER BY 1 LIMIT 1), (SELECT id FROM saved_lines ORDER BY 1 LIMIT 1), (SELECT id FROM recharge_plans ORDER BY 1 LIMIT 1), 100000, 100000);

-- ---------------------------------------------------------------
-- RESULT: row count of every table (look at the grid below)
-- ---------------------------------------------------------------
SELECT 'accounts' AS table_name, count(*) AS rows_saved FROM accounts
UNION ALL
SELECT 'addresses' AS table_name, count(*) AS rows_saved FROM addresses
UNION ALL
SELECT 'agent_profiles' AS table_name, count(*) AS rows_saved FROM agent_profiles
UNION ALL
SELECT 'api_keys' AS table_name, count(*) AS rows_saved FROM api_keys
UNION ALL
SELECT 'api_usage_daily' AS table_name, count(*) AS rows_saved FROM api_usage_daily
UNION ALL
SELECT 'approval_requests' AS table_name, count(*) AS rows_saved FROM approval_requests
UNION ALL
SELECT 'attachments' AS table_name, count(*) AS rows_saved FROM attachments
UNION ALL
SELECT 'audit_logs' AS table_name, count(*) AS rows_saved FROM audit_logs
UNION ALL
SELECT 'autopay_mandates' AS table_name, count(*) AS rows_saved FROM autopay_mandates
UNION ALL
SELECT 'bank_accounts' AS table_name, count(*) AS rows_saved FROM bank_accounts
UNION ALL
SELECT 'bank_balance_snapshots' AS table_name, count(*) AS rows_saved FROM bank_balance_snapshots
UNION ALL
SELECT 'beneficiaries' AS table_name, count(*) AS rows_saved FROM beneficiaries
UNION ALL
SELECT 'bill_items' AS table_name, count(*) AS rows_saved FROM bill_items
UNION ALL
SELECT 'biller_categories' AS table_name, count(*) AS rows_saved FROM biller_categories
UNION ALL
SELECT 'billers' AS table_name, count(*) AS rows_saved FROM billers
UNION ALL
SELECT 'bills' AS table_name, count(*) AS rows_saved FROM bills
UNION ALL
SELECT 'call_bookings' AS table_name, count(*) AS rows_saved FROM call_bookings
UNION ALL
SELECT 'card_applications' AS table_name, count(*) AS rows_saved FROM card_applications
UNION ALL
SELECT 'card_products' AS table_name, count(*) AS rows_saved FROM card_products
UNION ALL
SELECT 'consignment_events' AS table_name, count(*) AS rows_saved FROM consignment_events
UNION ALL
SELECT 'consignments' AS table_name, count(*) AS rows_saved FROM consignments
UNION ALL
SELECT 'conversations' AS table_name, count(*) AS rows_saved FROM conversations
UNION ALL
SELECT 'coupons' AS table_name, count(*) AS rows_saved FROM coupons
UNION ALL
SELECT 'dispatch_channels' AS table_name, count(*) AS rows_saved FROM dispatch_channels
UNION ALL
SELECT 'document_share_keys' AS table_name, count(*) AS rows_saved FROM document_share_keys
UNION ALL
SELECT 'failed_settlements' AS table_name, count(*) AS rows_saved FROM failed_settlements
UNION ALL
SELECT 'faqs' AS table_name, count(*) AS rows_saved FROM faqs
UNION ALL
SELECT 'flight_bookings' AS table_name, count(*) AS rows_saved FROM flight_bookings
UNION ALL
SELECT 'flight_seats' AS table_name, count(*) AS rows_saved FROM flight_seats
UNION ALL
SELECT 'flights' AS table_name, count(*) AS rows_saved FROM flights
UNION ALL
SELECT 'gateway_health_checks' AS table_name, count(*) AS rows_saved FROM gateway_health_checks
UNION ALL
SELECT 'gateway_metrics' AS table_name, count(*) AS rows_saved FROM gateway_metrics
UNION ALL
SELECT 'gateways' AS table_name, count(*) AS rows_saved FROM gateways
UNION ALL
SELECT 'ip_whitelist' AS table_name, count(*) AS rows_saved FROM ip_whitelist
UNION ALL
SELECT 'kyc_steps' AS table_name, count(*) AS rows_saved FROM kyc_steps
UNION ALL
SELECT 'kyc_tiers' AS table_name, count(*) AS rows_saved FROM kyc_tiers
UNION ALL
SELECT 'membership_tiers' AS table_name, count(*) AS rows_saved FROM membership_tiers
UNION ALL
SELECT 'merchants' AS table_name, count(*) AS rows_saved FROM merchants
UNION ALL
SELECT 'messages' AS table_name, count(*) AS rows_saved FROM messages
UNION ALL
SELECT 'notification_preferences' AS table_name, count(*) AS rows_saved FROM notification_preferences
UNION ALL
SELECT 'notifications' AS table_name, count(*) AS rows_saved FROM notifications
UNION ALL
SELECT 'order_items' AS table_name, count(*) AS rows_saved FROM order_items
UNION ALL
SELECT 'orders' AS table_name, count(*) AS rows_saved FROM orders
UNION ALL
SELECT 'perks' AS table_name, count(*) AS rows_saved FROM perks
UNION ALL
SELECT 'pickups' AS table_name, count(*) AS rows_saved FROM pickups
UNION ALL
SELECT 'points_ledger' AS table_name, count(*) AS rows_saved FROM points_ledger
UNION ALL
SELECT 'product_categories' AS table_name, count(*) AS rows_saved FROM product_categories
UNION ALL
SELECT 'products' AS table_name, count(*) AS rows_saved FROM products
UNION ALL
SELECT 'qr_scans' AS table_name, count(*) AS rows_saved FROM qr_scans
UNION ALL
SELECT 'recharge_plans' AS table_name, count(*) AS rows_saved FROM recharge_plans
UNION ALL
SELECT 'recharges' AS table_name, count(*) AS rows_saved FROM recharges
UNION ALL
SELECT 'redeem_catalog' AS table_name, count(*) AS rows_saved FROM redeem_catalog
UNION ALL
SELECT 'redemptions' AS table_name, count(*) AS rows_saved FROM redemptions
UNION ALL
SELECT 'referral_tiers' AS table_name, count(*) AS rows_saved FROM referral_tiers
UNION ALL
SELECT 'referrals' AS table_name, count(*) AS rows_saved FROM referrals
UNION ALL
SELECT 'request_logs' AS table_name, count(*) AS rows_saved FROM request_logs
UNION ALL
SELECT 'roles' AS table_name, count(*) AS rows_saved FROM roles
UNION ALL
SELECT 'saved_lines' AS table_name, count(*) AS rows_saved FROM saved_lines
UNION ALL
SELECT 'service_health' AS table_name, count(*) AS rows_saved FROM service_health
UNION ALL
SELECT 'service_uptime_daily' AS table_name, count(*) AS rows_saved FROM service_uptime_daily
UNION ALL
SELECT 'sessions' AS table_name, count(*) AS rows_saved FROM sessions
UNION ALL
SELECT 'subscriptions' AS table_name, count(*) AS rows_saved FROM subscriptions
UNION ALL
SELECT 'system_settings' AS table_name, count(*) AS rows_saved FROM system_settings
UNION ALL
SELECT 'telecom_operators' AS table_name, count(*) AS rows_saved FROM telecom_operators
UNION ALL
SELECT 'ticket_messages' AS table_name, count(*) AS rows_saved FROM ticket_messages
UNION ALL
SELECT 'tickets' AS table_name, count(*) AS rows_saved FROM tickets
UNION ALL
SELECT 'transactions' AS table_name, count(*) AS rows_saved FROM transactions
UNION ALL
SELECT 'transfers' AS table_name, count(*) AS rows_saved FROM transfers
UNION ALL
SELECT 'two_factor_methods' AS table_name, count(*) AS rows_saved FROM two_factor_methods
UNION ALL
SELECT 'users' AS table_name, count(*) AS rows_saved FROM users
UNION ALL
SELECT 'vault_documents' AS table_name, count(*) AS rows_saved FROM vault_documents
UNION ALL
SELECT 'voucher_brands' AS table_name, count(*) AS rows_saved FROM voucher_brands
UNION ALL
SELECT 'voucher_denominations' AS table_name, count(*) AS rows_saved FROM voucher_denominations
UNION ALL
SELECT 'voucher_transfers' AS table_name, count(*) AS rows_saved FROM voucher_transfers
UNION ALL
SELECT 'vouchers' AS table_name, count(*) AS rows_saved FROM vouchers
UNION ALL
SELECT 'wallet_rules' AS table_name, count(*) AS rows_saved FROM wallet_rules
UNION ALL
SELECT 'webhooks' AS table_name, count(*) AS rows_saved FROM webhooks
ORDER BY table_name;

-- Now run  ROLLBACK;  (undo) or  COMMIT;  (keep) in this same tab.
