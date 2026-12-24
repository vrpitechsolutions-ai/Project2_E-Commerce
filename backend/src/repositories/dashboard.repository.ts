import type { PrismaClient } from "@prisma/client";

export class DashboardRepository {
  constructor(private readonly db: PrismaClient) {}

  async getTotalBalance(userId: string): Promise<{ sum: number; currency: string }> {
    const agg = await this.db.bankAccount.aggregate({
      where: { userId },
      _sum: { balance: true },
    });
    const first = await this.db.bankAccount.findFirst({
      where: { userId },
      select: { currency: true },
    });
    return {
      sum: Number(agg._sum.balance ?? 0),
      currency: first?.currency ?? "INR",
    };
  }

  async countActiveCards(userId: string): Promise<number> {
    return this.db.issuedCard.count({
      where: { userId, status: "active" },
    });
  }

  async sumCartItems(userId: string): Promise<number> {
    const agg = await this.db.cartEntry.aggregate({
      where: { userId },
      _sum: { quantity: true },
    });
    return agg._sum.quantity ?? 0;
  }

  async getMembershipInfo(userId: string) {
    return this.db.userAccount.findUnique({
      where: { userId },
      select: {
        kycStatus: true,
        membershipTier: {
          select: {
            code: true,
            name: true,
            cashbackMultiplier: true,
          },
        },
      },
    });
  }

  async getRecentActivity(userId: string, category: string, limit: number, offset: number) {
    const where = category === "All" ? { userId } : { userId, category };
    const [items, total] = await Promise.all([
      this.db.activityLedger.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      this.db.activityLedger.count({ where }),
    ]);
    return { items, total };
  }

  async getCategorySpending(userId: string) {
    return this.db.activityLedger.groupBy({
      by: ["category"],
      where: { userId },
      _sum: { amount: true },
    });
  }
}
