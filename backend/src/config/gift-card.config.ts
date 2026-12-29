export const giftCardConfig = {
  currency: "INR",
  currencySymbol: "₹",
  defaultPage: 1,
  defaultLimit: 12,
  maxLimit: 50,
  defaultDeliveryMethod: "email",
  purchaseStatus: {
    PENDING: "pending",
    PAID: "paid",
    CANCELLED: "cancelled",
  },
  voucherStatus: {
    ACTIVE: "active",
    PARTIALLY_REDEEMED: "partially_redeemed",
    REDEEMED: "redeemed",
    EXPIRED: "expired",
  },
};