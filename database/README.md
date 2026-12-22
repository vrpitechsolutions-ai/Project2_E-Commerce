# Aura Luxe / Aureus Reserve: PostgreSQL database

One database for the whole application: the **user dashboard (Private Tier)** and the **admin dashboard**.
**77 tables**, **no sample data**. Tested on PostgreSQL 16.

| File | What it is |
|---|---|
| `schema.sql` | Creates all 77 tables (columns, types, rules, indexes) and 12 reference rows (roles and tiers) |
| `setup.js` | Builds the database in one command |
| `tests/` | Optional SQL files to test the tables in pgAdmin (section 5) |

## 1. Build it (Windows)

1. Install **Node.js 20+** and **PostgreSQL**. In pgAdmin create an empty database, for example `aura_luxe` (right-click Databases, Create, Database).
2. In this folder, in the VS Code terminal:
   ```bash
   npm install
   copy .env.example .env
   ```
3. Open `.env` and put your password and database name in `DATABASE_URL`:
   `postgresql://postgres:YOUR_PASSWORD@localhost:5432/aura_luxe`
4. Build:
   ```bash
   npm run setup
   ```
   You should see `Created 77 tables in "aura_luxe".`
5. Look at it in pgAdmin: `aura_luxe -> Schemas -> public -> Tables` (press F5 on Tables to refresh).

| Command | Does |
|---|---|
| `npm run setup` | Creates the tables. Refuses to run if the database already has tables, so it can never overwrite your work by accident. |
| `npm run reset` | **Deletes everything** in that database, then rebuilds it. Use it when the design changes. It refuses to run when `APP_ENV=production`. |

If the database holds an older version of this design, run `npm run reset` once.

## 2. The 77 tables

`accounts`, `addresses`, `agent_profiles`, `api_keys`, `api_usage_daily`, `approval_requests`, `attachments`, `audit_logs`, `autopay_mandates`, `bank_accounts`, `bank_balance_snapshots`, `beneficiaries`, `bill_items`, `biller_categories`, `billers`, `bills`, `call_bookings`, `card_applications`, `card_products`, `consignment_events`, `consignments`, `conversations`, `coupons`, `dispatch_channels`, `document_share_keys`, `failed_settlements`, `faqs`, `flight_bookings`, `flight_seats`, `flights`, `gateway_health_checks`, `gateway_metrics`, `gateways`, `ip_whitelist`, `kyc_steps`, `kyc_tiers`, `membership_tiers`, `merchants`, `messages`, `notification_preferences`, `notifications`, `order_items`, `orders`, `perks`, `pickups`, `points_ledger`, `product_categories`, `products`, `qr_scans`, `recharge_plans`, `recharges`, `redeem_catalog`, `redemptions`, `referral_tiers`, `referrals`, `request_logs`, `roles`, `saved_lines`, `service_health`, `service_uptime_daily`, `sessions`, `subscriptions`, `system_settings`, `telecom_operators`, `ticket_messages`, `tickets`, `transactions`, `transfers`, `two_factor_methods`, `users`, `vault_documents`, `voucher_brands`, `voucher_denominations`, `voucher_transfers`, `vouchers`, `wallet_rules`, `webhooks`

## 3. What changed from the first version

* **Removed (login / register):** tables `otp_codes`, `password_resets`, `oauth_accounts`, `login_attempts`.
* **Removed from `users`:** `password_hash`, `failed_login_count`, `locked_until`, `email_verified`, `phone_verified`.
* **Kept on purpose:** `sessions` and `two_factor_methods` (Security settings screens), `users.last_login_at`.
* **No sample data:** `seed.sql` is gone. The 12 rows at the bottom of `schema.sql` are reference data (4 roles, 4 KYC tiers, 4 membership tiers). Every user must point to a role and a KYC tier, so they have to exist.
* Columns and rules of the other 73 tables are unchanged.

When the login module is built, add its tables to the end of `schema.sql`.

## 4. Rules built into the database

* **Money is whole paise** in `BIGINT` columns (Rs 1.00 = 100, so Rs 42,650.00 is `4265000`). Never decimals or floats.
* **`transactions` is the one ledger.** Bills, recharges, orders, flights, transfers and gift cards all post a row there. Never edit an old row; add a new one.
* **Secrets are never stored as plain text.** API secrets and tokens are hashes. Bank account numbers and PAN are encrypted plus the last 4 digits. Aadhaar numbers are never stored.
* **Checks stop bad data.** A wallet balance cannot go below 0, a status can only be one of the listed values, one user has at most one primary bank, and an email is unique ignoring upper and lower case.
* **Types:** ids are auto-numbered, yes/no columns are `BOOLEAN`, dates are `DATE`, times are `TIMESTAMPTZ`, JSON columns are `JSONB`.
* **Every admin action** goes into `audit_logs`. **One `approval_requests` table** serves every dual-signature screen.

## 5. Testing the tables

Open the files in `tests/` in pgAdmin's Query Tool (right-click the database, Query Tool).

| File | Does |
|---|---|
| `01-insert-test-row-in-every-table.sql` | Saves one test row in every table and shows the row count of each. Then run `ROLLBACK;` to undo it (or `COMMIT;` to keep it). |
| `02-select-from-every-table.sql` | One `SELECT` per table. Select one line and press F5. |
| `03-bad-data-must-fail.sql` | Six inserts that must be **rejected**. An error means the test passed. |

You can delete the `tests/` folder if you don't need it.

## 6. Agree these with the team before building more

1. **Ticket numbers:** user screens show `#TKN-8821-VLT`, admin screens `#TKT-8821`. Pick one format for `tickets.ticket_ref`.
2. **Which balance is which:** the screens call the same amount Ledger, Vault, Balance, Escrow and Wallet. Wallet balance is in `accounts`, bank balances are in `bank_balance_snapshots`.
3. **Reward points:** one conversion rate, stored in `system_settings` as `rewards.paise_per_point`.
4. **KYC tier and membership tier are different things** (`users.kyc_tier` and `users.membership_tier`).
5. **Spending groups for the dashboard donut:** add a `spend_group` column to `transactions` if the team wants fixed categories.
6. **Brand name:** Aura Luxe or Aureus Reserve.

## 7. Changing the database later

Don't edit `schema.sql` once the team has real data. Add a numbered file such as `migrations/002_add_spend_group.sql`:
```sql
ALTER TABLE transactions ADD COLUMN spend_group TEXT;
```
and tell the team to run it. Keep `schema.sql` updated as well, so `npm run reset` always rebuilds the latest design.

## 8. Common problems

| Message | Fix |
|---|---|
| `database "aura_luxe" does not exist` | Create it in pgAdmin first (setup step 1) |
| `password authentication failed` | The password in `DATABASE_URL` is wrong |
| `ECONNREFUSED` | The PostgreSQL service is not running, or the port is not 5432 |
| `already has tables, so nothing was changed` | Use `npm run reset` to rebuild (this deletes the data) |
| `Cannot find package 'pg'` | Run `npm install` in this folder |
