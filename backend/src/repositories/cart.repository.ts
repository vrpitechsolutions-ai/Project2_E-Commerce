import type { PrismaClient } from "@prisma/client";

export class CartRepository {
  constructor(private readonly db: PrismaClient) {}

  async listByUser(userUuid: string) {
    return this.db.cartEntry.findMany({
      where: { userId: userUuid },
      orderBy: { createdAt: "desc" },
    });
  }

  async findByIdForUser(id: number, userUuid: string) {
    return this.db.cartEntry.findFirst({
      where: { id, userId: userUuid },
    });
  }

  async findBySkuForUser(userUuid: string, productSku: string) {
    return this.db.cartEntry.findFirst({
      where: { userId: userUuid, productSku },
    });
  }

  async createItem(data: {
    userId: string;
    productSku: string;
    productName: string;
    unitPriceInr: number;
    quantity: number;
  }) {
    return this.db.cartEntry.create({
      data: {
        userId: data.userId,
        productSku: data.productSku,
        productName: data.productName,
        unitPrice: data.unitPriceInr,
        quantity: data.quantity,
      },
    });
  }

  async updateItemQuantity(id: number, quantity: number, unitPriceInr?: number) {
    return this.db.cartEntry.update({
      where: { id },
      data: {
        quantity,
        ...(unitPriceInr !== undefined ? { unitPrice: unitPriceInr } : {}),
      },
    });
  }

  async deleteItem(id: number) {
    return this.db.cartEntry.delete({ where: { id } });
  }

  async clearUserCart(userUuid: string) {
    return this.db.cartEntry.deleteMany({ where: { userId: userUuid } });
  }

  async findActiveProductById(productId: number) {
    return this.db.product.findFirst({
      where: { id: productId, isActive: true },
    });
  }

  async findActiveProductBySku(sku: string) {
    return this.db.product.findFirst({
      where: { sku, isActive: true },
    });
  }

  async findActiveProductsByIds(ids: number[]) {
    if (ids.length === 0) return [];
    return this.db.product.findMany({
      where: { id: { in: ids }, isActive: true },
    });
  }

  async findCouponByCode(code: string) {
    return this.db.coupon.findFirst({
      where: { code: { equals: code.trim(), mode: "insensitive" } },
    });
  }
}
