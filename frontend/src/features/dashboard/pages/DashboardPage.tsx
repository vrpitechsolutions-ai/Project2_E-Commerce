import BalanceOverview from "../components/BalanceOverview";
import DashboardHeader from "../components/DashboardHeader";
import EliteClub from "../components/EliteClub";
import InviteFriends from "../components/InviteFriends";
import QuickActions from "../components/QuickActions";
import RecentTransactions from "../components/RecentTransactions";
import SpendingAnalytics from "../components/SpendingAnalytics";

export default function DashboardPage() {
  return (
    <>
      <DashboardHeader />
      <div className="mt-6 space-y-6">
        <BalanceOverview />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <QuickActions />
            <RecentTransactions />
          </div>
          <div className="min-w-0 space-y-6">
            <SpendingAnalytics />
            <EliteClub />
            <InviteFriends />
          </div>
        </div>
      </div>
    </>
  );
}
