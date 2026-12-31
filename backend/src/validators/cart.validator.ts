import { z } from "zod";
import { billingCycleSchema } from "./ott.validator";

export const addCartItemSchema = z
  .object({
    productId: z.coerce.number().int().positive().optional(),
    sku: z.string().trim().min(1).max(100).optional(),
    billingCycle: billingCycleSchema.default("yearly"),
    quantity: z.coerce.number().int().min(1).max(100).default(1),
  })
  .refine((v) => v.productId !== undefined || v.sku !== undefined, {
    message: "Either productId or sku is required.",
  });

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(100),
});

export const cartQuoteSchema = z.object({
  productId: z.coerce.number().int().positive(),
  billingCycle: billingCycleSchema.default("yearly"),
  addonIds: z.array(z.coerce.number().int().positive()).max(20).default([]),
  couponCode: z.string().trim().min(1).max(64).optional().nullable(),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type CartQuoteInput = z.infer<typeof cartQuoteSchema>;
