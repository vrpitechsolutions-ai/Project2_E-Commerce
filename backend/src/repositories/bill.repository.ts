import { Db, db } from '../services/payment.service';

export const billRepository = {
  categories: (userId: number) => db.$queryRaw<any[]>`
    SELECT c.code, c.name,
           COUNT(b.id) FILTER (WHERE b.status <> 'paid')::int AS unpaid_count
    FROM biller_categories c
    LEFT JOIN billers r ON r.category_id = c.id
    LEFT JOIN bills b ON b.biller_id = r.id AND b.user_id = ${userId}::int
    GROUP BY c.id ORDER BY c.sort_order, c.id`,

  billers: (category: string | null, q: string | null) => db.$queryRaw<any[]>`
    SELECT r.id, r.name, r.region, r.license_no, r.is_popular, c.code AS category
    FROM billers r JOIN biller_categories c ON c.id = r.category_id
    WHERE r.is_active AND (${category}::text IS NULL OR c.code = ${category}::text)
      AND (${q}::text IS NULL OR strpos(lower(r.name), lower(${q}::text)) > 0)
    ORDER BY r.is_popular DESC, r.name LIMIT 50`,

  // One user's bills. Money is returned as text in paise.
  bills: (userId: number, f: { id?: number; billerId?: number; consumer?: string; unpaid?: boolean },
    tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT b.id, b.biller_id, r.name AS biller, r.license_no, c.code AS category,
           u.full_name AS consumer_name, b.consumer_number, b.nickname, b.tariff,
           b.cycle_start::text AS cycle_start, b.cycle_end::text AS cycle_end,
           b.due_date::text AS due_date, (b.due_date - CURRENT_DATE)::int AS days_left,
           b.amount_due_paise::text AS amount_due_paise,
           b.cashback_paise::text AS cashback_paise, b.status
    FROM bills b JOIN billers r ON r.id = b.biller_id
    JOIN biller_categories c ON c.id = r.category_id JOIN users u ON u.id = b.user_id
    WHERE b.user_id = ${userId}::int
      AND (${f.id ?? null}::int IS NULL OR b.id = ${f.id ?? null}::int)
      AND (${f.billerId ?? null}::int IS NULL OR b.biller_id = ${f.billerId ?? null}::int)
      AND (${f.consumer ?? null}::text IS NULL OR b.consumer_number = ${f.consumer ?? null}::text)
      AND (${f.unpaid ?? false}::boolean = FALSE OR b.status <> 'paid')
    ORDER BY b.due_date NULLS LAST, b.id LIMIT 100`,

  items: (billId: number) => db.$queryRaw<any[]>`
    SELECT label, amount_paise::text AS amount_paise FROM bill_items
    WHERE bill_id = ${billId}::int ORDER BY id`,

  history: (userId: number) => db.$queryRaw<any[]>`
    SELECT txn_ref, direction, category, amount_paise::text AS amount_paise, counterparty_name,
           status, created_at
    FROM transactions WHERE user_id = ${userId}::int AND category IN ('bill','cashback')
      AND related_type IN ('bill','bill_cashback')
    ORDER BY id DESC LIMIT 100`,

  wallet: (userId: number) => db.$queryRaw<any[]>`
    SELECT (balance_paise - hold_paise)::text AS available_paise FROM accounts
    WHERE user_id = ${userId}::int AND type = 'wallet' AND currency = 'INR' AND status = 'active'
    ORDER BY id LIMIT 1`,

  mandate: (userId: number, tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT id, limit_paise::text AS limit_paise, status FROM autopay_mandates
    WHERE user_id = ${userId}::int AND biller_id IS NULL AND mandate_type = 'bbps_sweep'
    ORDER BY id LIMIT 1`,

  // Unpaid bills due within 2 days and inside the user's autopay ceiling
  autopayDue: () => db.$queryRaw<{ id: number; user_id: number }[]>`
    SELECT b.id, b.user_id FROM bills b
    JOIN autopay_mandates m ON m.user_id = b.user_id AND m.biller_id IS NULL
      AND m.mandate_type = 'bbps_sweep' AND m.status = 'active'
    WHERE b.status IN ('due','urgent','scheduled') AND b.due_date <= CURRENT_DATE + 2
      AND b.amount_due_paise > 0 AND b.amount_due_paise <= m.limit_paise
    ORDER BY b.due_date, b.id LIMIT 100`,
};
