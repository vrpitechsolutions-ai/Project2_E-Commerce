import { randomUUID } from "crypto";
import type { UserAccount } from "@prisma/client";
import { AppError } from "../middlewares/error.middleware";
import { OttRepository } from "../repositories/ott.repository";
import {
  CYCLE_META,
  OTT_FILTER_TABS,
  computeCouponDiscountPaise,
  isCouponValidNow,
  paiseToInrNumber,
  parseFeaturesMeta,
  resolvePricePaiseForCycle,
  type BillingCycle,
} from "../utils/ott.utils";
import type {
  BespokeRequestInput,
  OttCatalogQuery,
  ValidateCouponInput,
} from "../validators/ott.validator";

export class OttService {
  constructor(private readonly repo: OttRepository) {}

  async getCatalog(query: OttCatalogQuery) {
    const category = await this.repo.getOttCategory();
    if (!category) {
      return {
        hero: {
          badge: "EXCLUSIVE PATRON PASSES",
          title: "Curated Intelligence & Entertainment Portfolios",
          subtitle:
            "Consolidated enterprise billing with direct multi-tenant provisioning. Zero foreign exchange markups on international publications.",
          promo: "Save up to 35% + 15,000 Sovereign Miles",
          highlights: [
            "4K HDR & Lossless Spatial Audio",
            "Direct Bloomberg B-PIPE & FT Feeds",
            "Zero-markup Corporate Settlement",
          ],
        },
        active_cycle: query.cycle,
        active_category: query.category,
        cycles: CYCLE_META,
        filter_tabs: OTT_FILTER_TABS,
        plans: [],
        bundles: [],
        addons: [],
        featured_coupon: null,
        voucher_ref_prefix: "#SUB-",
      };
    }

    const [products, featuredCoupon] = await Promise.all([
      this.repo.getActiveOttProducts(category.id),
      this.repo.findFeaturedCoupon(),
    ]);

    const plans = [];
    const bundles = [];
    const addons = [];

    for (const p of products) {
      const meta = parseFeaturesMeta(p.featuresJson);
      const itemType = meta.item_type ?? "plan";

      const monthlyPaise = resolvePricePaiseForCycle(p.pricePaise, meta, "monthly");
      const quarterlyPaise = resolvePricePaiseForCycle(p.pricePaise, meta, "quarterly");
      const yearlyPaise = resolvePricePaiseForCycle(p.pricePaise, meta, "yearly");

      const pricesPaise = {
        monthly: monthlyPaise.toString(),
        quarterly: quarterlyPaise.toString(),
        yearly: yearlyPaise.toString(),
      };
      const prices = {
        monthly: Math.round(paiseToInrNumber(monthlyPaise)),
        quarterly: Math.round(paiseToInrNumber(quarterlyPaise)),
        yearly: Math.round(paiseToInrNumber(yearlyPaise)),
      };

      if (itemType === "plan") {
        const suiteCategory = meta.suite_category ?? "media";
        if (query.category !== "all" && suiteCategory !== query.category) {
          continue;
        }
        plans.push({
          id: p.id,
          slug: meta.slug ?? p.sku.toLowerCase(),
          sku: p.sku,
          vendor: p.vendor,
          code: meta.code ?? p.name.slice(0, 2).toUpperCase(),
          name: p.name,
          subtitle: meta.subtitle ?? p.description ?? "",
          category: suiteCategory,
          featured: Boolean(meta.featured),
          badge: p.badge,
          seats: meta.seats ?? 1,
          seats_label: meta.seats_label ?? `${meta.seats ?? 1} Seats`,
          features: Array.isArray(meta.features) ? meta.features : [],
          cashback_percent: p.cashbackPercent,
          sovereign_points: meta.sovereign_points ?? 0,
          prices,
          prices_paise: pricesPaise,
          active_price: prices[query.cycle],
          active_price_paise: pricesPaise[query.cycle],
          sort_order: meta.sort_order ?? 999,
        });
      } else if (itemType === "bundle") {
        const origMonthly = BigInt(meta.original_prices_paise?.monthly ?? Number(monthlyPaise));
        const origQuarterly = BigInt(
          meta.original_prices_paise?.quarterly ?? Number(quarterlyPaise)
        );
        const origYearly = BigInt(meta.original_prices_paise?.yearly ?? Number(yearlyPaise));

        bundles.push({
          id: p.id,
          slug: meta.slug ?? p.sku.toLowerCase(),
          sku: p.sku,
          code: meta.code ?? "SB",
          name: p.name,
          subtitle: meta.subtitle ?? p.description ?? "",
          save_badge: meta.save_badge ?? p.badge ?? "",
          billing_note: meta.billing_note ?? "Single Tax Invoice",
          cta_label: meta.cta_label ?? `Upgrade to ${p.name}`,
          seats: meta.seats ?? 1,
          seats_label: meta.seats_label ?? "Syndicate Bundle",
          included_skus: meta.included_skus ?? [],
          cashback_percent: p.cashbackPercent,
          sovereign_points: meta.sovereign_points ?? 0,
          prices,
          prices_paise: pricesPaise,
          original_prices: {
            monthly: Math.round(paiseToInrNumber(origMonthly)),
            quarterly: Math.round(paiseToInrNumber(origQuarterly)),
            yearly: Math.round(paiseToInrNumber(origYearly)),
          },
          original_prices_paise: {
            monthly: origMonthly.toString(),
            quarterly: origQuarterly.toString(),
            yearly: origYearly.toString(),
          },
          active_price: prices[query.cycle],
          active_price_paise: pricesPaise[query.cycle],
          sort_order: meta.sort_order ?? 999,
        });
      } else if (itemType === "addon") {
        const complimentary = Boolean(meta.complimentary || p.pricePaise === 0n);
        addons.push({
          id: p.id,
          slug: meta.slug ?? p.sku.toLowerCase(),
          sku: p.sku,
          name: p.name,
          subtitle: meta.subtitle ?? p.description ?? "",
          price: Math.round(paiseToInrNumber(p.pricePaise)),
          price_paise: p.pricePaise.toString(),
          complimentary,
          default_selected: Boolean(meta.default_selected),
          sort_order: meta.sort_order ?? 999,
        });
      }
    }

    plans.sort((a, b) => a.sort_order - b.sort_order);
    bundles.sort((a, b) => a.sort_order - b.sort_order);
    addons.sort((a, b) => a.sort_order - b.sort_order);

    return {
      category: {
        id: category.id,
        code: category.code,
        name: category.name,
        tagline: category.tagline,
      },
      hero: {
        badge: "EXCLUSIVE PATRON PASSES",
        title: "Curated Intelligence & Entertainment Portfolios",
        subtitle:
          "Consolidated enterprise billing with direct multi-tenant provisioning. Zero foreign exchange markups on international publications.",
        promo: "Save up to 35% + 15,000 Sovereign Miles",
        highlights: [
          "4K HDR & Lossless Spatial Audio",
          "Direct Bloomberg B-PIPE & FT Feeds",
          "Zero-markup Corporate Settlement",
        ],
      },
      active_cycle: query.cycle,
      active_category: query.category,
      cycles: CYCLE_META,
      filter_tabs: OTT_FILTER_TABS,
      displaying_count: plans.length,
      plans,
      bundles,
      addons,
      featured_coupon: featuredCoupon
        ? {
            id: featuredCoupon.id,
            code: featuredCoupon.code,
            description: featuredCoupon.description,
            discount_type: featuredCoupon.discountType,
            value: featuredCoupon.value.toString(),
            applies_to: featuredCoupon.appliesTo,
          }
        : null,
      voucher_ref_prefix: "#SUB-",
    };
  }

  async getSummary(user: UserAccount, subscriptionUserId: number = user.id) {
    const [seatSummary, issuedCards, cartItemCount, hasBank] = await Promise.all([
      this.repo.getActiveSeatSummary(subscriptionUserId),
      this.repo.getUserIssuedCards(user.userId),
      this.repo.getCartItemCount(user.userId),
      this.repo.hasBankAccount(user.userId),
    ]);

    const tierNum = Math.max(1, user.kycTierLevel || 1);
    const debitEnabled = hasBank || user.status === "active";

    return {
      assigned_seats: seatSummary.assignedSeats,
      assigned_seats_label: `${seatSummary.assignedSeats} Active`,
      active_subscriptions_count: seatSummary.activeCount,
      vault_direct_debit: {
        enabled: debitEnabled,
        tier: tierNum,
        label: debitEnabled ? `Enabled (Tier ${tierNum})` : "Setup Required",
      },
      active_cards_count: issuedCards.length,
      issued_cards: issuedCards.map((c) => ({
        card_id: c.cardId,
        masked_pan: c.maskedPan,
        card_type: c.cardType,
        status: c.status,
      })),
      cart_items_count: cartItemCount,
      membership_tier: user.membershipTierCode ?? "standard",
      settlement_voucher_ref: `#SUB-${String(user.id + 8820).padStart(4, "0")}-OTT`,
    };
  }

  async getSubscriptions(userIntId: number) {
    const rows = await this.repo.getUserSubscriptions(userIntId);
    return rows.map((sub) => {
      const meta = parseFeaturesMeta(sub.product.featuresJson);
      return {
        id: sub.id,
        product_id: sub.productId,
        sku: sub.product.sku,
        name: sub.product.name,
        code: meta.code ?? sub.product.name.slice(0, 2).toUpperCase(),
        subtitle: meta.subtitle ?? sub.product.description ?? "",
        billing_period: sub.billingPeriod,
        seats: sub.seats,
        starts_on: sub.startsOn.toISOString().slice(0, 10),
        ends_on: sub.endsOn ? sub.endsOn.toISOString().slice(0, 10) : null,
        auto_renew: sub.autoRenew,
        status: sub.status,
        order_ref: sub.order?.orderRef ?? null,
        order_total_paise: sub.order ? sub.order.totalPaise.toString() : null,
      };
    });
  }

  async toggleAutoRenew(subscriptionId: number, userIntId: number, autoRenew: boolean) {
    if (!Number.isInteger(subscriptionId) || subscriptionId <= 0) {
      throw new AppError("Invalid subscription ID.", 400);
    }

    const existing = await this.repo.findSubscriptionById(subscriptionId, userIntId);
    if (!existing) {
      throw new AppError("Subscription not found.", 404);
    }

    const updated = await this.repo.updateSubscriptionAutoRenew(subscriptionId, autoRenew);
    return {
      id: updated.id,
      product_id: updated.productId,
      sku: updated.product.sku,
      name: updated.product.name,
      auto_renew: updated.autoRenew,
      status: updated.status,
    };
  }

  async validateCoupon(input: ValidateCouponInput) {
    const [coupon, product] = await Promise.all([
      this.repo.findCouponByCode(input.code),
      this.repo.findActiveProductById(input.productId),
    ]);

    if (!product) {
      throw new AppError("Selected product was not found or is inactive.", 404);
    }

    if (!coupon) {
      throw new AppError("Coupon code not found.", 404);
    }

    const check = isCouponValidNow(coupon);
    if (!check.ok) {
      throw new AppError(check.reason ?? "Coupon is not valid.", 400);
    }

    const meta = parseFeaturesMeta(product.featuresJson);
    if (meta.item_type === "addon") {
      throw new AppError("Coupons cannot be applied directly to add-on items.", 400);
    }

    const cycle: BillingCycle = input.billingCycle;
    const basePaise = resolvePricePaiseForCycle(product.pricePaise, meta, cycle);
    const discountPaise = computeCouponDiscountPaise(
      basePaise,
      coupon.discountType,
      coupon.value
    );

    return {
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discount_type: coupon.discountType,
        value: coupon.value.toString(),
      },
      base_subtotal_paise: basePaise.toString(),
      discount_paise: discountPaise.toString(),
      discount_inr: Math.round(paiseToInrNumber(discountPaise)),
    };
  }

  async requestBespokeSuite(
    user: UserAccount,
    input: BespokeRequestInput,
    ipAddress?: string
  ) {
    const reference = `BSQ-${randomUUID().slice(0, 8).toUpperCase()}`;
    await this.repo.writeBespokeAuditLog({
      userId: user.userId,
      userRole: user.role,
      reference,
      ipAddress,
      notes: input.notes,
      estimatedSeats: input.estimatedSeats,
    });

    return {
      reference,
      status: "submitted",
      message: "Bespoke Corporate Suite request sent to your relationship manager.",
    };
  }
}
