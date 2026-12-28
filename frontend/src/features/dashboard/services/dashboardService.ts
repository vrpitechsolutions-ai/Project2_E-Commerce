import { axiosInstance } from "../../../services/api/axiosInstance";
import { API } from "../../../services/api/apiEndpoints";
import type { TransactionFilter } from "../types/transaction.types";

export interface UserProfile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: string;
}

export interface ApiActivityItem {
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

export interface ApiSpendingItem {
  label: string;
  percent: number;
  amount: number;
  color: string;
}

export interface DashboardSummaryResponse {
  total_balance: string;
  currency: string;
  active_cards: number;
  cart_items: number;
  membership: {
    tier_code: string;
    tier_name: string;
    cashback_multiplier: number;
    kyc_status: string;
  };
  spending_analytics: ApiSpendingItem[];
  recent_activity: ApiActivityItem[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export const dashboardService = {
  getMe: () => axiosInstance.get<UserProfile>(API.auth.me).then((r) => r.data),
  getSummary: (category: TransactionFilter = "All", limit = 10, offset = 0) =>
    axiosInstance
      .get<DashboardSummaryResponse>(API.dashboard.summary, {
        params: { category, limit, offset },
      })
      .then((r) => r.data),
};
