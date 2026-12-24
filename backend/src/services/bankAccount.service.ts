import crypto from 'crypto';
import { AccountRow, Db, bankAccountRepository as repo, prisma } from '../repositories/bankAccount.repository';
import { CreateBankAccountInput } from '../validators/bankAccount.validator';

export class BankAccountError extends Error {
  constructor(public statusCode: number, message: string) { super(message); }
}

function key() {
  const k = Buffer.from(process.env.BANK_ENCRYPTION_KEY ?? '', 'hex');
  if (k.length !== 32) throw new Error('BANK_ENCRYPTION_KEY must be 64 hex characters');
  return k;
}
function encrypt(text: string) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString('hex')).join(':');
}
function decrypt(value: string) {
  const [iv, tag, data] = value.split(':').map((h) => Buffer.from(h, 'hex'));
  const d = crypto.createDecipheriv('aes-256-gcm', key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString('utf8');
}

const toView = ({ account_last4, holder_name, ifsc, ...rest }: AccountRow) => ({
  ...rest,
  account_holder_name: holder_name,
  account_number: `XXXXXXXX${account_last4}`,
  ifsc_code: ifsc,
});

// Every change runs in one transaction, one request at a time per user
const inTx = <T>(userId: string, work: (tx: Db) => Promise<T>) =>
  prisma.$transaction(async (tx) => {
    const user = await repo.lockUser(userId, tx);
    if (!user.length) throw new BankAccountError(401, 'User not found');
    return work(tx);
  });

// Another user's account is reported as 404
async function findOwned(id: string, userId: string, tx: Db) {
  const all = await repo.list(userId, tx);
  const account = all.find((a) => String(a.id) === id);
  if (!account) throw new BankAccountError(404, 'Bank account not found');
  return { account, all };
}

export const bankAccountService = {
  list: async (userId: string) => (await repo.list(userId)).map(toView),

  create: (userId: string, input: CreateBankAccountInput) => inTx(userId, async (tx) => {
    const existing = await repo.secrets(userId, tx);
    if (existing.some((a) => a.ifsc === input.ifsc_code && decrypt(a.enc) === input.account_number))
      throw new BankAccountError(409, 'This account is already linked');
    const primary = input.is_primary || existing.length === 0;
    if (primary) await repo.clearPrimary(userId, tx);
    const [created] = await repo.insert(userId, {
      holder: input.account_holder_name, bank: input.bank_name,
      enc: encrypt(input.account_number), last4: input.account_number.slice(-4),
      ifsc: input.ifsc_code, type: input.account_type, primary,
    }, tx);
    return toView((await findOwned(String(created.id), userId, tx)).account);
  }),

  setPrimary: (id: string, userId: string) => inTx(userId, async (tx) => {
    await findOwned(id, userId, tx);
    await repo.clearPrimary(userId, tx);
    await repo.setPrimary(id, userId, tx);
    return toView((await findOwned(id, userId, tx)).account);
  }),

  remove: (id: string, userId: string) => inTx(userId, async (tx) => {
    const { account, all } = await findOwned(id, userId, tx);
    if (account.is_primary && account.mandate_status === 'active')
      throw new BankAccountError(409, 'This primary account has an active mandate');
    await repo.softDelete(id, userId, tx);
    const next = all.find((a) => String(a.id) !== id);
    if (account.is_primary && next) await repo.setPrimary(String(next.id), userId, tx);
  }),
};
