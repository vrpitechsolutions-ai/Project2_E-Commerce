import { prisma as basePrisma } from "../config/database.config";
import { AppError } from "../middlewares/error.middleware";

// The gift-card models must exist on the generated PrismaClient. Keep this
// repository usable even when the generated client is stale or in progress.
const prisma = basePrisma as any;

import type {
  CreateGiftCardPurchaseInput,
  GiftCardProductFilters,
} from "../types/gift-card.types";
import { generateVoucherCode } from "../utils/gift-card.utils";
 
class GiftCardRepository {
  getBrands() {
    return prisma.giftCardBrand.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
  }
 
  async getCategories() {
    const products = await prisma.giftCardProduct.findMany({
      where: {
        isActive: true,
        category: { isActive: true },
      },
      select: { category: true },
    });

    const categories = new Map<number, (typeof products)[number]["category"]>();

    for (const { category } of products) {
      if (category) {
        categories.set(category.id, category);
      }
    }

    return [...categories.values()].sort((a, b) => {
      const orderDifference = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      return orderDifference || a.name.localeCompare(b.name);
    });
  }
 
  async getProducts(filters: GiftCardProductFilters) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 12;
 
    const where = {
      isActive: true,
      ...(filters.brandId ? { brandId: filters.brandId } : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(filters.search
        ? { name: { contains: filters.search, mode: "insensitive" as const } }
        : {}),
    };
 
    const [items, total] = await prisma.$transaction([
      prisma.giftCardProduct.findMany({
        where,
        include: {
          brand: true,
          category: true,
          denominations: { where: { isActive: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.giftCardProduct.count({ where }),
    ]);
 
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }
 
  getProduct(id: number) {
    return prisma.giftCardProduct.findFirst({
      where: { id, isActive: true },
      include: {
        brand: true,
        category: true,
        denominations: { where: { isActive: true } },
      },
    });
  }
 
  getDenominations(productId: number) {
    return prisma.giftCardDenomination.findMany({
      where: { productId, isActive: true, product: { isActive: true } },
      orderBy: { amountPaise: "asc" },
    });
  }
 
  createPurchase(userId: string, input: CreateGiftCardPurchaseInput & { amountPaise: bigint }) {
    return prisma.giftCardPurchase.create({
      data: {
        userId,
        productId: input.productId,
        denominationId: input.denominationId,
        amountPaise: input.amountPaise,
        recipientName: input.recipientName,
        recipientEmail: input.recipientEmail,
        recipientPhone: input.recipientPhone,
        giftingIntent: input.giftingIntent,
        personalizedMessage: input.personalizedMessage,
        deliveryMethod: input.deliveryMethod ?? "email",
        scheduledDeliveryAt: input.scheduledDeliveryAt
          ? new Date(input.scheduledDeliveryAt)
          : null,
        paymentSource: input.paymentSource,
        status: "pending",
      },
      include: { product: true, denomination: true },
    });
  }
 
  getUserPurchases(userId: string) {
    return prisma.giftCardPurchase.findMany({
      where: { userId },
      include: { product: { include: { brand: true } }, voucher: true },
      orderBy: { createdAt: "desc" },
    });
  }
 
  getUserVouchers(userId: string) {
    return prisma.giftCardVoucher.findMany({
      where: { purchase: { userId } },
      include: {
        purchase: { include: { product: { include: { brand: true } } } },
        redemptions: true,
      },
      orderBy: { issuedAt: "desc" },
    });
  }
 
  getVoucher(userId: string, code: string) {
    return prisma.giftCardVoucher.findFirst({
      where: { voucherCode: code, purchase: { userId } },
      include: { purchase: true, redemptions: true },
    });
  }
 
  async redeemVoucher(userId: string, code: string, amount: bigint, reference?: string) {
    return prisma.$transaction(async (tx: { giftCardVoucher: { findFirst: (arg0: { where: { voucherCode: string; purchase: { userId: string; }; }; include: { redemptions: boolean; }; }) => any; update: (arg0: { where: { id: any; }; data: { status: string; redeemedAt: Date | null; }; }) => any; }; giftCardRedemption: { create: (arg0: { data: { voucherId: any; redeemedAmountPaise: bigint; reference: string | undefined; }; }) => any; }; }) => {
      const voucher = await tx.giftCardVoucher.findFirst({
        where: { voucherCode: code, purchase: { userId } },
        include: { redemptions: true },
      });
 
      if (!voucher || voucher.status === "redeemed" || voucher.status === "expired") {
        throw new AppError("Voucher is unavailable", 404);
      }
 
      const redeemed = voucher.redemptions
        .filter((item: { status: string; }) => item.status === "completed")
        .reduce(
          (sum: bigint, item: { redeemedAmountPaise: bigint | number | string }) =>
            sum + BigInt(item.redeemedAmountPaise),
          0n,
        );
 
      const remaining = BigInt(voucher.amountPaise) - redeemed;
 
      if (amount > remaining || amount <= 0n) {
        throw new AppError("Invalid redemption amount", 400);
      }
 
      const record = await tx.giftCardRedemption.create({
        data: {
          voucherId: voucher.voucherId,
          redeemedAmountPaise: amount,
          reference,
        },
      });
 
      const fullyRedeemed = amount === remaining;
 
      await tx.giftCardVoucher.update({
        where: { id: voucher.id },
        data: {
          status: fullyRedeemed ? "redeemed" : "partially_redeemed",
          redeemedAt: fullyRedeemed ? new Date() : null,
        },
      });
 
      return record;
    });
  }
 
  async getPortfolioSummary(userId: string) {
    const vouchers = await this.getUserVouchers(userId);
 
    const totalValue = vouchers.reduce(
      (sum: any, voucher: { amountPaise: any; }) => sum + voucher.amountPaise,
      0n,
    );
 
    return {
      totalVouchers: vouchers.length,
      activeVouchers: vouchers.filter(
        (voucher: { status: string; }) => voucher.status === "active" ||
          voucher.status === "partially_redeemed",
      ).length,
      redeemedVouchers: vouchers.filter(
        (voucher: { status: string; }) => voucher.status === "redeemed",
      ).length,
      totalValuePaise: totalValue.toString(),
    };
  }
}
 
export default new GiftCardRepository();
 

