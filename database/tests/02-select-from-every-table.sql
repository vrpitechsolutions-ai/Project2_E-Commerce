-- =====================================================================
-- TEST 2 of 3: look inside every table
--
-- pgAdmin shows only the LAST query's result when you run many at once.
-- So: select the lines of ONE query with the mouse, then press F5.
-- (Or use the first query below to see all 77 tables at once.)
-- =====================================================================

-- A. Row count of every table, all at once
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

SELECT * FROM accounts LIMIT 50;
SELECT * FROM addresses LIMIT 50;
SELECT * FROM agent_profiles LIMIT 50;
SELECT * FROM api_keys LIMIT 50;
SELECT * FROM api_usage_daily LIMIT 50;
SELECT * FROM approval_requests LIMIT 50;
SELECT * FROM attachments LIMIT 50;
SELECT * FROM audit_logs LIMIT 50;
SELECT * FROM autopay_mandates LIMIT 50;
SELECT * FROM bank_accounts LIMIT 50;
SELECT * FROM bank_balance_snapshots LIMIT 50;
SELECT * FROM beneficiaries LIMIT 50;
SELECT * FROM bill_items LIMIT 50;
SELECT * FROM biller_categories LIMIT 50;
SELECT * FROM billers LIMIT 50;
SELECT * FROM bills LIMIT 50;
SELECT * FROM call_bookings LIMIT 50;
SELECT * FROM card_applications LIMIT 50;
SELECT * FROM card_products LIMIT 50;
SELECT * FROM consignment_events LIMIT 50;
SELECT * FROM consignments LIMIT 50;
SELECT * FROM conversations LIMIT 50;
SELECT * FROM coupons LIMIT 50;
SELECT * FROM dispatch_channels LIMIT 50;
SELECT * FROM document_share_keys LIMIT 50;
SELECT * FROM failed_settlements LIMIT 50;
SELECT * FROM faqs LIMIT 50;
SELECT * FROM flight_bookings LIMIT 50;
SELECT * FROM flight_seats LIMIT 50;
SELECT * FROM flights LIMIT 50;
SELECT * FROM gateway_health_checks LIMIT 50;
SELECT * FROM gateway_metrics LIMIT 50;
SELECT * FROM gateways LIMIT 50;
SELECT * FROM ip_whitelist LIMIT 50;
SELECT * FROM kyc_steps LIMIT 50;
SELECT * FROM kyc_tiers LIMIT 50;
SELECT * FROM membership_tiers LIMIT 50;
SELECT * FROM merchants LIMIT 50;
SELECT * FROM messages LIMIT 50;
SELECT * FROM notification_preferences LIMIT 50;
SELECT * FROM notifications LIMIT 50;
SELECT * FROM order_items LIMIT 50;
SELECT * FROM orders LIMIT 50;
SELECT * FROM perks LIMIT 50;
SELECT * FROM pickups LIMIT 50;
SELECT * FROM points_ledger LIMIT 50;
SELECT * FROM product_categories LIMIT 50;
SELECT * FROM products LIMIT 50;
SELECT * FROM qr_scans LIMIT 50;
SELECT * FROM recharge_plans LIMIT 50;
SELECT * FROM recharges LIMIT 50;
SELECT * FROM redeem_catalog LIMIT 50;
SELECT * FROM redemptions LIMIT 50;
SELECT * FROM referral_tiers LIMIT 50;
SELECT * FROM referrals LIMIT 50;
SELECT * FROM request_logs LIMIT 50;
SELECT * FROM roles LIMIT 50;
SELECT * FROM saved_lines LIMIT 50;
SELECT * FROM service_health LIMIT 50;
SELECT * FROM service_uptime_daily LIMIT 50;
SELECT * FROM sessions LIMIT 50;
SELECT * FROM subscriptions LIMIT 50;
SELECT * FROM system_settings LIMIT 50;
SELECT * FROM telecom_operators LIMIT 50;
SELECT * FROM ticket_messages LIMIT 50;
SELECT * FROM tickets LIMIT 50;
SELECT * FROM transactions LIMIT 50;
SELECT * FROM transfers LIMIT 50;
SELECT * FROM two_factor_methods LIMIT 50;
SELECT * FROM users LIMIT 50;
SELECT * FROM vault_documents LIMIT 50;
SELECT * FROM voucher_brands LIMIT 50;
SELECT * FROM voucher_denominations LIMIT 50;
SELECT * FROM voucher_transfers LIMIT 50;
SELECT * FROM vouchers LIMIT 50;
SELECT * FROM wallet_rules LIMIT 50;
SELECT * FROM webhooks LIMIT 50;
