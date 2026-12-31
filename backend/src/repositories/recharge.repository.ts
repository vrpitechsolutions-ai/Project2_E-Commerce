import { Db, db } from '../services/payment.service';

export const rechargeRepository = {
  operators: (type: string | null) => db.$queryRaw<any[]>`
    SELECT id, name, type, circle FROM telecom_operators
    WHERE (${type}::text IS NULL OR type = ${type}::text) ORDER BY name`,

  // Always filtered by owner
  lines: (userId: number, id: number | null = null, tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT l.id, l.label, l.identifier, l.line_type, l.is_self, l.operator_id,
           o.name AS operator, o.circle
    FROM saved_lines l LEFT JOIN telecom_operators o ON o.id = l.operator_id
    WHERE l.user_id = ${userId}::int AND (${id}::int IS NULL OR l.id = ${id}::int)
    ORDER BY l.is_self DESC, l.id`,

  plans: (operatorId: number, f: { id?: number; tab?: string; tag?: string; q?: string; sort?: string },
    tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT id, operator_id, price_paise::text AS price_paise, validity_days, data_desc, voice_desc,
           sms_desc, tags, tab, cashback_percent
    FROM recharge_plans
    WHERE operator_id = ${operatorId}::int AND is_active
      AND (${f.id ?? null}::int IS NULL OR id = ${f.id ?? null}::int)
      AND (${f.tab ?? null}::text IS NULL OR tab = ${f.tab ?? null}::text)
      AND (${f.tag ?? null}::text IS NULL
           OR strpos(lower(COALESCE(tags,'')), lower(${f.tag ?? null}::text)) > 0)
      AND (${f.q ?? null}::text IS NULL OR strpos(lower(concat_ws(' ', tags, data_desc, voice_desc,
           sms_desc, (price_paise / 100)::text)), lower(${f.q ?? null}::text)) > 0)
    ORDER BY CASE WHEN ${f.sort ?? 'validity'} = 'price' THEN price_paise END ASC,
             validity_days DESC NULLS FIRST, price_paise
    LIMIT 100`,

  // Valid today, for recharges, and allowed for this user's membership tier
  coupon: (code: string, userId: number, tx: Db) => tx.$queryRaw<any[]>`
    SELECT c.id, c.discount_type, c.value::text AS value FROM coupons c, users u
    WHERE u.id = ${userId}::int AND c.code = ${code} AND c.is_active
      AND c.applies_to IN ('all','recharge')
      AND (c.valid_from IS NULL OR c.valid_from <= CURRENT_DATE)
      AND (c.valid_to IS NULL OR c.valid_to >= CURRENT_DATE)
      AND (c.usage_limit IS NULL OR c.used_count < c.usage_limit)
      AND (c.min_tier IS NULL OR
           array_position(ARRAY['standard','private','elite','imperial'], u.membership_tier)
           >= array_position(ARRAY['standard','private','elite','imperial'], c.min_tier))`,

  history: (userId: number, id: number | null = null, tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT r.id, r.line_id, r.plan_id, l.label, l.identifier, o.name AS operator,
           r.base_paise::text AS base_paise, r.discount_paise::text AS discount_paise,
           r.cashback_paise::text AS cashback_paise, r.net_paise::text AS net_paise,
           r.status, t.txn_ref, r.created_at
    FROM recharges r JOIN saved_lines l ON l.id = r.line_id
    LEFT JOIN telecom_operators o ON o.id = l.operator_id
    LEFT JOIN transactions t ON t.id = r.transaction_id
    WHERE r.user_id = ${userId}::int AND (${id}::int IS NULL OR r.id = ${id}::int)
    ORDER BY r.id DESC LIMIT 100`,

  wallet: (userId: number, tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT (balance_paise - hold_paise)::text AS available_paise FROM accounts
    WHERE user_id = ${userId}::int AND type = 'wallet' AND currency = 'INR' AND status = 'active'
    ORDER BY id LIMIT 1`,
};
