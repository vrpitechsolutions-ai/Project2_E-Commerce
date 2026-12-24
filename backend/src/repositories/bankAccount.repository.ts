import * as database from '../config/database.config';
import type { UserAccount } from '@prisma/client';

export type Db = {
  $queryRaw<T = any>(sql: TemplateStringsArray, ...values: any[]): Promise<T>;
  $executeRaw(sql: TemplateStringsArray, ...values: any[]): Promise<number>;
  $transaction<T>(work: (tx: Db) => Promise<T>): Promise<T>;
};

// Uses the Prisma client exported by your database.config.ts
export const prisma: Db = (database as any).prisma ?? (database as any).default;

export type AccountRow = {
  id: number | string; bank_name: string; holder_name: string; account_last4: string; ifsc: string;
  account_type: string; is_primary: boolean; status: string; mandate_status: string; created_at: Date;
};

// ids are compared as text, so both number and UUID ids work
export const bankAccountRepository = {
  resolveUserId: async (
    account: Pick<UserAccount, 'userId' | 'fullName' | 'email' | 'phone'>,
  ): Promise<string> => {
    const email = account.email?.trim() || null;
    const phone = account.phone?.trim() || null;
    const matches = email
      ? await prisma.$queryRaw<{ id: number | string }[]>`
          SELECT id FROM users WHERE lower(email) = lower(${email}) LIMIT 1`
      : phone
        ? await prisma.$queryRaw<{ id: number | string }[]>`
            SELECT id FROM users WHERE phone = ${phone} LIMIT 1`
        : [];
    if (matches[0]) return String(matches[0].id);

    const publicId = `APP-${account.userId}`;
    const created = await prisma.$queryRaw<{ id: number | string }[]>`
      INSERT INTO users (public_id, role_id, full_name, email, phone)
      SELECT ${publicId}, r.id, ${account.fullName}, ${email}, ${phone}
      FROM roles r WHERE r.name = ${'member'}
      RETURNING id`;
    if (!created[0]) throw new Error('Unable to create bank-account user: member role was not found.');
    return String(created[0].id);
  },

  list: (userId: string, db: Db = prisma) => db.$queryRaw<AccountRow[]>`
    SELECT id, bank_name, holder_name, account_last4, ifsc, account_type, is_primary,
           status, mandate_status, created_at
    FROM bank_accounts WHERE user_id::text = ${userId} AND status <> 'removed'
    ORDER BY is_primary DESC, created_at`,

  lockUser: (userId: string, db: Db) => db.$queryRaw<unknown[]>`
    SELECT 1 AS ok FROM users WHERE id::text = ${userId} FOR UPDATE`,

  secrets: (userId: string, db: Db) => db.$queryRaw<{ enc: string; ifsc: string }[]>`
    SELECT account_number_encrypted AS enc, ifsc FROM bank_accounts
    WHERE user_id::text = ${userId} AND status <> 'removed'`,

  clearPrimary: (userId: string, db: Db) => db.$executeRaw`
    UPDATE bank_accounts SET is_primary = FALSE WHERE user_id::text = ${userId}`,

  setPrimary: (id: string, userId: string, db: Db) => db.$executeRaw`
    UPDATE bank_accounts SET is_primary = TRUE
    WHERE id::text = ${id} AND user_id::text = ${userId}`,

  insert: (userId: string, d: { holder: string; bank: string; enc: string; last4: string;
    ifsc: string; type: string; primary: boolean }, db: Db) => db.$queryRaw<{ id: number | string }[]>`
    INSERT INTO bank_accounts (user_id, holder_name, bank_name, account_number_encrypted,
      account_last4, ifsc, account_type, is_primary)
    SELECT u.id, ${d.holder}, ${d.bank}, ${d.enc}, ${d.last4}, ${d.ifsc}, ${d.type}, ${d.primary}
    FROM users u WHERE u.id::text = ${userId}
    RETURNING id`,

  softDelete: (id: string, userId: string, db: Db) => db.$executeRaw`
    UPDATE bank_accounts SET status = 'removed', is_primary = FALSE, removed_at = now()
    WHERE id::text = ${id} AND user_id::text = ${userId}`,
};
