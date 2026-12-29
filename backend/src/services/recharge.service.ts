import { rechargeRepository as repo } from '../repositories/recharge.repository';
import { LineInput, QuoteInput } from '../validators/recharge.validator';
import { Db, PaymentError, db, findPayment, paymentTx, ref } from './payment.service';

const ZERO = BigInt(0);

async function operatorFor(operatorId: number, type: string, tx: Db) {
  const [op] = await tx.$queryRaw<unknown[]>`
    SELECT 1 AS ok FROM telecom_operators WHERE id = ${operatorId}::int AND type = ${type}`;
  if (!op) throw new PaymentError(422, 'Operator does not match this line type');
}

// All amounts are worked out here from the database, never taken from the request
async function price(userId: number, input: QuoteInput, tx: Db) {
  const [line] = await repo.lines(userId, input.line_id, tx);
  if (!line) throw new PaymentError(404, 'Line not found');
  const [plan] = await repo.plans(line.operator_id ?? 0, { id: input.plan_id }, tx);
  if (!plan) throw new PaymentError(404, 'This plan is not available for this line');

  const base = BigInt(plan.price_paise);
  let discount = ZERO;
  let couponId: number | null = null;
  if (input.coupon_code) {
    const [c] = await repo.coupon(input.coupon_code, userId, tx);
    if (!c) throw new PaymentError(422, 'This rebate code is not valid');
    discount = c.discount_type === 'flat' ? BigInt(c.value) : (base * BigInt(c.value)) / BigInt(100);
    if (discount >= base) throw new PaymentError(422, 'This code cannot be used on this plan');
    couponId = c.id;
  }
  // Cashback is on the plan price, as the screen shows
  const cashback = (base * BigInt(Math.round(plan.cashback_percent * 100))) / BigInt(10000);
  return { line, couponId, base, discount, cashback, net: base - discount };
}

const money = (p: { base: bigint; discount: bigint; cashback: bigint; net: bigint }) => ({
  base_paise: p.base.toString(), discount_paise: p.discount.toString(),
  cashback_paise: p.cashback.toString(), net_paise: p.net.toString(),
});

// Moves money in or out of the wallet and writes the ledger row
async function post(tx: Db, p: { userId: number; rechargeId: number; amount: bigint; payee: string;
  direction: 'debit' | 'credit'; key: string | null }) {
  const amount = p.amount.toString();
  const debit = p.direction === 'debit';
  const signed = (debit ? -p.amount : p.amount).toString();
  const [wallet] = await tx.$queryRaw<{ id: number; balance: string }[]>`
    UPDATE accounts SET balance_paise = balance_paise + ${signed}::bigint, updated_at = now()
    WHERE id = (SELECT id FROM accounts WHERE user_id = ${p.userId}::int AND type = 'wallet'
                AND currency = 'INR' AND status = 'active' ORDER BY id LIMIT 1)
      AND (${p.direction} = 'credit' OR balance_paise - hold_paise >= ${amount}::bigint)
    RETURNING id, balance_paise::text AS balance`;
  if (!wallet) throw new PaymentError(402, 'Insufficient wallet balance or no active wallet');
  const [txn] = await tx.$queryRaw<{ id: number; txn_ref: string }[]>`
    INSERT INTO transactions (txn_ref, user_id, account_id, direction, category, amount_paise,
      balance_after_paise, counterparty_name, rail, related_type, related_id, idempotency_key,
      status, settled_at)
    VALUES (${ref('AU-TXN')}, ${p.userId}::int, ${wallet.id}::int, ${p.direction},
      ${debit ? 'recharge' : 'cashback'}, ${amount}::bigint, ${wallet.balance}::bigint, ${p.payee},
      'INTERNAL', ${debit ? 'recharge' : 'recharge_cashback'}, ${p.rechargeId}::int, ${p.key},
      'settled', now())
    RETURNING id, txn_ref`;
  return { ...txn, balance: wallet.balance };
}

export const rechargeService = {
  operators: repo.operators,
  lines: (userId: number) => repo.lines(userId),
  history: (userId: number) => repo.history(userId),

  addLine: (userId: number, d: LineInput) => paymentTx(userId, async (tx) => {
    await operatorFor(d.operator_id, d.line_type, tx);
    const lines = await repo.lines(userId, null, tx);
    if (lines.some((l) => l.identifier === d.identifier))
      throw new PaymentError(409, 'This line is already saved');
    if (lines.length >= 20) throw new PaymentError(409, 'Maximum 20 lines');
    const [row] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO saved_lines (user_id, label, identifier, line_type, operator_id)
      VALUES (${userId}::int, ${d.label}, ${d.identifier}, ${d.line_type}, ${d.operator_id}::int)
      RETURNING id`;
    return (await repo.lines(userId, row.id, tx))[0];
  }),

  changeOperator: (userId: number, lineId: number, operatorId: number) =>
    paymentTx(userId, async (tx) => {
      const [line] = await repo.lines(userId, lineId, tx);
      if (!line) throw new PaymentError(404, 'Line not found');
      await operatorFor(operatorId, line.line_type, tx);
      await tx.$executeRaw`UPDATE saved_lines SET operator_id = ${operatorId}::int
        WHERE id = ${lineId}::int`;
      return (await repo.lines(userId, lineId, tx))[0];
    }),

  async plans(userId: number, lineId: number,
    filter: { tab?: string; tag?: string; q?: string; sort: string }) {
    const [line] = await repo.lines(userId, lineId);
    if (!line) throw new PaymentError(404, 'Line not found');
    return repo.plans(line.operator_id ?? 0, filter);
  },

  async quote(userId: number, input: QuoteInput) {
    const p = await price(userId, input, db);
    const [wallet] = await repo.wallet(userId);
    return { line: p.line, ...money(p), wallet_available_paise: wallet?.available_paise ?? '0' };
  },

  pay: (userId: number, key: string, input: QuoteInput) => paymentTx(userId, async (tx) => {
    const earlier = await findPayment(tx, userId, key, 'recharge');
    if (earlier) {
      const [r] = await repo.history(userId, earlier.related_id, tx);
      if (r.line_id !== input.line_id || r.plan_id !== input.plan_id)
        throw new PaymentError(422, 'Idempotency-Key was already used for another recharge');
      return { replayed: true, recharge: r };
    }
    const p = await price(userId, input, tx);
    if (p.couponId) {
      const used = await tx.$executeRaw`UPDATE coupons SET used_count = used_count + 1
        WHERE id = ${p.couponId}::int AND (usage_limit IS NULL OR used_count < usage_limit)`;
      if (!used) throw new PaymentError(422, 'This rebate code is used up');
    }
    const [{ id }] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO recharges (user_id, line_id, plan_id, coupon_id, base_paise, discount_paise,
        cashback_paise, net_paise, status)
      VALUES (${userId}::int, ${input.line_id}::int, ${input.plan_id}::int, ${p.couponId}::int,
        ${p.base.toString()}::bigint, ${p.discount.toString()}::bigint,
        ${p.cashback.toString()}::bigint, ${p.net.toString()}::bigint, 'success')
      RETURNING id`;
    const common = { userId, rechargeId: id, payee: `${p.line.operator} ${p.line.identifier}` };
    const paid = await post(tx, { ...common, amount: p.net, direction: 'debit', key: `${userId}:${key}` });
    const last = p.cashback > ZERO
      ? await post(tx, { ...common, amount: p.cashback, direction: 'credit', key: null }) : paid;
    await tx.$executeRaw`UPDATE recharges SET transaction_id = ${paid.id}::int WHERE id = ${id}::int`;
    const [recharge] = await repo.history(userId, id, tx);
    return { replayed: false, recharge, wallet_balance_paise: last.balance };
  }),
};
