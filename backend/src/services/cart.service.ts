import { AppError } from "../middlewares/error.middleware";
import { CartRepository } from "../repositories/cart.repository";
import {
  CYCLE_META,
  computeCouponDiscountPaise,
  isCouponValidNow,
  paiseToInrNumber,
  parseFeaturesMeta,
  resolvePricePaiseForCycle,
} from "../utils/ott.utils";
import type { AddCartItemInput, CartQuoteInput } from "../validators/cart.validator";

export class CartService {
  constructor(private readonly repo: CartRepository) {}

  async getCart(userUuid: string) {
    const entries = await this.repo.listByUser(userUuid);
    const items = entries.map((entry) => {
      const unitPriceInr = Number(entry.unitPrice);
      const lineTotalInr = Number((unitPriceInr * entry.quantity).toFixed(2));
      return {
        id: entry.id,
        product_sku: entry.productSku,
        product_name: entry.productName,
        unit_price: unitPriceInr.toFixed(2),
        unit_price_paise: Math.round(unitPriceInr * 100).toString(),
        quantity: entry.quantity,
        line_total: lineTotalInr.toFixed(2),
        line_total_paise: Math.round(lineTotalInr * 100).toString(),
        created_at: entry.createdAt.toISOString(),
      };
    });

    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalInr = items.reduce((sum, item) => sum + Number(item.line_total), 0);

    return {
      items,
      item_count: itemCount,
      currency: "INR",
      subtotal: subtotalInr.toFixed(2),
      subtotal_paise: Math.round(subtotalInr * 100).toString(),
    };
  }

  async addItem(userUuid: string, input: AddCartItemInput) {
    const product = input.productId
      ? await this.repo.findActiveProductById(input.productId)
      : await this.repo.findActiveProductBySku(input.sku!);

    if (!product) {
      throw new AppError("Product not found or unavailable.", 404);
    }

    const meta = parseFeaturesMeta(product.featuresJson);
    const isSubscribable = meta.item_type === "plan" || meta.item_type === "bundle";
    const unitPaise = isSubscribable
      ? resolvePricePaiseForCycle(product.pricePaise, meta, input.billingCycle)
      : product.pricePaise;
    const unitInr = paiseToInrNumber(unitPaise);

    // Encode billing cycle in SKU for subscribable items so monthly/yearly stay distinct
    const cartSku = isSubscribable
      ? `${product.sku}:${input.billingCycle.toUpperCase()}`
      : product.sku;
    const cartName = isSubscribable
      ? `${product.name} (${CYCLE_META[input.billingCycle].label})`
      : product.name;

    const existing = await this.repo.findBySkuForUser(userUuid, cartSku);
    if (existing) {
      await this.repo.updateItemQuantity(
        existing.id,
        Math.min(100, existing.quantity + input.quantity),
        unitInr
      );
    } else {
      await this.repo.createItem({
        userId: userUuid,
        productSku: cartSku,
        productName: cartName,
        unitPriceInr: unitInr,
        quantity: input.quantity,
      });
    }

    return this.getCart(userUuid);
  }

  async updateItemQuantity(userUuid: string, itemId: number, quantity: number) {
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new AppError("Invalid cart item ID.", 400);
    }
    const existing = await this.repo.findByIdForUser(itemId, userUuid);
    if (!existing) {
      throw new AppError("Cart item not found.", 404);
    }
    await this.repo.updateItemQuantity(itemId, quantity);
    return this.getCart(userUuid);
  }

  async removeItem(userUuid: string, itemId: number) {
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new AppError("Invalid cart item ID.", 400);
    }
    const existing = await this.repo.findByIdForUser(itemId, userUuid);
    if (!existing) {
      throw new AppError("Cart item not found.", 404);
    }
    await this.repo.deleteItem(itemId);
    return this.getCart(userUuid);
  }

  async clearCart(userUuid: string) {
    await this.repo.clearUserCart(userUuid);
    return this.getCart(userUuid);
  }

  async calculateQuote(input: CartQuoteInput, userIntId: number) {
    const product = await this.repo.findActiveProductById(input.productId);
    if (!product) {
      throw new AppError("Selected plan or bundle was not found.", 404);
    }

    const planMeta = parseFeaturesMeta(product.featuresJson);
    if (planMeta.item_type === "addon") {
      throw new AppError("Add-ons cannot be quoted as the primary subscription.", 400);
    }

    const uniqueAddonIds = Array.from(new Set(input.addonIds));
    const addonProducts = await this.repo.findActiveProductsByIds(uniqueAddonIds);
    if (addonProducts.length !== uniqueAddonIds.length) {
      throw new AppError("One or more selected add-ons are unavailable.", 400);
    }

    let addonsPaise = 0n;
    const addonsSummary = addonProducts.map((addon) => {
      const addonMeta = parseFeaturesMeta(addon.featuresJson);
      if (addonMeta.item_type !== "addon") {
        throw new AppError(`Product ${addon.sku} is not a valid add-on.`, 400);
      }
      addonsPaise += addon.pricePaise;
      return {
        id: addon.id,
        sku: addon.sku,
        name: addon.name,
        subtitle: addonMeta.subtitle ?? addon.description ?? "",
        price_paise: addon.pricePaise.toString(),
        price_inr: Math.round(paiseToInrNumber(addon.pricePaise)),
        complimentary: Boolean(addonMeta.complimentary || addon.pricePaise === 0n),
      };
    });

    const cycleMeta = CYCLE_META[input.billingCycle];
    const baseSubtotalPaise = resolvePricePaiseForCycle(
      product.pricePaise,
      planMeta,
      input.billingCycle
    );

    let discountPaise = 0n;
    let appliedCoupon: {
      id: number;
      code: string;
      description: string | null;
      discount_type: string;
      value: string;
    } | null = null;

    if (input.couponCode && input.couponCode.trim()) {
      const coupon = await this.repo.findCouponByCode(input.couponCode);
      if (!coupon) {
        throw new AppError("Coupon code not found.", 404);
      }
      const check = isCouponValidNow(coupon);
      if (!check.ok) {
        throw new AppError(check.reason ?? "Coupon is not valid.", 400);
      }
      discountPaise = computeCouponDiscountPaise(
        baseSubtotalPaise,
        coupon.discountType,
        coupon.value
      );
      appliedCoupon = {
        id: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discount_type: coupon.discountType,
        value: coupon.value.toString(),
      };
    }

    const gstPaise = 0n; // Zero-fee corporate ledger settlement
    const grandTotalRaw = baseSubtotalPaise + addonsPaise + gstPaise - discountPaise;
    const grandTotalPaise = grandTotalRaw < 0n ? 0n : grandTotalRaw;
    const cashbackPaise =
      product.cashbackPercent > 0
        ? BigInt(Math.round((Number(baseSubtotalPaise) * product.cashbackPercent) / 100))
        : 0n;

    return {
      voucher_ref: `#SUB-${String(userIntId + 8820).padStart(4, "0")}-OTT`,
      billing_cycle: cycleMeta.key,
      cycle_label: cycleMeta.adj,
      duration_days: cycleMeta.days,
      currency: "INR",
      selected_plan: {
        id: product.id,
        sku: product.sku,
        code: planMeta.code ?? product.name.slice(0, 2).toUpperCase(),
        name: product.name,
        subtitle: planMeta.subtitle ?? product.description ?? "",
        item_type: planMeta.item_type ?? "plan",
        seats: planMeta.seats ?? 1,
        seats_label: planMeta.seats_label ?? `${planMeta.seats ?? 1} Seats`,
        sovereign_points: planMeta.sovereign_points ?? 0,
      },
      addons: addonsSummary,
      applied_coupon: appliedCoupon,
      breakdown: {
        base_subtotal_paise: baseSubtotalPaise.toString(),
        base_subtotal_inr: Math.round(paiseToInrNumber(baseSubtotalPaise)),
        addons_paise: addonsPaise.toString(),
        addons_inr: Math.round(paiseToInrNumber(addonsPaise)),
        discount_paise: discountPaise.toString(),
        discount_inr: Math.round(paiseToInrNumber(discountPaise)),
        gst_paise: gstPaise.toString(),
        gst_inr: 0,
        cashback_paise: cashbackPaise.toString(),
        cashback_inr: Math.round(paiseToInrNumber(cashbackPaise)),
        grand_total_paise: grandTotalPaise.toString(),
        grand_total_inr: Math.round(paiseToInrNumber(grandTotalPaise)),
      },
    };
  }
}
