import { z } from "zod";

export const applyReferralSchema = z.object({
  referralCode: z
    .string()
    .trim()
    .regex(
      /^(?:AURAVIP[A-F0-9]{10}|AURA[A-F0-9]{16})$/i,
      "Invalid referral code format."
    )
    .transform((code) => code.toUpperCase()),
});

export const rejectReferralSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

export const referralHistoryQuerySchema = z.object({

  page: z.coerce
    .number()
    .int()
    .min(1)
    .max(100000)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),

  search: z.string().trim().max(100).optional(),

  status: z
    .enum(["PENDING", "APPROVED", "REJECTED"])
    .optional(),

  rewardStatus: z
    .enum(["PENDING", "CREDITED", "CANCELLED"])
    .optional(),
});

export type ReferralHistoryQuery = z.infer<
  typeof referralHistoryQuerySchema
>;