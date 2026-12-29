export enum GiftCardPurchaseStatus {
  PENDING = "pending",
  PAID = "paid",
  CANCELLED = "cancelled",
}
 
export enum GiftCardVoucherStatus {
  ACTIVE = "active",
  PARTIALLY_REDEEMED = "partially_redeemed",
  REDEEMED = "redeemed",
  EXPIRED = "expired",
}
 
export enum GiftCardDeliveryMethod {
  EMAIL = "email",
  SMS = "sms",
}
 
export enum GiftCardGiftingIntent {
  BIRTHDAY = "birthday",
  ANNIVERSARY = "anniversary",
  WEDDING = "wedding",
  FESTIVAL = "festival",
  CORPORATE = "corporate",
  OTHER = "other",
}
export interface GiftCardProductFilters {
  search?: string;
  brandId?: number;
  categoryId?: number;
  page?: number;
  limit?: number;
}
 
export interface CreateGiftCardPurchaseInput {
  productId: number;
  denominationId: number;
  recipientName: string;
  recipientEmail?: string;
  recipientPhone?: string;
  giftingIntent?: string;
  personalizedMessage?: string;
  deliveryMethod?: "email" | "sms";
  scheduledDeliveryAt?: string;
  paymentSource?: string;
}
 
export interface RedeemGiftCardInput {
  voucherCode: string;
  amount: number;
  reference?: string;
}
 
export interface PortfolioSummary {
  totalVouchers: number;
  activeVouchers: number;
  redeemedVouchers: number;
  totalValuePaise: string;
}

import { z } from "zod";
 
export const purchaseSchema = z.object({
  productId: z.number().int().positive(),
  denominationId: z.number().int().positive(),
  recipientName: z.string().min(2).max(100),
  recipientEmail: z.string().email().optional(),
  recipientPhone: z.string().min(8).max(20).optional(),
  giftingIntent: z.string().max(50).optional(),
  personalizedMessage: z.string().max(500).optional(),
  deliveryMethod: z.enum(["email", "sms"]).default("email"),
  scheduledDeliveryAt: z.string().datetime().optional(),
  paymentSource: z.string().max(50).optional(),
});
 
export const redemptionSchema = z.object({
  voucherCode: z.string().min(4).max(50),
  amount: z.number().positive(),
  reference: z.string().max(100).optional(),
});
 
export const productQuerySchema = z.object({
  search: z.string().optional(),
  brandId: z.coerce.number().int().positive().optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
});