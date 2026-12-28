import { z } from 'zod';

export const createBankAccountSchema = z.object({
  account_holder_name: z.string().trim().min(2).max(100),
  bank_name: z.string().trim().min(2).max(100),
  account_number: z.string().regex(/^\d{9,18}$/, 'Account number must be 9-18 digits'),
  ifsc_code: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code'),
  account_type: z.enum(['savings', 'current', 'escrow_custody', 'multi_currency']),
  is_primary: z.boolean().default(false),
});

export const accountIdSchema = z.string().regex(/^[A-Za-z0-9-]{1,36}$/, 'Invalid account id');

export type CreateBankAccountInput = z.infer<typeof createBankAccountSchema>;
