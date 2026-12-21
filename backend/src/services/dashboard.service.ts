import { DashboardRepository } from "../repositories/dashboard.repository";
import type { DashboardOut, DashboardQueryInput, SpendingItem } from "../validators/dashboard.validator";

const CATEGORY_COLORS: Record<string, string> = {
  Merchant: "#0f1f44",
  Transfers: "#cfa64d",
  Investments: "#10b981",
};

export class DashboardService {
  constructor(private readonly repo: DashboardRepository) {}

  async getSummary(userId: string, query: DashboardQueryInput): Promise<DashboardOut> {
    const [balance, activeCards, cartItems, membershipRow, activityPage, groupedSpending] = await Promise.all([
      this.repo.getTotalBalance(userId),
      this.repo.countActiveCards(userId),
      this.repo.sumCartItems(userId),
      this.repo.getMembershipInfo(userId),
      this.repo.getRecentActivity(userId, query.category, query.limit, query.offset),
      this.repo.getCategorySpending(userId),
    ]);

    const totalSpend = groupedSpending.reduce((acc, g) => acc + Number(g._sum.amount ?? 0), 0);
    const spending_analytics: SpendingItem[] = groupedSpending.map((g) => {
      const amount = Number(g._sum.amount ?? 0);
      return {
        label: g.category,
        amount,
        percent: totalSpend > 0 ? Math.round((amount / totalSpend) * 100) : 0,
        color: CATEGORY_COLORS[g.category] ?? "#1e3366",
      };
    });

    return {
      total_balance: balance.sum.toFixed(2),
      currency: balance.currency,
      active_cards: activeCards,
      cart_items: cartItems,
      membership: {
        tier_code: membershipRow?.membershipTier?.code ?? "standard",
        tier_name: membershipRow?.membershipTier?.name ?? "Standard",
        cashback_multiplier: membershipRow?.membershipTier?.cashbackMultiplier ?? 1.0,
        kyc_status: membershipRow?.kycStatus ?? "pending",
      },
      spending_analytics,
      recent_activity: activityPage.items.map((item) => ({
        id: item.txId,
        title: item.title,
        subtitle: item.subtitle,
        amount: item.amountDisplay,
        is_credit: item.isCredit,
        account: item.accountLabel,
        category: item.category,
        status: item.status,
        tone: item.tone,
        created_at: item.createdAt.toISOString(),
      })),
      pagination: {
        total: activityPage.total,
        limit: query.limit,
        offset: query.offset,
      },
    };
  }
}
