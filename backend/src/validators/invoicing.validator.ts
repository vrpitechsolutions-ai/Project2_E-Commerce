
import { z } from "zod";

export const checkoutPreviewSchema = z.object({
  planId: z.string().trim().min(1, "Plan ID is required"),
  subscriberLineId: z.string().trim().min(1, "Subscriber line ID is required"),
  paymentSourceId: z.string().trim().min(1, "Payment source is required"),
  couponCode: z.string().trim().min(1).optional(),
});

// Telecom recharge request
export const rechargeSchema = checkoutPreviewSchema.extend({
  rechargeId: z.number().int().positive("Valid recharge ID is required"),
});

export const createSubscriberLineSchema = z.object({
  label: z.string().trim().min(1, "Line label is required").max(100),
  identifier: z.string().trim().min(1, "Mobile number or DTH ID is required").max(50),
  lineType: z.enum(["mobile", "dth"]),
  operatorId: z.number().int().positive(),
  isSelf: z.boolean().optional().default(false),
});

// Razorpay order creation
export const createPaymentOrderSchema = z.object({
  planId: z.string().trim().min(1, "Plan ID is required"),
  subscriberLineId: z.string().trim().min(1, "Subscriber line ID is required"),
});

// Razorpay payment verification
export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(1, "Order ID is required"),
  razorpay_payment_id: z.string().trim().min(1, "Payment ID is required"),
  razorpay_signature: z.string().trim().min(1, "Payment signature is required"),
});

export type CheckoutPreviewInput = z.infer<typeof checkoutPreviewSchema>;
export type RechargeInput = z.infer<typeof rechargeSchema>;
export type CreateSubscriberLineInput = z.infer<typeof createSubscriberLineSchema>;
export type CreatePaymentOrderInput = z.infer<typeof createPaymentOrderSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
