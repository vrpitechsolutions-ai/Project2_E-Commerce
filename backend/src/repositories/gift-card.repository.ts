import { prisma as basePrisma } from "../config/database.config";
import { AppError } from "../middlewares/error.middleware";

import type {
  CreateGiftCardPurchaseInput,
  GiftCardProductFilters,
} from "../types/gift-card.types";

const prisma = basePrisma as any;

class GiftCardRepository {
  // Get active brands
  getBrands() {
    return prisma.giftCardBrand.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
  }

  // Get active categories
  async getCategories() {
    const products = await prisma.giftCardProduct.findMany({
      where: {
        isActive: true,
        category: { isActive: true },
      },
      select: { category: true },
    });

    const categories = new Map<number, any>();

    for (const { category } of products) {
      if (category) {
        categories.set(category.id, category);
      }
    }

    return [...categories.values()].sort((a, b) => {
      const difference = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      return difference || a.name.localeCompare(b.name);
    });
  }

  // Get products
  async getProducts(filters: GiftCardProductFilters) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 12;

    const where = {
      isActive: true,
      ...(filters.brandId ? { brandId: filters.brandId } : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(filters.search
        ? {
            name: {
              contains: filters.search,
              mode: "insensitive" as const,
            },
          }
        : {}),
    };

    const [items, total] = await prisma.$transaction([
      prisma.giftCardProduct.findMany({
        where,
        include: {
          brand: true,
          category: true,
          denominations: {
            where: { isActive: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),

      prisma.giftCardProduct.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  // Get single product
  getProduct(id: number) {
    return prisma.giftCardProduct.findFirst({
      where: {
        id,
        isActive: true,
      },
      include: {
        brand: true,
        category: true,
        denominations: {
          where: { isActive: true },
        },
      },
    });
  }

  // Get product denominations
  getDenominations(productId: number) {
    return prisma.giftCardDenomination.findMany({
      where: {
        productId,
        isActive: true,
        product: { isActive: true },
      },
      orderBy: { amountPaise: "asc" },
    });
  }

  // Create purchase
  createPurchase(
    userId: string,
    input: CreateGiftCardPurchaseInput & { amountPaise: bigint }
  ) {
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
      include: {
        product: true,
        denomination: true,
      },
    });
  }

  // Get user purchases
  getUserPurchases(userId: string) {
    return prisma.giftCardPurchase.findMany({
      where: { userId },
      include: {
        product: { include: { brand: true } },
        voucher: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // Get user vouchers
  getUserVouchers(userId: string) {
    return prisma.giftCardVoucher.findMany({
      where: {
        purchase: { userId },
      },
      include: {
        purchase: {
          include: {
            product: {
              include: { brand: true },
            },
          },
        },
        redemptions: true,
      },
      orderBy: { issuedAt: "desc" },
    });
  }

  // Find voucher belonging to user
  getVoucher(userId: string, code: string) {
    return prisma.giftCardVoucher.findFirst({
      where: {
        voucherCode: code.trim(),
        purchase: { userId },
      },
      include: {
        purchase: true,
        redemptions: true,
      },
    });
  }

  // Redeem gift card voucher
  async redeemVoucher(
    userId: string,
    code: string,
    amount: bigint,
    reference?: string
  ) {
    return prisma.$transaction(async (tx: any) => {
      const where = {
        voucherCode: code.trim(),
        purchase: { userId },
      };
      let voucher = await tx.giftCardVoucher.findFirst({
        where,
        include: {
          redemptions: true,
        },
      });

      // Voucher not found
      if (!voucher) {
        throw new AppError("Voucher not found", 404);
      }

      await tx.$queryRaw`
        SELECT "id"
        FROM "gift_card_vouchers"
        WHERE "id" = ${voucher.id}
        FOR UPDATE
      `;

      voucher = await tx.giftCardVoucher.findFirst({
        where,
        include: {
          redemptions: true,
        },
      });
      if (!voucher) {
        throw new AppError("Voucher not found", 404);
      }

      if (reference) {
        const previousRedemption = voucher.redemptions.find(
          (item: any) =>
            item.reference === reference && item.status === "completed",
        );
        if (previousRedemption) {
          if (BigInt(previousRedemption.redeemedAmountPaise) !== amount) {
            throw new AppError(
              "This reference was already used for a different redemption amount",
              409,
            );
          }
          return previousRedemption;
        }
      }

      // Already redeemed
      if (voucher.status === "redeemed") {
        throw new AppError(
          "This voucher has already been redeemed",
          400
        );
      }

      // Expired voucher
      if (
        voucher.status === "expired" ||
        (voucher.expiresAt &&
          new Date(voucher.expiresAt).getTime() <= Date.now())
      ) {
        throw new AppError("This voucher has expired", 400);
      }

      // Calculate previous successful redemptions
      const redeemedAmount = voucher.redemptions
        .filter((item: any) => item.status === "completed")
        .reduce(
          (sum: bigint, item: any) =>
            sum + BigInt(item.redeemedAmountPaise),
          0n
        );

      // Calculate remaining balance
      const remainingAmount =
        BigInt(voucher.amountPaise) - redeemedAmount;

      // Validate amount
      if (amount <= 0n) {
        throw new AppError(
          "Redemption amount must be greater than zero",
          400
        );
      }

      if (amount > remainingAmount) {
        throw new AppError(
          "Redemption amount exceeds the remaining voucher balance",
          400
        );
      }

      // Create redemption record
      const redemption = await tx.giftCardRedemption.create({
        data: {
          voucherId: voucher.voucherId,
          redeemedAmountPaise: amount,
          reference,
        },
      });

      // Check full or partial redemption
      const fullyRedeemed = amount === remainingAmount;

      // Update voucher status
      await tx.giftCardVoucher.update({
        where: {
          id: voucher.id,
        },
        data: {
          status: fullyRedeemed
            ? "redeemed"
            : "partially_redeemed",

          redeemedAt: fullyRedeemed
            ? new Date()
            : null,
        },
      });

      return redemption;
    });
  }

  // Get portfolio summary
  async getPortfolioSummary(userId: string) {
    const vouchers = await this.getUserVouchers(userId);

    const totalValue = vouchers.reduce(
      (sum: bigint, voucher: any) =>
        sum + BigInt(voucher.amountPaise),
      0n
    );

    const activeVouchers = vouchers.filter(
      (voucher: any) =>
        voucher.status === "active" ||
        voucher.status === "partially_redeemed"
    ).length;

    const redeemedVouchers = vouchers.filter(
      (voucher: any) =>
        voucher.status === "redeemed"
    ).length;

    return {
      totalVouchers: vouchers.length,
      activeVouchers,
      redeemedVouchers,
      totalValuePaise: totalValue.toString(),
    };
  }
}

export default new GiftCardRepository();
