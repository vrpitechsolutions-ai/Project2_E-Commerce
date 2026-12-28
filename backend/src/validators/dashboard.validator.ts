import { z } from "zod";

export const dashboardQuerySchema = z.object({
  category: z.enum(["All", "Transfers", "Merchant", "Investments"]).default("All"),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  offset: z.coerce.number().int().min(0).default(0),
});

export type DashboardQueryInput = z.infer<typeof dashboardQuerySchema>;

export interface ActivityItem {
  id: string;
  title: string;
  subtitle: string | null;
  amount: string;
  is_credit: boolean;
  account: string;
  category: string;
  status: string;
  tone: string;
  created_at: string;
}

export interface SpendingItem {
  label: string;
  percent: number;
  amount: number;
  color: string;
}

export interface MembershipSummary {
  tier_code: string;
  tier_name: string;
  cashback_multiplier: number;
  kyc_status: string;
}

export interface DashboardOut {
  total_balance: string;
  currency: string;
  active_cards: number;
  cart_items: number;
  membership: MembershipSummary;
  spending_analytics: SpendingItem[];
  recent_activity: ActivityItem[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}
