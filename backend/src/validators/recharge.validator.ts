import { z } from 'zod';

const id = z.number().int().positive();
const lineType = z.enum(['mobile', 'dth', 'esim']);

export const operatorQuerySchema = z.object({ type: lineType.optional() });
export const lineSchema = z.object({
  label: z.string().trim().min(2).max(60),
  identifier: z.string().transform((v) => v.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\+?\d{8,15}$/, 'Enter a mobile number or DTH id (8-15 digits)')),
  line_type: lineType,
  operator_id: id,
});
export const operatorChangeSchema = z.object({ operator_id: id });
export const planQuerySchema = z.object({
  line_id: z.string().regex(/^[1-9]\d{0,8}$/, 'line_id is required').transform(Number),
  tab: z.enum(['popular', 'data_booster', 'unlimited', 'roaming', 'addon']).optional(),
  tag: z.string().trim().max(20).optional(),
  q: z.string().trim().max(40).optional(),
  sort: z.enum(['validity', 'price']).default('validity'),
});
export const quoteSchema = z.object({
  line_id: id,
  plan_id: id,
  coupon_code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_]{3,30}$/, 'Invalid code').optional(),
});
export type LineInput = z.infer<typeof lineSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;
