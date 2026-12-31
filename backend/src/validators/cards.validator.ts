import { z } from "zod";

export const listCardsQuerySchema = z.object({
  issuer: z.string().trim().max(120).optional(),
  material: z.string().trim().max(120).optional(),
  reward_type: z.string().trim().max(120).optional(),
  max_annual_fee: z.coerce.number().min(0).max(10_000_000).optional(),
  min_income: z.coerce.number().min(0).max(1_000_000_000).optional(),
  search: z.string().trim().max(120).optional(),
  sort: z.enum(["prestige", "fee_asc", "fee_desc"]).default("prestige"),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const cardIdParamSchema = z.coerce.number().int().positive();

export const preCheckSchema = z.object({
  card_product_id: z.coerce.number().int().positive(),
  declared_income: z.coerce.number().positive().max(1_000_000_000),
});

export const createApplicationSchema = z.object({
  card_product_id: z.coerce.number().int().positive(),
  declared_income: z.coerce.number().positive().max(1_000_000_000),
  linked_bank_id: z.coerce.number().int().positive().optional(),
});

export const addCartItemSchema = z.object({
  product_sku: z.string().trim().min(2).max(80),
  product_name: z.string().trim().min(2).max(160),
  unit_price: z.coerce.number().positive().max(100_000_000),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(20),
});

export type ListCardsQueryInput = z.infer<typeof listCardsQuerySchema>;
export type PreCheckInput = z.infer<typeof preCheckSchema>;
export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
