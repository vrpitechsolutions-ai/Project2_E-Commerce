import { z } from "zod";

export const billingCycleSchema = z.enum(["monthly", "quarterly", "yearly"]);
export const suiteCategorySchema = z.enum(["all", "intelligence", "media"]);

export const ottCatalogQuerySchema = z.object({
  cycle: billingCycleSchema.default("yearly"),
  category: suiteCategorySchema.default("all"),
});

export const validateCouponSchema = z.object({
  code: z.string().trim().min(1).max(64),
  productId: z.coerce.number().int().positive(),
  billingCycle: billingCycleSchema.default("yearly"),
});

export const toggleAutoRenewSchema = z.object({
  auto_renew: z.boolean(),
});

export const bespokeRequestSchema = z.object({
  notes: z.string().trim().max(1000).optional(),
  estimatedSeats: z.coerce.number().int().min(1).max(10000).optional(),
});

export type OttCatalogQuery = z.infer<typeof ottCatalogQuerySchema>;
export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;
export type ToggleAutoRenewInput = z.infer<typeof toggleAutoRenewSchema>;
export type BespokeRequestInput = z.infer<typeof bespokeRequestSchema>;
