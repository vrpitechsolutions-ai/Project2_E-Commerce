import { PrismaClient } from "@prisma/client";
import { AppError } from "../middlewares/error.middleware";
import {
  CYCLE_META,
  computeCouponDiscountPaise,
  isCouponValidNow,
  paiseToInrFormatted,
  paiseToInrNumber,
  parseFeaturesMeta,
  resolvePricePaiseForCycle,
  type BillingCycle,
} from "../utils/ott.utils";

export class OrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createOrder(data: {
    userId: number;
    orderRef: string;
    items: Array<{ productId: number; quantity: number }>;
  }) {
    return this.prisma.$transaction(async (tx) => {
      let subtotal = 0n;
      const validatedItems: Array<{
        productId: number;
        quantity: number;
        unitPrice: bigint;
      }> = [];

      // Read current prices from the database. Never trust prices from the client.
      for (const item of data.items) {
        const products = await tx.$queryRaw<
          Array<{ id: number; price_paise: bigint; is_active: boolean }>
        >`
          SELECT id, price_paise, is_active
          FROM products
          WHERE id = ${item.productId}
          FOR SHARE
        `;

        const product = products[0];

        if (!product || !product.is_active) {
          throw new Error(`Product ${item.productId} is unavailable`);
        }

        const unitPrice = BigInt(product.price_paise);
        subtotal += unitPrice * BigInt(item.quantity);

        validatedItems.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
        });
      }

      const orders = await tx.$queryRaw<
        Array<{ id: number; order_ref: string; total_paise: bigint; status: string }>
      >`
        INSERT INTO orders (
          order_ref,
          user_id,
          subtotal_paise,
          addons_paise,
          discount_paise,
          gst_paise,
          cashback_paise,
          total_paise,
          status
        )
        VALUES (
          ${data.orderRef},
          ${data.userId},
          ${subtotal},
          0,
          0,
          0,
          0,
          ${subtotal},
          'pending'
        )
        RETURNING id, order_ref, total_paise, status
      `;

      const order = orders[0];

      for (const item of validatedItems) {
        await tx.$executeRaw`
          INSERT INTO order_items (
            order_id,
            product_id,
            quantity,
            unit_paise
          )
          VALUES (
            ${order.id},
            ${item.productId},
            ${item.quantity},
            ${item.unitPrice}
          )
        `;
      }

      return {
        ...order,
        items: validatedItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPricePaise: item.unitPrice.toString(),
        })),
      };
    });
  }

  async createOttCheckoutOrder(data: {
    userIntId: number;
    userUuid: string;
    orderRef: string;
    contractRef: string;
    productId: number;
    billingCycle: BillingCycle;
    addonIds: number[];
    couponCode?: string | null;
    clearCart: boolean;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findFirst({
        where: { id: data.productId, isActive: true },
      });

      if (!product) {
        throw new AppError("Selected plan or bundle is unavailable.", 404);
      }

      const planMeta = parseFeaturesMeta(product.featuresJson);
      if (planMeta.item_type === "addon") {
        throw new AppError("Add-ons cannot be purchased as a primary subscription.", 400);
      }

      const uniqueAddonIds = Array.from(new Set(data.addonIds));
      const addonProducts =
        uniqueAddonIds.length > 0
          ? await tx.product.findMany({
              where: { id: { in: uniqueAddonIds }, isActive: true },
            })
          : [];

      if (addonProducts.length !== uniqueAddonIds.length) {
        throw new AppError("One or more selected add-ons are unavailable.", 400);
      }

      let addonsPaise = 0n;
      const addonsSnapshot = addonProducts.map((addon) => {
        const meta = parseFeaturesMeta(addon.featuresJson);
        if (meta.item_type !== "addon") {
          throw new AppError(`Product ${addon.sku} is not a valid add-on.`, 400);
        }
        addonsPaise += addon.pricePaise;
        return {
          id: addon.id,
          sku: addon.sku,
          name: addon.name,
          price_paise: addon.pricePaise.toString(),
          complimentary: Boolean(meta.complimentary || addon.pricePaise === 0n),
        };
      });

      const cycleMeta = CYCLE_META[data.billingCycle];
      const subtotalPaise = resolvePricePaiseForCycle(
        product.pricePaise,
        planMeta,
        data.billingCycle
      );

      let discountPaise = 0n;
      let couponId: number | null = null;
      let appliedCouponCode: string | null = null;

      if (data.couponCode && data.couponCode.trim()) {
        const coupon = await tx.coupon.findFirst({
          where: { code: { equals: data.couponCode.trim(), mode: "insensitive" } },
        });
        if (!coupon) {
          throw new AppError("Coupon code not found.", 404);
        }
        const check = isCouponValidNow(coupon);
        if (!check.ok) {
          throw new AppError(check.reason ?? "Coupon is not valid.", 400);
        }
        discountPaise = computeCouponDiscountPaise(
          subtotalPaise,
          coupon.discountType,
          coupon.value
        );
        couponId = coupon.id;
        appliedCouponCode = coupon.code;

        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      const gstPaise = 0n;
      const totalRaw = subtotalPaise + addonsPaise + gstPaise - discountPaise;
      const totalPaise = totalRaw < 0n ? 0n : totalRaw;
      const cashbackPaise =
        product.cashbackPercent > 0
          ? BigInt(Math.round((Number(subtotalPaise) * product.cashbackPercent) / 100))
          : 0n;
      const seats = planMeta.seats ?? 1;

      const order = await tx.order.create({
        data: {
          orderRef: data.orderRef,
          userId: data.userIntId,
          subtotalPaise,
          addonsPaise,
          discountPaise,
          gstPaise,
          cashbackPaise,
          totalPaise,
          couponId,
          status: "active",
        },
      });

      await tx.orderItem.create({
        data: {
          orderId: order.id,
          productId: product.id,
          quantity: 1,
          unitPaise: subtotalPaise,
          seats,
          addonsJson: addonsSnapshot,
          contractRef: data.contractRef,
        },
      });

      const startsOn = new Date();
      const endsOn = new Date(startsOn.getTime() + cycleMeta.days * 24 * 60 * 60 * 1000);

      const subscription = await tx.subscription.create({
        data: {
          userId: data.userIntId,
          productId: product.id,
          orderId: order.id,
          billingPeriod: data.billingCycle,
          seats,
          startsOn,
          endsOn,
          autoRenew: true,
          status: "active",
        },
      });

      // Record on activity ledger so the dashboard reflects the purchase
      const totalInr = paiseToInrNumber(totalPaise);
      await tx.activityLedger.create({
        data: {
          userId: data.userUuid,
          title: product.name,
          subtitle: `${cycleMeta.adj} Subscription • ${data.orderRef}`,
          amount: totalInr,
          amountDisplay: `-${paiseToInrFormatted(totalPaise)}`,
          isCredit: false,
          accountLabel: "Custody Ledger Auto-Debit",
          category: "Merchant",
          status: "Completed",
          tone: "gold",
        },
      });

      if (data.clearCart) {
        await tx.cartEntry.deleteMany({
          where: {
            userId: data.userUuid,
            OR: [
              { productSku: product.sku },
              { productSku: { startsWith: `${product.sku}:` } },
            ],
          },
        });
      }

      const seatAgg = await tx.subscription.aggregate({
        where: { userId: data.userIntId, status: "active" },
        _sum: { seats: true },
      });

      return {
        order: {
          id: order.id,
          order_ref: order.orderRef,
          contract_ref: data.contractRef,
          status: order.status,
          billing_cycle: data.billingCycle,
          coupon_code: appliedCouponCode,
          subtotal_paise: subtotalPaise.toString(),
          addons_paise: addonsPaise.toString(),
          discount_paise: discountPaise.toString(),
          gst_paise: gstPaise.toString(),
          cashback_paise: cashbackPaise.toString(),
          total_paise: totalPaise.toString(),
          total_inr: Math.round(totalInr),
          total_formatted: paiseToInrFormatted(totalPaise),
          created_at: order.createdAt.toISOString(),
        },
        subscription: {
          id: subscription.id,
          product_id: product.id,
          sku: product.sku,
          name: product.name,
          billing_period: subscription.billingPeriod,
          seats: subscription.seats,
          starts_on: subscription.startsOn.toISOString().slice(0, 10),
          ends_on: subscription.endsOn
            ? subscription.endsOn.toISOString().slice(0, 10)
            : null,
          auto_renew: subscription.autoRenew,
          status: subscription.status,
        },
        addons: addonsSnapshot,
        assigned_seats_total: seatAgg._sum.seats ?? seats,
        sovereign_points_earned: planMeta.sovereign_points ?? 0,
        message: `Order confirmed for ${product.name} (${cycleMeta.adj}) — ${paiseToInrFormatted(totalPaise)} settled via Custody Ledger.`,
      };
    });
  }

  async getOrdersByUser(userId: number) {
    return this.prisma.$queryRaw`
      SELECT *
      FROM orders
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;
  }

  async getOrderById(orderId: number, userId: number) {
    const orders = await this.prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT *
      FROM orders
      WHERE id = ${orderId}
        AND user_id = ${userId}
    `;

    if (!orders.length) return null;

    const items = await this.prisma.$queryRaw`
      SELECT
        oi.id,
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.unit_paise,
        oi.seats,
        oi.addons_json,
        oi.contract_ref,
        p.name AS product_name,
        p.sku
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ${orderId}
    `;

    return { ...orders[0], items };
  }
}
