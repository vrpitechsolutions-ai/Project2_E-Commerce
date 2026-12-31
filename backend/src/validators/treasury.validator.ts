import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("ID must be a positive integer"),
});

export const amountSchema = z.object({
  amount: z
    .number()
    .positive("Amount must be greater than zero")
    .max(1000000, "Amount exceeds the allowed limit"),
  description: z.string().trim().max(255).optional(),
  fundingSourceId: z.number().int().positive().optional(),
  reference: z.string().trim().max(120).optional(),
  idempotencyKey: z.string().trim().min(1).max(128).optional(),
});

export const transactionFilterTypeSchema = z.enum([
  "ALL",
  "ADDED",
  "SPENT",
  "CASHBACK",
]);

export const transactionsQuerySchema = z.object({
  type: transactionFilterTypeSchema.default("ALL"),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const statementExportQuerySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  type: transactionFilterTypeSchema.default("ALL"),
});

export const autoReloadSchema = z.object({
  isEnabled: z.boolean(),
  threshold: z.number().nonnegative("Threshold cannot be negative"),
  reloadAmount: z.number().positive("Reload amount must be greater than zero"),
  fundingSourceId: z.number().int().positive().nullable().optional(),
});

export const autoSweepSchema = z.object({
  isEnabled: z.boolean(),
  triggerAmount: z.number().nonnegative("Trigger amount cannot be negative"),
  sweepAmount: z.number().positive("Sweep amount must be greater than zero"),
  destinationType: z.enum(["BANK", "SAVINGS"]),
  destinationId: z.string().trim().max(120).optional(),
});

export const updateAutoSweepSchema = z
  .object({
    isEnabled: z.boolean().optional(),
    triggerAmount: z.number().nonnegative("Trigger amount cannot be negative").optional(),
    sweepAmount: z.number().positive("Sweep amount must be greater than zero").optional(),
    destinationType: z.enum(["BANK", "SAVINGS"]).optional(),
    destinationId: z.string().trim().max(120).nullable().optional(),
  })
  .refine(
    (data) =>
      data.isEnabled !== undefined ||
      data.triggerAmount !== undefined ||
      data.sweepAmount !== undefined ||
      data.destinationType !== undefined ||
      data.destinationId !== undefined,
    { message: "At least one field must be provided to update" },
  );

export const createFundingSourceSchema = z
  .object({
    sourceType: z.enum(["BANK", "UPI"]),
    bankAccountId: z.number().int().positive().optional(),
    upiId: z.string().trim().min(3).max(100).optional(),
    displayName: z.string().trim().min(1).max(120).optional(),
    isPrimary: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.sourceType === "UPI" && !data.upiId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["upiId"],
        message: "upiId is required when sourceType is UPI",
      });
    }
    if (data.sourceType === "BANK" && !data.bankAccountId && !data.displayName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["displayName"],
        message: "Provide bankAccountId or displayName when sourceType is BANK",
      });
    }
  });
