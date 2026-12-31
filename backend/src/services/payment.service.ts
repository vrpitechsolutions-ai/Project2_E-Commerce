// Shared by every payment: user lookup, transaction, wallet debit, ledger and miles
import crypto from 'crypto';
import type { UserAccount } from '@prisma/client';
import * as database from '../config/database.config';
import { bankAccountRepository } from '../repositories/bankAccount.repository';

export type Db = {
  $queryRaw<T = any>(sql: TemplateStringsArray, ...values: any[]): Promise<T>;
  $executeRaw(sql: TemplateStringsArray, ...values: any[]): Promise<number>;
  $transaction<T>(work: (tx: Db) => Promise<T>): Promise<T>;
};
export const db: Db = (database as any).prisma ?? (database as any).default;

export class PaymentError extends Error {
  constructor(public statusCode: number, message: string) { super(message); }
}
export const ref = (prefix: string) => `${prefix}-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;

// Login user (user_accounts) -> users.id, using the same resolution as bank accounts
export async function payerId(tokenUser: Pick<UserAccount, 'userId' | 'fullName' | 'email' | 'phone'>): Promise<number> {
  const id = Number(await bankAccountRepository.resolveUserId(tokenUser));
  if (!Number.isSafeInteger(id) || id < 1)
    throw new PaymentError(409, 'Your payment profile has an invalid user id');
  return id;
}

// One transaction per payment. The user row lock makes one user's payments run one at a time,
// so a double click cannot charge twice.
export const paymentTx = <T>(userId: number, work: (tx: Db) => Promise<T>) =>
  db.$transaction(async (tx) => {
    const [user] = await tx.$queryRaw<{ status: string }[]>`
      SELECT status FROM users WHERE id = ${userId}::int FOR UPDATE`;
    if (user?.status !== 'active') throw new PaymentError(403, 'This account cannot make payments');
    return work(tx);
  });

// An earlier payment with the same Idempotency-Key, if any
export async function findPayment(tx: Db, userId: number, key: string, type: string) {
  const [row] = await tx.$queryRaw<{ related_type: string; related_id: number }[]>`
    SELECT related_type, related_id FROM transactions WHERE idempotency_key = ${`${userId}:${key}`}`;
  if (row && row.related_type !== type)
    throw new PaymentError(422, 'Idempotency-Key was already used for another payment');
  return row;
}

// Takes money from the wallet and writes the ledger row. Fails as a whole if funds are short.
export async function charge(tx: Db, p: { userId: number; amount: bigint; key: string;
  category: 'flight' | 'subscription'; payee: string; relatedType: string; relatedId: number }) {
  const amount = p.amount.toString();
  const [wallet] = await tx.$queryRaw<{ id: number; balance: string }[]>`
    UPDATE accounts SET balance_paise = balance_paise - ${amount}::bigint, updated_at = now()
    WHERE id = (SELECT id FROM accounts WHERE user_id = ${p.userId}::int AND type = 'wallet'
                AND currency = 'INR' AND status = 'active' ORDER BY id LIMIT 1)
      AND balance_paise - hold_paise >= ${amount}::bigint
    RETURNING id, balance_paise::text AS balance`;
  if (!wallet) throw new PaymentError(402, 'Insufficient wallet balance or no active wallet');
  const [txn] = await tx.$queryRaw<{ id: number; txn_ref: string }[]>`
    INSERT INTO transactions (txn_ref, user_id, account_id, direction, category, amount_paise,
      balance_after_paise, counterparty_name, rail, related_type, related_id, idempotency_key,
      status, settled_at)
    VALUES (${ref('AU-TXN')}, ${p.userId}::int, ${wallet.id}::int, 'debit', ${p.category},
      ${amount}::bigint, ${wallet.balance}::bigint, ${p.payee}, 'INTERNAL', ${p.relatedType},
      ${p.relatedId}::int, ${`${p.userId}:${p.key}`}, 'settled', now())
    RETURNING id, txn_ref`;
  return { ...txn, wallet_balance_paise: wallet.balance };
}

export async function addMiles(tx: Db, userId: number, miles: number, reason: string, refId: number) {
  if (miles <= 0) return;
  await tx.$executeRaw`
    INSERT INTO points_ledger (user_id, delta_points, reason, ref_id, balance_after)
    SELECT ${userId}::int, ${miles}::int, ${reason}, ${refId}::int,
           COALESCE(SUM(delta_points), 0)::int + ${miles}::int
    FROM points_ledger WHERE user_id = ${userId}::int`;
}
