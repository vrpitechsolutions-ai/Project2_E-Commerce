-- Cheat-sheet: SELECT * FROM database_map;   (category -> sub-category -> table)

CREATE VIEW public.database_map AS
SELECT * FROM (VALUES
  (1, 'Reference', '01-access-roles', 'Access roles', 'm01_reference', 'roles'),
  (1, 'Reference', '02-kyc-and-membership-levels', 'KYC and membership levels', 'm01_reference', 'kyc_tiers'),
  (1, 'Reference', '02-kyc-and-membership-levels', 'KYC and membership levels', 'm01_reference', 'membership_tiers'),
  (2, 'Users and Security', '01-profile', 'Profile and addresses', 'm02_users_security', 'users'),
  (2, 'Users and Security', '01-profile', 'Profile and addresses', 'm02_users_security', 'addresses'),
  (2, 'Users and Security', '02-kyc-checklist', 'KYC checklist', 'm02_users_security', 'kyc_steps'),
  (2, 'Users and Security', '03-sessions-and-2fa', 'Sessions and two-factor', 'm02_users_security', 'sessions'),
  (2, 'Users and Security', '03-sessions-and-2fa', 'Sessions and two-factor', 'm02_users_security', 'two_factor_methods'),
  (2, 'Users and Security', '04-audit-and-approvals', 'Audit log and dual approvals', 'm02_users_security', 'audit_logs'),
  (2, 'Users and Security', '04-audit-and-approvals', 'Audit log and dual approvals', 'm02_users_security', 'approval_requests'),
  (2, 'Users and Security', '05-staff-profiles', 'Staff (agents and bankers)', 'm02_users_security', 'agent_profiles'),
  (3, 'Payment Gateways', '01-gateway-setup', 'Gateway setup', 'm03_payment_gateways', 'gateways'),
  (3, 'Payment Gateways', '02-gateway-monitoring', 'Gateway monitoring', 'm03_payment_gateways', 'gateway_metrics'),
  (3, 'Payment Gateways', '02-gateway-monitoring', 'Gateway monitoring', 'm03_payment_gateways', 'gateway_health_checks'),
  (4, 'Money', '01-wallet', 'Wallet balance', 'm04_money', 'accounts'),
  (4, 'Money', '02-bank-accounts', 'Linked bank accounts', 'm04_money', 'bank_accounts'),
  (4, 'Money', '02-bank-accounts', 'Linked bank accounts', 'm04_money', 'bank_balance_snapshots'),
  (4, 'Money', '03-wallet-rules', 'Wallet rules (auto top-up)', 'm04_money', 'wallet_rules'),
  (4, 'Money', '04-beneficiaries', 'Beneficiaries', 'm04_money', 'beneficiaries'),
  (4, 'Money', '05-ledger', 'Ledger (all transactions)', 'm04_money', 'transactions'),
  (4, 'Money', '05-ledger', 'Ledger (all transactions)', 'm04_money', 'failed_settlements'),
  (4, 'Money', '06-transfers', 'Transfers', 'm04_money', 'transfers'),
  (5, 'Bills, Autopay and Recharges', '01-billers', 'Billers', 'm05_bills_autopay_recharges', 'biller_categories'),
  (5, 'Bills, Autopay and Recharges', '01-billers', 'Billers', 'm05_bills_autopay_recharges', 'billers'),
  (5, 'Bills, Autopay and Recharges', '02-bills', 'Bills', 'm05_bills_autopay_recharges', 'bills'),
  (5, 'Bills, Autopay and Recharges', '02-bills', 'Bills', 'm05_bills_autopay_recharges', 'bill_items'),
  (5, 'Bills, Autopay and Recharges', '03-autopay', 'Autopay', 'm05_bills_autopay_recharges', 'autopay_mandates'),
  (5, 'Bills, Autopay and Recharges', '04-recharges', 'Mobile recharges', 'm05_bills_autopay_recharges', 'telecom_operators'),
  (5, 'Bills, Autopay and Recharges', '04-recharges', 'Mobile recharges', 'm05_bills_autopay_recharges', 'recharge_plans'),
  (5, 'Bills, Autopay and Recharges', '04-recharges', 'Mobile recharges', 'm05_bills_autopay_recharges', 'saved_lines'),
  (5, 'Bills, Autopay and Recharges', '04-recharges', 'Mobile recharges', 'm05_bills_autopay_recharges', 'coupons'),
  (5, 'Bills, Autopay and Recharges', '04-recharges', 'Mobile recharges', 'm05_bills_autopay_recharges', 'recharges'),
  (6, 'Marketplace, Orders and Cards', '01-marketplace', 'Marketplace catalogue', 'm06_marketplace_orders_cards', 'product_categories'),
  (6, 'Marketplace, Orders and Cards', '01-marketplace', 'Marketplace catalogue', 'm06_marketplace_orders_cards', 'products'),
  (6, 'Marketplace, Orders and Cards', '02-orders', 'Orders', 'm06_marketplace_orders_cards', 'orders'),
  (6, 'Marketplace, Orders and Cards', '02-orders', 'Orders', 'm06_marketplace_orders_cards', 'order_items'),
  (6, 'Marketplace, Orders and Cards', '03-subscriptions', 'Subscriptions', 'm06_marketplace_orders_cards', 'subscriptions'),
  (6, 'Marketplace, Orders and Cards', '04-cards', 'Cards', 'm06_marketplace_orders_cards', 'card_products'),
  (6, 'Marketplace, Orders and Cards', '04-cards', 'Cards', 'm06_marketplace_orders_cards', 'card_applications'),
  (7, 'Gift Cards', '01-brands', 'Brands and denominations', 'm07_gift_cards', 'voucher_brands'),
  (7, 'Gift Cards', '01-brands', 'Brands and denominations', 'm07_gift_cards', 'voucher_denominations'),
  (7, 'Gift Cards', '02-vouchers', 'Vouchers', 'm07_gift_cards', 'vouchers'),
  (7, 'Gift Cards', '02-vouchers', 'Vouchers', 'm07_gift_cards', 'voucher_transfers'),
  (8, 'Flights', '01-flight-search', 'Flights and seats', 'm08_flights', 'flights'),
  (8, 'Flights', '01-flight-search', 'Flights and seats', 'm08_flights', 'flight_seats'),
  (8, 'Flights', '02-bookings', 'Bookings', 'm08_flights', 'flight_bookings'),
  (9, 'Notifications', '01-inbox', 'Inbox', 'm09_notifications', 'notifications'),
  (9, 'Notifications', '02-preferences', 'Preferences', 'm09_notifications', 'notification_preferences'),
  (9, 'Notifications', '03-dispatch', 'Dispatch channels (admin)', 'm09_notifications', 'dispatch_channels'),
  (10, 'Support, Chat and Calls', '01-tickets', 'Support tickets', 'm10_support_chat_calls', 'attachments'),
  (10, 'Support, Chat and Calls', '01-tickets', 'Support tickets', 'm10_support_chat_calls', 'tickets'),
  (10, 'Support, Chat and Calls', '01-tickets', 'Support tickets', 'm10_support_chat_calls', 'ticket_messages'),
  (10, 'Support, Chat and Calls', '02-help-center', 'Help centre', 'm10_support_chat_calls', 'faqs'),
  (10, 'Support, Chat and Calls', '03-chat', 'Concierge chat', 'm10_support_chat_calls', 'conversations'),
  (10, 'Support, Chat and Calls', '03-chat', 'Concierge chat', 'm10_support_chat_calls', 'messages'),
  (10, 'Support, Chat and Calls', '04-calls', 'Call bookings', 'm10_support_chat_calls', 'call_bookings'),
  (11, 'E-Locker and Vault', '01-consignments', 'Consignments and pickups', 'm11_e_locker_vault', 'consignments'),
  (11, 'E-Locker and Vault', '01-consignments', 'Consignments and pickups', 'm11_e_locker_vault', 'consignment_events'),
  (11, 'E-Locker and Vault', '01-consignments', 'Consignments and pickups', 'm11_e_locker_vault', 'pickups'),
  (11, 'E-Locker and Vault', '02-documents', 'Vault documents', 'm11_e_locker_vault', 'vault_documents'),
  (11, 'E-Locker and Vault', '02-documents', 'Vault documents', 'm11_e_locker_vault', 'document_share_keys'),
  (12, 'Rewards and Referrals', '01-points', 'Points', 'm12_rewards_referrals', 'points_ledger'),
  (12, 'Rewards and Referrals', '02-perks-and-redeem', 'Perks and redeem', 'm12_rewards_referrals', 'perks'),
  (12, 'Rewards and Referrals', '02-perks-and-redeem', 'Perks and redeem', 'm12_rewards_referrals', 'redeem_catalog'),
  (12, 'Rewards and Referrals', '02-perks-and-redeem', 'Perks and redeem', 'm12_rewards_referrals', 'redemptions'),
  (12, 'Rewards and Referrals', '03-referrals', 'Referrals', 'm12_rewards_referrals', 'referral_tiers'),
  (12, 'Rewards and Referrals', '03-referrals', 'Referrals', 'm12_rewards_referrals', 'referrals'),
  (13, 'Developer Rails', '01-api-keys', 'API keys and usage', 'm13_developer_rails', 'api_keys'),
  (13, 'Developer Rails', '01-api-keys', 'API keys and usage', 'm13_developer_rails', 'api_usage_daily'),
  (13, 'Developer Rails', '02-webhooks', 'Webhooks', 'm13_developer_rails', 'webhooks'),
  (13, 'Developer Rails', '03-ip-whitelist', 'IP whitelist', 'm13_developer_rails', 'ip_whitelist'),
  (14, 'QR Scanner', '01-merchants', 'Merchants', 'm14_qr_scanner', 'merchants'),
  (14, 'QR Scanner', '02-scans', 'Scans', 'm14_qr_scanner', 'qr_scans'),
  (15, 'Admin Infrastructure', '01-request-logs', 'Request logs', 'm15_admin_infrastructure', 'request_logs'),
  (15, 'Admin Infrastructure', '02-service-health', 'Service health and uptime', 'm15_admin_infrastructure', 'service_health'),
  (15, 'Admin Infrastructure', '02-service-health', 'Service health and uptime', 'm15_admin_infrastructure', 'service_uptime_daily'),
  (15, 'Admin Infrastructure', '03-system-settings', 'System settings', 'm15_admin_infrastructure', 'system_settings')
) AS m(category_no, category, sub_category_folder, sub_category, schema_name, table_name);

COMMENT ON TABLE m01_reference.roles IS 'Reference > Access roles';
COMMENT ON TABLE m01_reference.kyc_tiers IS 'Reference > KYC and membership levels';
COMMENT ON TABLE m01_reference.membership_tiers IS 'Reference > KYC and membership levels';
COMMENT ON TABLE m02_users_security.users IS 'Users and Security > Profile and addresses';
COMMENT ON TABLE m02_users_security.addresses IS 'Users and Security > Profile and addresses';
COMMENT ON TABLE m02_users_security.kyc_steps IS 'Users and Security > KYC checklist';
COMMENT ON TABLE m02_users_security.sessions IS 'Users and Security > Sessions and two-factor';
COMMENT ON TABLE m02_users_security.two_factor_methods IS 'Users and Security > Sessions and two-factor';
COMMENT ON TABLE m02_users_security.audit_logs IS 'Users and Security > Audit log and dual approvals';
COMMENT ON TABLE m02_users_security.approval_requests IS 'Users and Security > Audit log and dual approvals';
COMMENT ON TABLE m02_users_security.agent_profiles IS 'Users and Security > Staff (agents and bankers)';
COMMENT ON TABLE m03_payment_gateways.gateways IS 'Payment Gateways > Gateway setup';
COMMENT ON TABLE m03_payment_gateways.gateway_metrics IS 'Payment Gateways > Gateway monitoring';
COMMENT ON TABLE m03_payment_gateways.gateway_health_checks IS 'Payment Gateways > Gateway monitoring';
COMMENT ON TABLE m04_money.accounts IS 'Money > Wallet balance';
COMMENT ON TABLE m04_money.bank_accounts IS 'Money > Linked bank accounts';
COMMENT ON TABLE m04_money.bank_balance_snapshots IS 'Money > Linked bank accounts';
COMMENT ON TABLE m04_money.wallet_rules IS 'Money > Wallet rules (auto top-up)';
COMMENT ON TABLE m04_money.beneficiaries IS 'Money > Beneficiaries';
COMMENT ON TABLE m04_money.transactions IS 'Money > Ledger (all transactions)';
COMMENT ON TABLE m04_money.failed_settlements IS 'Money > Ledger (all transactions)';
COMMENT ON TABLE m04_money.transfers IS 'Money > Transfers';
COMMENT ON TABLE m05_bills_autopay_recharges.biller_categories IS 'Bills, Autopay and Recharges > Billers';
COMMENT ON TABLE m05_bills_autopay_recharges.billers IS 'Bills, Autopay and Recharges > Billers';
COMMENT ON TABLE m05_bills_autopay_recharges.bills IS 'Bills, Autopay and Recharges > Bills';
COMMENT ON TABLE m05_bills_autopay_recharges.bill_items IS 'Bills, Autopay and Recharges > Bills';
COMMENT ON TABLE m05_bills_autopay_recharges.autopay_mandates IS 'Bills, Autopay and Recharges > Autopay';
COMMENT ON TABLE m05_bills_autopay_recharges.telecom_operators IS 'Bills, Autopay and Recharges > Mobile recharges';
COMMENT ON TABLE m05_bills_autopay_recharges.recharge_plans IS 'Bills, Autopay and Recharges > Mobile recharges';
COMMENT ON TABLE m05_bills_autopay_recharges.saved_lines IS 'Bills, Autopay and Recharges > Mobile recharges';
COMMENT ON TABLE m05_bills_autopay_recharges.coupons IS 'Bills, Autopay and Recharges > Mobile recharges';
COMMENT ON TABLE m05_bills_autopay_recharges.recharges IS 'Bills, Autopay and Recharges > Mobile recharges';
COMMENT ON TABLE m06_marketplace_orders_cards.product_categories IS 'Marketplace, Orders and Cards > Marketplace catalogue';
COMMENT ON TABLE m06_marketplace_orders_cards.products IS 'Marketplace, Orders and Cards > Marketplace catalogue';
COMMENT ON TABLE m06_marketplace_orders_cards.orders IS 'Marketplace, Orders and Cards > Orders';
COMMENT ON TABLE m06_marketplace_orders_cards.order_items IS 'Marketplace, Orders and Cards > Orders';
COMMENT ON TABLE m06_marketplace_orders_cards.subscriptions IS 'Marketplace, Orders and Cards > Subscriptions';
COMMENT ON TABLE m06_marketplace_orders_cards.card_products IS 'Marketplace, Orders and Cards > Cards';
COMMENT ON TABLE m06_marketplace_orders_cards.card_applications IS 'Marketplace, Orders and Cards > Cards';
COMMENT ON TABLE m07_gift_cards.voucher_brands IS 'Gift Cards > Brands and denominations';
COMMENT ON TABLE m07_gift_cards.voucher_denominations IS 'Gift Cards > Brands and denominations';
COMMENT ON TABLE m07_gift_cards.vouchers IS 'Gift Cards > Vouchers';
COMMENT ON TABLE m07_gift_cards.voucher_transfers IS 'Gift Cards > Vouchers';
COMMENT ON TABLE m08_flights.flights IS 'Flights > Flights and seats';
COMMENT ON TABLE m08_flights.flight_seats IS 'Flights > Flights and seats';
COMMENT ON TABLE m08_flights.flight_bookings IS 'Flights > Bookings';
COMMENT ON TABLE m09_notifications.notifications IS 'Notifications > Inbox';
COMMENT ON TABLE m09_notifications.notification_preferences IS 'Notifications > Preferences';
COMMENT ON TABLE m09_notifications.dispatch_channels IS 'Notifications > Dispatch channels (admin)';
COMMENT ON TABLE m10_support_chat_calls.attachments IS 'Support, Chat and Calls > Support tickets';
COMMENT ON TABLE m10_support_chat_calls.tickets IS 'Support, Chat and Calls > Support tickets';
COMMENT ON TABLE m10_support_chat_calls.ticket_messages IS 'Support, Chat and Calls > Support tickets';
COMMENT ON TABLE m10_support_chat_calls.faqs IS 'Support, Chat and Calls > Help centre';
COMMENT ON TABLE m10_support_chat_calls.conversations IS 'Support, Chat and Calls > Concierge chat';
COMMENT ON TABLE m10_support_chat_calls.messages IS 'Support, Chat and Calls > Concierge chat';
COMMENT ON TABLE m10_support_chat_calls.call_bookings IS 'Support, Chat and Calls > Call bookings';
COMMENT ON TABLE m11_e_locker_vault.consignments IS 'E-Locker and Vault > Consignments and pickups';
COMMENT ON TABLE m11_e_locker_vault.consignment_events IS 'E-Locker and Vault > Consignments and pickups';
COMMENT ON TABLE m11_e_locker_vault.pickups IS 'E-Locker and Vault > Consignments and pickups';
COMMENT ON TABLE m11_e_locker_vault.vault_documents IS 'E-Locker and Vault > Vault documents';
COMMENT ON TABLE m11_e_locker_vault.document_share_keys IS 'E-Locker and Vault > Vault documents';
COMMENT ON TABLE m12_rewards_referrals.points_ledger IS 'Rewards and Referrals > Points';
COMMENT ON TABLE m12_rewards_referrals.perks IS 'Rewards and Referrals > Perks and redeem';
COMMENT ON TABLE m12_rewards_referrals.redeem_catalog IS 'Rewards and Referrals > Perks and redeem';
COMMENT ON TABLE m12_rewards_referrals.redemptions IS 'Rewards and Referrals > Perks and redeem';
COMMENT ON TABLE m12_rewards_referrals.referral_tiers IS 'Rewards and Referrals > Referrals';
COMMENT ON TABLE m12_rewards_referrals.referrals IS 'Rewards and Referrals > Referrals';
COMMENT ON TABLE m13_developer_rails.api_keys IS 'Developer Rails > API keys and usage';
COMMENT ON TABLE m13_developer_rails.api_usage_daily IS 'Developer Rails > API keys and usage';
COMMENT ON TABLE m13_developer_rails.webhooks IS 'Developer Rails > Webhooks';
COMMENT ON TABLE m13_developer_rails.ip_whitelist IS 'Developer Rails > IP whitelist';
COMMENT ON TABLE m14_qr_scanner.merchants IS 'QR Scanner > Merchants';
COMMENT ON TABLE m14_qr_scanner.qr_scans IS 'QR Scanner > Scans';
COMMENT ON TABLE m15_admin_infrastructure.request_logs IS 'Admin Infrastructure > Request logs';
COMMENT ON TABLE m15_admin_infrastructure.service_health IS 'Admin Infrastructure > Service health and uptime';
COMMENT ON TABLE m15_admin_infrastructure.service_uptime_daily IS 'Admin Infrastructure > Service health and uptime';
COMMENT ON TABLE m15_admin_infrastructure.system_settings IS 'Admin Infrastructure > System settings';
