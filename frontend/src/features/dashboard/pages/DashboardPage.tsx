import DashboardLayout from "../../../components/layouts/DashboardLayout";
import BalanceOverview from "../components/BalanceOverview";
import DashboardHeader from "../components/DashboardHeader";
import EliteClubCard from "../components/EliteClubCard";
import InviteFriends from "../components/InviteFriends";
import QuickServices from "../components/QuickServices";
import RecentTransactions from "../components/RecentTransactions";
import SpendingAnalytics from "../components/SpendingAnalytics";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <DashboardHeader />
      <div className="mt-6 space-y-6">
        <BalanceOverview />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <QuickServices />
            <RecentTransactions />
          </div>
          <div className="space-y-6">
            <SpendingAnalytics />
            <EliteClubCard />
            <InviteFriends />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
