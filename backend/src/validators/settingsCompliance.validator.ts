import { z } from "zod";

export const idParamSchema = z.coerce.number().int().positive();

export const createMandateSchema = z.object({
  payee_name: z.string().trim().min(2).max(160),
  mandate_type: z
    .enum(["bbps_sweep", "rtgs_sweep", "international", "escrow_ledger"])
    .default("bbps_sweep"),
  limit_inr: z.coerce.number().positive().max(100_000_000),
  frequency: z.enum(["per_bill", "monthly", "quarterly", "yearly"]).default("monthly"),
  next_debit_date: z.string().trim().optional(),
  est_amount_inr: z.coerce.number().nonnegative().max(100_000_000).optional(),
});

export const updateMandateSchema = z
  .object({
    status: z.enum(["active", "paused", "cancelled"]).optional(),
    limit_inr: z.coerce.number().positive().max(100_000_000).optional(),
  })
  .refine((v) => v.status !== undefined || v.limit_inr !== undefined, {
    message: "Provide at least status or limit_inr to update.",
  });

export const listAlertsQuerySchema = z.object({
  category: z.enum(["transaction", "offer", "security", "concierge", "system"]).optional(),
  priority: z.enum(["low", "normal", "high", "critical"]).optional(),
  search: z.string().trim().max(120).optional(),
  unread_only: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const alertIdsSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(50),
});

export const updatePreferencesSchema = z.object({
  focus_mode: z.boolean(),
});

export const toggleChannelSchema = z.object({
  is_enabled: z.boolean(),
});

export type CreateMandateInput = z.infer<typeof createMandateSchema>;
export type UpdateMandateInput = z.infer<typeof updateMandateSchema>;
export type ListAlertsQueryInput = z.infer<typeof listAlertsQuerySchema>;
export type AlertIdsInput = z.infer<typeof alertIdsSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
export type ToggleChannelInput = z.infer<typeof toggleChannelSchema>;
