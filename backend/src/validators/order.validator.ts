import { z } from "zod";
import { billingCycleSchema } from "./ott.validator";

export const ottCheckoutSchema = z.object({
  productId: z.coerce.number().int().positive(),
  billingCycle: billingCycleSchema.default("yearly"),
  addonIds: z.array(z.coerce.number().int().positive()).max(20).default([]),
  couponCode: z.string().trim().min(1).max(64).optional().nullable(),
  clearCart: z.boolean().default(false),
});

export type OttCheckoutInput = z.infer<typeof ottCheckoutSchema>;
