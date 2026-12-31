import { z } from 'zod';

export const billerQuerySchema = z.object({
  category: z.string().trim().max(30).optional(),
  q: z.string().trim().max(50).optional(),
});
export const fetchBillSchema = z.object({
  biller_id: z.number().int().positive(),
  consumer_number: z.string().trim().regex(/^[A-Za-z0-9-]{4,30}$/, 'Invalid consumer number'),
});
export const autopaySchema = z.object({
  enabled: z.boolean(),
  limit_paise: z.number().int().min(100).max(1_000_000_000),
});
