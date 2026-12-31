import { billRepository as repo } from '../repositories/bill.repository';
import { Db, PaymentError, findPayment, paymentTx, ref } from './payment.service';

const CASHBACK_PERCENT = BigInt(2);

// Moves money in or out of the wallet and writes the ledger row
async function post(tx: Db, p: { userId: number; billId: number; amount: bigint; payee: string;
  direction: 'debit' | 'credit'; key: string | null }) {
  const amount = p.amount.toString();
  const signed = (p.direction === 'debit' ? -p.amount : p.amount).toString();
  const [wallet] = await tx.$queryRaw<{ id: number; balance: string }[]>`
    UPDATE accounts SET balance_paise = balance_paise + ${signed}::bigint, updated_at = now()
    WHERE id = (SELECT id FROM accounts WHERE user_id = ${p.userId}::int AND type = 'wallet'
                AND currency = 'INR' AND status = 'active' ORDER BY id LIMIT 1)
      AND (${p.direction} = 'credit' OR balance_paise - hold_paise >= ${amount}::bigint)
    RETURNING id, balance_paise::text AS balance`;
  if (!wallet) throw new PaymentError(402, 'Insufficient wallet balance or no active wallet');
  const debit = p.direction === 'debit';
  const [txn] = await tx.$queryRaw<{ id: number; txn_ref: string }[]>`
    INSERT INTO transactions (txn_ref, user_id, account_id, direction, category, amount_paise,
      balance_after_paise, counterparty_name, rail, related_type, related_id, idempotency_key,
      status, settled_at)
    VALUES (${ref('AU-TXN')}, ${p.userId}::int, ${wallet.id}::int, ${p.direction},
      ${debit ? 'bill' : 'cashback'}, ${amount}::bigint, ${wallet.balance}::bigint, ${p.payee},
      'INTERNAL', ${debit ? 'bill' : 'bill_cashback'}, ${p.billId}::int, ${p.key}, 'settled', now())
    RETURNING id, txn_ref`;
  return { ...txn, balance: wallet.balance };
}

async function withItems(bill: any) {
  const cashback = bill.status === 'paid' ? bill.cashback_paise
    : ((BigInt(bill.amount_due_paise) * CASHBACK_PERCENT) / BigInt(100)).toString();
  return { ...bill, cashback_paise: cashback, items: await repo.items(bill.id) };
}

export const billService = {
  categories: repo.categories,
  billers: repo.billers,
  history: repo.history,
  upcoming: (userId: number) => repo.bills(userId, { unpaid: true }),

  // Reads the bill saved for this consumer number. Live fetching needs a BBPS provider.
  async fetch(userId: number, billerId: number, consumer: string) {
    const [bill] = await repo.bills(userId, { billerId, consumer, unpaid: true });
    if (!bill) throw new PaymentError(404, 'No unpaid bill found for this consumer number');
    return withItems(bill);
  },

  pay: (userId: number, billId: number, key: string) => paymentTx(userId, async (tx) => {
    const earlier = await findPayment(tx, userId, key, 'bill');
    if (earlier) {
      if (earlier.related_id !== billId)
        throw new PaymentError(422, 'Idempotency-Key was already used for another bill');
      const [bill] = await repo.bills(userId, { id: billId }, tx);
      return { replayed: true, bill };
    }
    await tx.$queryRaw`SELECT id FROM bills WHERE id = ${billId}::int FOR UPDATE`;
    const [bill] = await repo.bills(userId, { id: billId }, tx);
    if (!bill) throw new PaymentError(404, 'Bill not found');
    if (bill.status === 'paid') throw new PaymentError(409, 'This bill is already paid');
    if (bill.status === 'in_review') throw new PaymentError(409, 'This bill is in review');
    const amount = BigInt(bill.amount_due_paise);
    if (amount <= BigInt(0)) throw new PaymentError(409, 'Nothing is due on this bill');

    const common = { userId, billId, payee: bill.biller };
    const paid = await post(tx, { ...common, amount, direction: 'debit', key: `${userId}:${key}` });
    const cashback = (amount * CASHBACK_PERCENT) / BigInt(100);
    const credit = cashback > BigInt(0)
      ? await post(tx, { ...common, amount: cashback, direction: 'credit', key: null }) : paid;
    await tx.$executeRaw`
      UPDATE bills SET status = 'paid', paid_txn_id = ${paid.id}::int,
        cashback_paise = ${cashback.toString()}::bigint WHERE id = ${billId}::int`;
    const [updated] = await repo.bills(userId, { id: billId }, tx);
    return { replayed: false, bill: updated, txn_ref: paid.txn_ref,
      wallet_balance_paise: credit.balance };
  }),

  async autopay(userId: number) {
    const [[mandate], [wallet]] = await Promise.all([repo.mandate(userId), repo.wallet(userId)]);
    return { enabled: mandate?.status === 'active', limit_paise: mandate?.limit_paise ?? null,
      wallet_available_paise: wallet?.available_paise ?? '0' };
  },

  async setAutopay(userId: number, enabled: boolean, limit: number) {
    await paymentTx(userId, async (tx) => {
      const status = enabled ? 'active' : 'paused';
      const [m] = await repo.mandate(userId, tx);
      if (m) await tx.$executeRaw`UPDATE autopay_mandates SET status = ${status},
        limit_paise = ${String(limit)}::bigint WHERE id = ${m.id}::int`;
      else await tx.$executeRaw`INSERT INTO autopay_mandates
        (user_id, payee_name, mandate_type, limit_paise, frequency, status)
        VALUES (${userId}::int, 'Treasury Autopay Sweep', 'bbps_sweep', ${String(limit)}::bigint,
          'per_bill', ${status})`;
    });
    return billService.autopay(userId);
  },

  // The fixed key per bill means a bill is never auto-paid twice
  async runAutopay() {
    let paid = 0;
    for (const b of await repo.autopayDue()) {
      try {
        await billService.pay(b.user_id, b.id, `autopay-bill-${b.id}`);
        paid++;
      } catch (e) {
        console.warn(`Autopay skipped bill ${b.id}:`, e instanceof Error ? e.message : e);
      }
    }
    return paid;
  },
};

// Call once from server.ts. Checks now and then every hour.
export function startAutopay() {
  const run = () => billService.runAutopay().catch((e) => console.error('Autopay failed:', e.message));
  run();
  setInterval(run, 60 * 60 * 1000).unref();
}
