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
