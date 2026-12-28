export type BillingCycle = "monthly" | "quarterly" | "yearly";

export type SuiteCategory = "all" | "intelligence" | "media";

export interface CycleMeta {
  key: BillingCycle;
  label: string;
  unit: string;
  adj: string;
  days: number;
}

export const CYCLE_META: Record<BillingCycle, CycleMeta> = {
  monthly: { key: "monthly", label: "Monthly", unit: "/mo", adj: "Monthly", days: 30 },
  quarterly: { key: "quarterly", label: "Quarterly", unit: "/qtr", adj: "Quarterly", days: 90 },
  yearly: { key: "yearly", label: "Yearly", unit: "/yr", adj: "Yearly", days: 365 },
};

export const OTT_FILTER_TABS = [
  { id: "all", label: "All Institutional Access" },
  { id: "intelligence", label: "Financial Intelligence (BBG & FT)" },
  { id: "media", label: "Media & Entertainment" },
] as const;

export interface ProductFeaturesMeta {
  item_type?: "plan" | "bundle" | "addon";
  slug?: string;
  code?: string;
  subtitle?: string;
  suite_category?: "intelligence" | "media";
  featured?: boolean;
  seats?: number;
  seats_label?: string;
  features?: string[];
  prices_paise?: Partial<Record<BillingCycle, number>>;
  original_prices_paise?: Partial<Record<BillingCycle, number>>;
  save_badge?: string;
  billing_note?: string;
  cta_label?: string;
  included_skus?: string[];
  sovereign_points?: number;
  default_selected?: boolean;
  complimentary?: boolean;
  sort_order?: number;
}

export function parseFeaturesMeta(raw: unknown): ProductFeaturesMeta {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  return raw as ProductFeaturesMeta;
}

export function resolvePricePaiseForCycle(
  fallbackPricePaise: bigint,
  meta: ProductFeaturesMeta,
  cycle: BillingCycle
): bigint {
  const fromMeta = meta.prices_paise?.[cycle];
  if (typeof fromMeta === "number" && Number.isFinite(fromMeta) && fromMeta >= 0) {
    return BigInt(Math.round(fromMeta));
  }
  return fallbackPricePaise;
}

export function paiseToInrNumber(paise: bigint | number): number {
  return Math.round(Number(paise)) / 100;
}

export function paiseToInrFormatted(paise: bigint | number): string {
  const inr = Math.round(Number(paise) / 100);
  return `₹${inr.toLocaleString("en-IN")}`;
}

export function computeCouponDiscountPaise(
  basePaise: bigint,
  discountType: string,
  value: bigint
): bigint {
  if (basePaise <= 0n || value <= 0n) return 0n;
  if (discountType === "percent") {
    const pct = value > 100n ? 100n : value;
    // Match frontend Math.round(base * pct / 100) using half-up integer rounding in paise
    return (basePaise * pct + 50n) / 100n;
  }
  return value > basePaise ? basePaise : value;
}

export function isCouponValidNow(coupon: {
  isActive: boolean;
  appliesTo: string;
  validFrom: Date | null;
  validTo: Date | null;
  usageLimit: number | null;
  usedCount: number;
}): { ok: boolean; reason?: string } {
  if (!coupon.isActive) {
    return { ok: false, reason: "Coupon is inactive." };
  }
  if (coupon.appliesTo !== "all" && coupon.appliesTo !== "subscription") {
    return { ok: false, reason: "Coupon does not apply to OTT subscriptions." };
  }
  const now = new Date();
  if (coupon.validFrom && now < coupon.validFrom) {
    return { ok: false, reason: "Coupon is not yet active." };
  }
  if (coupon.validTo && now > coupon.validTo) {
    return { ok: false, reason: "Coupon has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { ok: false, reason: "Coupon usage limit has been reached." };
  }
  return { ok: true };
}
