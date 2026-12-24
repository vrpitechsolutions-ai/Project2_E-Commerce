import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import BalanceOverview from "../components/BalanceOverview";
import DashboardHeader from "../components/DashboardHeader";
import EliteClub from "../components/EliteClub";
import InviteFriends from "../components/InviteFriends";
import QuickActions from "../components/QuickActions";
import RecentTransactions from "../components/RecentTransactions";
import SpendingAnalytics from "../components/SpendingAnalytics";
import { dashboardService } from "../services/dashboardService";
import type { TransactionFilter } from "../types/transaction.types";

export default function DashboardPage() {
  const [activeFilter, setActiveFilter] = useState<TransactionFilter>("All");

  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: dashboardService.getMe,
  });

  const dashboardQuery = useQuery({
    queryKey: ["dashboard", activeFilter],
    queryFn: () => dashboardService.getSummary(activeFilter, 10, 0),
  });

  const summary = dashboardQuery.data;

  return (
    <>
      <DashboardHeader userName={meQuery.data?.full_name} />
      <div className="mt-6 space-y-6">
        <BalanceOverview
          totalBalance={summary?.total_balance}
          tierName={summary?.membership.tier_name}
          activeCards={summary?.active_cards}
          cartItems={summary?.cart_items}
        />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <QuickActions />
            <RecentTransactions
              items={summary?.recent_activity ?? []}
              total={summary?.pagination.total ?? 0}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
            />
          </div>
          <div className="min-w-0 space-y-6">
            <SpendingAnalytics />
import { dashboardService } from "../services/dashboardService";
import type { TransactionFilter } from "../types/transaction.types";

export default function DashboardPage() {
  const [activeFilter, setActiveFilter] = useState<TransactionFilter>("All");

  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: dashboardService.getMe,
  });

  const dashboardQuery = useQuery({
    queryKey: ["dashboard", activeFilter],
    queryFn: () => dashboardService.getSummary(activeFilter, 10, 0),
  });

  const summary = dashboardQuery.data;

  return (
    <>
      <DashboardHeader userName={meQuery.data?.full_name} />
      <div className="mt-6 space-y-6">
        <BalanceOverview
          totalBalance={summary?.total_balance}
          tierName={summary?.membership.tier_name}
          activeCards={summary?.active_cards}
          cartItems={summary?.cart_items}
        />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <QuickActions />
            <RecentTransactions
              items={summary?.recent_activity ?? []}
              total={summary?.pagination.total ?? 0}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
            />
          </div>
          <div className="min-w-0 space-y-6">
            <SpendingAnalytics items={summary?.spending_analytics ?? []} />
            <EliteClub />
            <InviteFriends />
          </div>
        </div>
      </div>
    </>
  );
}
