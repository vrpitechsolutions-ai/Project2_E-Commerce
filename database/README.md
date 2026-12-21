# Aura Luxe / Aureus Reserve: backend database

One PostgreSQL database for the **user dashboard (Private Tier)** and the **admin dashboard**.
**77 tables** in **15 categories**, each category split into **sub-categories**, and **no sample data**: only 12 essential rows (roles and tiers). Tested on PostgreSQL 16.

The login and register screens are **not** in this database (see section 5).

## 1. Folder structure (VS Code)

```
backend/
├── prisma/
│   ├── migrations/
│   │   ├── 0001_init/migration.sql
│   │   └── migration_lock.toml
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── database/
│   │   ├── sql/ (00-schemas.sql, 99-catalog.sql)
│   │   ├── connection.ts
│   │   ├── prisma.ts
│   │   ├── runner.ts
│   │   ├── setup.ts
│   │   └── build-migration.ts
│   └── modules/
│       ├── 01-reference/
│       │   ├── 01-access-roles/   (tables.sql)
│       │   └── 02-kyc-and-membership-levels/   (tables.sql)
│       ├── 02-users-security/
│       │   ├── 01-profile/   (tables.sql)
│       │   ├── 02-kyc-checklist/   (tables.sql)
│       │   ├── 03-sessions-and-2fa/   (tables.sql)
│       │   ├── 04-audit-and-approvals/   (tables.sql)
│       │   └── 05-staff-profiles/   (tables.sql)
│       ├── 03-payment-gateways/
│       │   ├── 01-gateway-setup/   (tables.sql)
│       │   └── 02-gateway-monitoring/   (tables.sql)
│       ├── 04-money/
│       │   ├── 01-wallet/   (tables.sql)
│       │   ├── 02-bank-accounts/   (tables.sql)
│       │   ├── 03-wallet-rules/   (tables.sql)
│       │   ├── 04-beneficiaries/   (tables.sql)
│       │   ├── 05-ledger/   (tables.sql)
│       │   └── 06-transfers/   (tables.sql)
│       ├── 05-bills-autopay-recharges/
│       │   ├── 01-billers/   (tables.sql)
│       │   ├── 02-bills/   (tables.sql)
│       │   ├── 03-autopay/   (tables.sql)
│       │   └── 04-recharges/   (tables.sql)
│       ├── 06-marketplace-orders-cards/
│       │   ├── 01-marketplace/   (tables.sql)
│       │   ├── 02-orders/   (tables.sql)
│       │   ├── 03-subscriptions/   (tables.sql)
│       │   └── 04-cards/   (tables.sql)
│       ├── 07-gift-cards/
│       │   ├── 01-brands/   (tables.sql)
│       │   └── 02-vouchers/   (tables.sql)
│       ├── 08-flights/
│       │   ├── 01-flight-search/   (tables.sql)
│       │   └── 02-bookings/   (tables.sql)
│       ├── 09-notifications/
│       │   ├── 01-inbox/   (tables.sql)
│       │   ├── 02-preferences/   (tables.sql)
│       │   └── 03-dispatch/   (tables.sql)
│       ├── 10-support-chat-calls/
│       │   ├── 01-tickets/   (tables.sql)
│       │   ├── 02-help-center/   (tables.sql)
│       │   ├── 03-chat/   (tables.sql)
│       │   └── 04-calls/   (tables.sql)
│       ├── 11-e-locker-vault/
│       │   ├── 01-consignments/   (tables.sql)
│       │   └── 02-documents/   (tables.sql)
│       ├── 12-rewards-referrals/
│       │   ├── 01-points/   (tables.sql)
│       │   ├── 02-perks-and-redeem/   (tables.sql)
│       │   └── 03-referrals/   (tables.sql)
│       ├── 13-developer-rails/
│       │   ├── 01-api-keys/   (tables.sql)
│       │   ├── 02-webhooks/   (tables.sql)
│       │   └── 03-ip-whitelist/   (tables.sql)
│       ├── 14-qr-scanner/
│       │   ├── 01-merchants/   (tables.sql)
│       │   └── 02-scans/   (tables.sql)
│       └── 15-admin-infrastructure/
│           ├── 01-request-logs/   (tables.sql)
│           ├── 02-service-health/   (tables.sql)
│           └── 03-system-settings/   (tables.sql)
├── prisma.config.ts
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

Every module folder has the same layout: **category** (`04-money`) → **sub-category** (`05-ledger`) → `tables.sql` (the tables). The 3 reference tables also have `essential.sql` (roles, KYC tiers, membership tiers).
The numbers in the folder names are the run order, so keep them.

## 2. The same structure in pgAdmin

Each category is its own PostgreSQL **schema**, so pgAdmin shows the same 15 folders:

```
aura_luxe
└── Schemas
    ├── m01_reference
    ├── m02_users_security
    ├── m03_payment_gateways
    ├── m04_money            <- open it, then Tables: accounts, bank_accounts, transactions ...
    └── ... up to m15_admin_infrastructure
```

Press **F5** on *Schemas* to refresh. A schema's number matches its VS Code folder (`m04_money` = `04-money`).

pgAdmin cannot nest a second level, so the **sub-category** is shown in two other ways:
* Click a table, open the **Properties** tab: *Comment* says `Money > Ledger (all transactions)`.
* Run this in the Query Tool for the full cheat-sheet (category, sub-category, schema, table):
  ```sql
  SELECT * FROM database_map ORDER BY category_no, sub_category_folder, table_name;
  ```

Plain queries such as `SELECT * FROM users;` work without the schema name. For a brand-new connection the database `search_path` includes all 15 schemas.

## 3. Build it (Windows)

1. Install **Node.js 20+** and **PostgreSQL**. In pgAdmin create an empty database called `aura_luxe`.
2. Open the `backend` folder in VS Code, then in the terminal:
   ```bash
   npm install
   copy .env.example .env
   ```
3. Open `.env` and put your password in `DATABASE_URL`.
4. Build:
   ```bash
   npm run db:setup
   ```
   You should see `Created 77 tables in 15 categories` and `Loaded the essential data`. The database has **no fake users or transactions**.
5. Generate the Prisma client (needs internet once):
   ```bash
   npx prisma generate
   ```

| Command | Does |
|---|---|
| `npm run db:setup` | Tables + essential data only (4 roles, 4 KYC tiers, 4 membership tiers). Refuses to run if the database already has tables. |
| `npm run db:setup:schema-only` | Tables only, completely empty (the app cannot create users until roles and tiers exist) |
| `npm run db:reset` | **Deletes everything**, then rebuilds. Refuses when `APP_ENV=production`. |
| `npm run db:seed` | Loads only the essential data (use after `db:setup:schema-only`) |
| `npm run db:migration:build` | Re-creates `prisma/migrations/0001_init/migration.sql` after you edit any `tables.sql` |
| `npx prisma studio` | Browse the data in the browser |

## 4. The categories

| # | Category | pgAdmin schema | Sub-categories: tables |
|---|---|---|---|
| 01 | **Reference** | `m01_reference` | `01-access-roles`: roles<br>`02-kyc-and-membership-levels`: kyc_tiers, membership_tiers |
| 02 | **Users and Security** | `m02_users_security` | `01-profile`: users, addresses<br>`02-kyc-checklist`: kyc_steps<br>`03-sessions-and-2fa`: sessions, two_factor_methods<br>`04-audit-and-approvals`: audit_logs, approval_requests<br>`05-staff-profiles`: agent_profiles |
| 03 | **Payment Gateways** | `m03_payment_gateways` | `01-gateway-setup`: gateways<br>`02-gateway-monitoring`: gateway_metrics, gateway_health_checks |
| 04 | **Money** | `m04_money` | `01-wallet`: accounts<br>`02-bank-accounts`: bank_accounts, bank_balance_snapshots<br>`03-wallet-rules`: wallet_rules<br>`04-beneficiaries`: beneficiaries<br>`05-ledger`: transactions, failed_settlements<br>`06-transfers`: transfers |
| 05 | **Bills, Autopay and Recharges** | `m05_bills_autopay_recharges` | `01-billers`: biller_categories, billers<br>`02-bills`: bills, bill_items<br>`03-autopay`: autopay_mandates<br>`04-recharges`: telecom_operators, recharge_plans, saved_lines, coupons, recharges |
| 06 | **Marketplace, Orders and Cards** | `m06_marketplace_orders_cards` | `01-marketplace`: product_categories, products<br>`02-orders`: orders, order_items<br>`03-subscriptions`: subscriptions<br>`04-cards`: card_products, card_applications |
| 07 | **Gift Cards** | `m07_gift_cards` | `01-brands`: voucher_brands, voucher_denominations<br>`02-vouchers`: vouchers, voucher_transfers |
| 08 | **Flights** | `m08_flights` | `01-flight-search`: flights, flight_seats<br>`02-bookings`: flight_bookings |
| 09 | **Notifications** | `m09_notifications` | `01-inbox`: notifications<br>`02-preferences`: notification_preferences<br>`03-dispatch`: dispatch_channels |
| 10 | **Support, Chat and Calls** | `m10_support_chat_calls` | `01-tickets`: attachments, tickets, ticket_messages<br>`02-help-center`: faqs<br>`03-chat`: conversations, messages<br>`04-calls`: call_bookings |
| 11 | **E-Locker and Vault** | `m11_e_locker_vault` | `01-consignments`: consignments, consignment_events, pickups<br>`02-documents`: vault_documents, document_share_keys |
| 12 | **Rewards and Referrals** | `m12_rewards_referrals` | `01-points`: points_ledger<br>`02-perks-and-redeem`: perks, redeem_catalog, redemptions<br>`03-referrals`: referral_tiers, referrals |
| 13 | **Developer Rails** | `m13_developer_rails` | `01-api-keys`: api_keys, api_usage_daily<br>`02-webhooks`: webhooks<br>`03-ip-whitelist`: ip_whitelist |
| 14 | **QR Scanner** | `m14_qr_scanner` | `01-merchants`: merchants<br>`02-scans`: qr_scans |
| 15 | **Admin Infrastructure** | `m15_admin_infrastructure` | `01-request-logs`: request_logs<br>`02-service-health`: service_health, service_uptime_daily<br>`03-system-settings`: system_settings |

## 5. What changed from the old version

* **Removed (login / register):** tables `otp_codes`, `password_resets`, `oauth_accounts`, `login_attempts`.
* **Removed from `users`:** `password_hash`, `failed_login_count`, `locked_until`, `email_verified`, `phone_verified`.
* **Kept on purpose:** `sessions` and `two_factor_methods` (the Security settings screens), `users.last_login_at`.
* **Sample data removed:** the fictional demo rows are gone. Only `essential.sql` (12 rows) remains.
* **Moved:** `wallet_rules` now has its own sub-category in Money, because it needs both `accounts` and `bank_accounts` to exist first.
* Module `02` is named `02-users-security` (was `02-users-login-security`).
* Columns and rules are unchanged for the 73 remaining tables.

When the login module is built, add its tables as a new sub-category, for example `02-users-security/06-authentication/tables.sql`, and run `npm run db:migration:build`.

## 6. Rules built into the database

* **Money is whole paise** in `BIGINT` (Rs 1.00 = 100). In Prisma these are `BigInt`; convert with `Number(x) / 100` for display and `.toString()` before sending JSON.
* **`transactions` is the one ledger.** Never edit an old row; add a new one.
* **Secrets are never stored as plain text.** Bank account numbers and PAN are encrypted plus the last 4 digits. Aadhaar numbers are never stored.
* **Checks stop bad data:** wallet balance never below 0, statuses limited to the listed values, one primary bank per user, unique email ignoring case.
* Times are `TIMESTAMPTZ` (exact moments, shown in the viewer's time zone).
* Every admin action goes into `audit_logs`; one `approval_requests` table serves every dual-signature screen.

## 7. Prisma: read this once

The tables are **created by the SQL files**, not by Prisma. `prisma/schema.prisma` describes them so you can write `prisma.user.findMany()` in TypeScript. So:

* Use `npx prisma generate` and `prisma studio`.
* Do **not** run `prisma migrate dev`, `prisma migrate reset` or `prisma db push` on this database. Prisma cannot see the CHECK rules and two special indexes, and would try to "fix" them.
* After you change a table, edit its `tables.sql`, run `npm run db:reset` (or an `ALTER TABLE`), then update the matching model in `schema.prisma`.

Example (`src/database/prisma.ts` exports the client):
```ts
import { prisma } from './database/prisma';
const user = await prisma.user.findUnique({ where: { publicId: 'SOV-8821-IN' }, include: { role: true } });
```

## 8. Agree these with the team

1. **Ticket numbers:** user screens show `#TKN-8821-VLT`, admin screens `#TKT-8821`. Pick one format for `tickets.ticket_ref`.
2. **Which balance is which:** wallet balance is in `accounts`, bank balances are in `bank_balance_snapshots`.
3. **Reward points:** one conversion rate in `system_settings` as `rewards.paise_per_point`.
4. **KYC tier and membership tier are different things** (`users.kyc_tier`, `users.membership_tier`).
5. **Spending groups for the dashboard donut:** add `spend_group` to `transactions` if you want fixed categories.
6. **Brand name:** Aura Luxe or Aureus Reserve.

## 9. Common problems

| Message | Fix |
|---|---|
| `database "aura_luxe" does not exist` | Create it in pgAdmin first |
| `password authentication failed` | Wrong password in `DATABASE_URL` |
| `ECONNREFUSED` | PostgreSQL service is not running, or the port is not 5432 |
| `already has tables, so nothing was changed` | Use `npm run db:reset` (deletes the data) |
| `Cannot find module '@prisma/client'` or `PrismaClient is not a constructor` | Run `npm install`, then `npx prisma generate` |
| `permission denied for schema` | Use the `postgres` user, or give your user ownership of the database |
