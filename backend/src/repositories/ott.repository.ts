import type { PrismaClient } from "@prisma/client";

export class OttRepository {
  constructor(private readonly db: PrismaClient) {}

  async getOttCategory() {
    return this.db.productCategory.findUnique({ where: { code: "ott" } });
  }

  async getActiveOttProducts(categoryId: number) {
    return this.db.product.findMany({
      where: { categoryId, isActive: true },
      orderBy: [{ isTrending: "desc" }, { id: "asc" }],
    });
  }

  async findActiveProductById(productId: number) {
    return this.db.product.findFirst({
      where: { id: productId, isActive: true },
      include: { category: true },
    });
  }

  async findActiveProductsByIds(productIds: number[]) {
    if (productIds.length === 0) return [];
    return this.db.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });
  }

  async findFeaturedCoupon() {
    return this.db.coupon.findFirst({
      where: {
        isActive: true,
        appliesTo: { in: ["all", "subscription"] },
      },
      orderBy: { id: "asc" },
    });
  }

  async findCouponByCode(code: string) {
    return this.db.coupon.findFirst({
      where: {
        code: { equals: code.trim(), mode: "insensitive" },
      },
    });
  }

  async getUserSubscriptions(userIntId: number) {
    return this.db.subscription.findMany({
      where: { userId: userIntId },
      include: {
        product: true,
        order: {
          select: {
            id: true,
            orderRef: true,
            totalPaise: true,
            status: true,
            createdAt: true,
          },
        },
      },
      orderBy: [{ status: "asc" }, { startsOn: "desc" }, { id: "desc" }],
    });
  }

  async getActiveSeatSummary(userIntId: number) {
    const agg = await this.db.subscription.aggregate({
      where: { userId: userIntId, status: "active" },
      _sum: { seats: true },
      _count: { id: true },
    });
    return {
      assignedSeats: agg._sum.seats ?? 0,
      activeCount: agg._count.id,
    };
  }

  async findSubscriptionById(id: number, userIntId: number) {
    return this.db.subscription.findFirst({
      where: { id, userId: userIntId },
    });
  }

  async updateSubscriptionAutoRenew(id: number, autoRenew: boolean) {
    return this.db.subscription.update({
      where: { id },
      data: { autoRenew },
      include: { product: true },
    });
  }

  async getUserIssuedCards(userUuid: string) {
    return this.db.issuedCard.findMany({
      where: { userId: userUuid, status: "active" },
      select: {
        cardId: true,
        maskedPan: true,
        cardType: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async getCartItemCount(userUuid: string): Promise<number> {
    const agg = await this.db.cartEntry.aggregate({
      where: { userId: userUuid },
      _sum: { quantity: true },
    });
    return agg._sum.quantity ?? 0;
  }

  async hasBankAccount(userUuid: string): Promise<boolean> {
    const count = await this.db.bankAccount.count({ where: { userId: userUuid } });
    return count > 0;
  }

  async writeBespokeAuditLog(params: {
    userId: string;
    userRole: string;
    reference: string;
    ipAddress?: string;
    notes?: string;
    estimatedSeats?: number;
  }) {
    return this.db.auditLog.create({
      data: {
        userId: params.userId,
        userRole: params.userRole,
        action: "ott.bespoke_suite_requested",
        entityType: "ott_suite_request",
        entityId: params.reference,
        ipAddress: params.ipAddress,
        detailsJson: JSON.stringify({
          notes: params.notes ?? null,
          estimatedSeats: params.estimatedSeats ?? null,
        }),
      },
    });
  }
}
