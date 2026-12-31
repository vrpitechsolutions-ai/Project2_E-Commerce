import {
  db,
  type Db
} from "../services/payment.service";

import type {
  Profile,
  Wallet,
  ScanRow,
  PaymentRow
} from "../types/clearing-port.types";

export const SANDBOX_TYPE = "clearing_port_sandbox";

// Get financial user profile
export async function profile(
  userId: number,
  tx: Db = db
) {
  const [row] = await tx.$queryRaw<Profile[]>`
    SELECT
      u.id,
      u.public_id,
      u.full_name,
      u.display_name,
      u.vpa,
      u.membership_tier,
      m.name AS membership_name,
      u.status,
      u.kyc_status,
      u.kyc_tier,
      k.daily_limit_paise::text,
      k.monthly_limit_paise::text
    FROM users u
    JOIN kyc_tiers k
      ON k.tier = u.kyc_tier
    LEFT JOIN membership_tiers m
      ON m.code = u.membership_tier
    WHERE u.id = ${userId}::int
  `;

  return row;
}

// Get user wallet accounts
export async function wallets(
  userId: number,
  tx: Db = db
) {
  return tx.$queryRaw<Wallet[]>`
    SELECT
      id,
      name,
      vault_ref,
      balance_paise::text,
      hold_paise::text,
      GREATEST(
        balance_paise - hold_paise,
        0
      )::text AS available_paise,
      status
    FROM accounts
    WHERE user_id = ${userId}::int
      AND type = 'wallet'
      AND currency = 'INR'
      AND status = 'active'
    ORDER BY id
  `;
}

// Find merchant by payment address
export async function merchant(
  vpa: string,
  tx: Db = db
) {
  const [row] = await tx.$queryRaw<
    {
      id: number;
      name: string;
      vpa: string;
      is_verified: boolean;
    }[]
  >`
    SELECT
      id,
      name,
      vpa,
      is_verified
    FROM merchants
    WHERE vpa = ${vpa}
  `;

  return row;
}

// Save QR scan
export async function createScan(
  userId: number,
  payload: string,
  merchantId: number | null
) {
  const [row] = await db.$queryRaw<
    { id: number }[]
  >`
    INSERT INTO qr_scans (
      user_id,
      merchant_id,
      raw_payload
    )
    VALUES (
      ${userId}::int,
      ${merchantId}::int,
      ${payload}
    )
    RETURNING id
  `;

  return row.id;
}

// Get single scan
export async function getScan(
  userId: number,
  id: number,
  tx: Db = db
) {
  const [row] = await tx.$queryRaw<ScanRow[]>`
    SELECT
      s.id,
      s.raw_payload,
      s.merchant_id,
      m.name AS merchant_name,
      m.vpa AS merchant_vpa,
      m.is_verified AS merchant_verified,
      s.result_transaction_id,
      t.status AS payment_status,
      s.scanned_at
    FROM qr_scans s
    LEFT JOIN merchants m
      ON m.id = s.merchant_id
    LEFT JOIN transactions t
      ON t.id = s.result_transaction_id
      AND t.user_id = s.user_id
    WHERE s.user_id = ${userId}::int
      AND s.id = ${id}::int
  `;

  return row;
}

// Get recent scans and scan history
export async function listScans(
  userId: number,
  limit: number,
  offset: number
) {
  const [count] = await db.$queryRaw<
    { total: number }[]
  >`
    SELECT COUNT(*)::int AS total
    FROM qr_scans
    WHERE user_id = ${userId}::int
  `;

  const rows = await db.$queryRaw<ScanRow[]>`
    SELECT
      s.id,
      s.raw_payload,
      s.merchant_id,
      m.name AS merchant_name,
      m.vpa AS merchant_vpa,
      m.is_verified AS merchant_verified,
      s.result_transaction_id,
      t.status AS payment_status,
      s.scanned_at
    FROM qr_scans s
    LEFT JOIN merchants m
      ON m.id = s.merchant_id
    LEFT JOIN transactions t
      ON t.id = s.result_transaction_id
      AND t.user_id = s.user_id
    WHERE s.user_id = ${userId}::int
    ORDER BY s.scanned_at DESC, s.id DESC
    LIMIT ${limit}::int
    OFFSET ${offset}::int
  `;

  return {
    rows,
    total: count.total
  };
}

// Lock a scan while initiating payment
export async function lockScan(
  userId: number,
  scanId: number,
  tx: Db
) {
  const [row] = await tx.$queryRaw<
    { id: number }[]
  >`
    SELECT id
    FROM qr_scans
    WHERE user_id = ${userId}::int
      AND id = ${scanId}::int
    FOR UPDATE
  `;

  return row;
}

// Check duplicate payment
export async function paymentByKey(
  userId: number,
  key: string,
  tx: Db
) {
  const [row] = await tx.$queryRaw<PaymentRow[]>`
    SELECT
      id,
      txn_ref,
      account_id,
      amount_paise::text,
      counterparty_name,
      counterparty_ref,
      status,
      related_id,
      related_type,
      rail,
      created_at
    FROM transactions
    WHERE user_id = ${userId}::int
      AND idempotency_key = ${`${userId}:${key}`}
  `;

  return row;
}

// Calculate daily and monthly payment usage
export async function limitsUsed(
  userId: number,
  tx: Db
) {
  const [row] = await tx.$queryRaw<
    {
      daily: string;
      monthly: string;
    }[]
  >`
    SELECT
      COALESCE(
        SUM(amount_paise) FILTER (
          WHERE created_at >= date_trunc(
            'day',
            now(),
            'Asia/Kolkata'
          )
        ),
        0
      )::text AS daily,

      COALESCE(
        SUM(amount_paise),
        0
      )::text AS monthly

    FROM transactions
    WHERE user_id = ${userId}::int
      AND currency = 'INR'
      AND direction = 'debit'
      AND status IN (
        'pending',
        'processing',
        'settled',
        'in_escrow'
      )
      AND created_at >= date_trunc(
        'month',
        now(),
        'Asia/Kolkata'
      )
  `;

  return row;
}

// Create sandbox payment request
export async function createSandboxPayment(
  tx: Db,
  input: {
    userId: number;
    accountId: number;
    scanId: number;
    amountPaise: string;
    key: string;
    ref: string;
    vpa: string;
    name: string;
  }
) {
  // Sandbox only:
  // No wallet debit or external payment settlement.

  const [row] = await tx.$queryRaw<PaymentRow[]>`
    INSERT INTO transactions (
      txn_ref,
      user_id,
      account_id,
      direction,
      category,
      amount_paise,
      currency,
      counterparty_name,
      counterparty_ref,
      rail,
      related_type,
      related_id,
      idempotency_key,
      status,
      memo
    )
    VALUES (
      ${input.ref},
      ${input.userId}::int,
      ${input.accountId}::int,
      'debit',
      'purchase',
      ${input.amountPaise}::bigint,
      'INR',
      ${input.name},
      ${input.vpa},
      'INTERNAL',
      ${SANDBOX_TYPE},
      ${input.scanId}::int,
      ${`${input.userId}:${input.key}`},
      'pending',
      'SANDBOX ONLY: no funds moved'
    )
    RETURNING
      id,
      txn_ref,
      account_id,
      amount_paise::text,
      counterparty_name,
      counterparty_ref,
      status,
      related_id,
      related_type,
      rail,
      created_at
  `;

  const updated = await tx.$executeRaw`
    UPDATE qr_scans
    SET result_transaction_id = ${row.id}::int
    WHERE id = ${input.scanId}::int
      AND user_id = ${input.userId}::int
      AND result_transaction_id IS NULL
  `;

  if (updated !== 1) {
    throw new Error(
      "Scan was already linked to a transaction"
    );
  }

  return row;
}

// Get individual payment status
export async function getPayment(
  userId: number,
  id: number
) {
  const [row] = await db.$queryRaw<PaymentRow[]>`
    SELECT
      id,
      txn_ref,
      account_id,
      amount_paise::text,
      counterparty_name,
      counterparty_ref,
      status,
      related_id,
      related_type,
      rail,
      created_at
    FROM transactions
    WHERE id = ${id}::int
      AND user_id = ${userId}::int
      AND related_type = ${SANDBOX_TYPE}
  `;

  return row;
}

// Get payment history
export async function history(
  userId: number,
  limit: number,
  offset: number
) {
  const [count] = await db.$queryRaw<
    { total: number }[]
  >`
    SELECT COUNT(*)::int AS total
    FROM transactions
    WHERE user_id = ${userId}::int
      AND related_type = ${SANDBOX_TYPE}
  `;

  const rows = await db.$queryRaw<PaymentRow[]>`
    SELECT
      id,
      txn_ref,
      account_id,
      amount_paise::text,
      counterparty_name,
      counterparty_ref,
      status,
      related_id,
      related_type,
      rail,
      created_at
    FROM transactions
    WHERE user_id = ${userId}::int
      AND related_type = ${SANDBOX_TYPE}
    ORDER BY created_at DESC, id DESC
    LIMIT ${limit}::int
    OFFSET ${offset}::int
  `;

  return {
    rows,
    total: count.total
  };
}

// Get payment gateway health checks
export async function gateways() {
  return db.$queryRaw<
    {
      code: string;
      name: string;
      mode: string;
      is_enabled: boolean;
      ok: boolean | null;
      latency_ms: number | null;
      checked_at: Date | null;
    }[]
  >`
    SELECT
      g.code,
      g.name,
      g.mode,
      g.is_enabled,
      h.ok,
      h.latency_ms,
      h.checked_at
    FROM gateways g
    LEFT JOIN LATERAL (
      SELECT
        ok,
        latency_ms,
        checked_at
      FROM gateway_health_checks
      WHERE gateway_id = g.id
      ORDER BY checked_at DESC, id DESC
      LIMIT 1
    ) h ON true
    WHERE g.rail_group = 'INR'
    ORDER BY g.priority, g.id
  `;
}

// Search local merchant records
export async function searchMerchants(q: string) {
  return db.$queryRaw<
    {
      id: number;
      name: string;
      vpa: string | null;
      is_verified: boolean;
    }[]
  >`
    SELECT
      id,
      name,
      vpa,
      is_verified
    FROM merchants
    WHERE position(
      lower(${q}) in lower(name)
    ) > 0

    OR position(
      lower(${q}) in lower(
        COALESCE(vpa, '')
      )
    ) > 0

    ORDER BY name, id
    LIMIT 25
  `;
}