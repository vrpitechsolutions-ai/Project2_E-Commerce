import { prisma } from '../repositories/bankAccount.repository';

// Read-only. Money is stored in paise (100 paise = Rs 1) and sent as text,
// so large amounts stay exact. usersId must be users.id, not user_accounts.id.
export async function getBalances(usersId: string) {
  const wallets = await prisma.$queryRaw<any[]>`
    SELECT type, name, balance_paise::text AS balance_paise, hold_paise::text AS hold_paise,
           status, updated_at
    FROM accounts
    WHERE user_id::text = ${usersId} AND currency = 'INR' AND status <> 'closed'
    ORDER BY id`;

  const banks = await prisma.$queryRaw<any[]>`
    SELECT b.id, b.bank_name, 'XXXXXXXX' || b.account_last4 AS account_number,
           s.book_balance_paise::text AS book_balance_paise,
           s.available_paise::text AS available_paise,
           s.fetched_at AS last_synced_at
    FROM bank_accounts b
    LEFT JOIN LATERAL (
      SELECT book_balance_paise, available_paise, fetched_at
      FROM bank_balance_snapshots WHERE bank_account_id = b.id
      ORDER BY fetched_at DESC, id DESC LIMIT 1
    ) s ON TRUE
    WHERE b.user_id::text = ${usersId} AND b.status <> 'removed' AND b.currency = 'INR'
    ORDER BY b.is_primary DESC, b.id`;

  const total = (rows: any[], field: string) =>
    rows.reduce((sum, r) => sum + BigInt(r[field] ?? 0), BigInt(0)).toString();

  return {
    wallet_total_paise: total(wallets, 'balance_paise'),
    bank_total_paise: total(banks, 'book_balance_paise'),
    wallets,
    bank_accounts: banks,
  };
}
