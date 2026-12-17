import { useState } from "react";
import { Download, Plus } from "lucide-react";
import DashboardLayout from "../../../components/layouts/DashboardLayout";
import BalanceCard from "../components/BalanceCard";
import QuickServices from "../components/QuickServices";
import RecentTransactions from "../components/RecentTransactions";
import { InviteCard, PointsCard } from "../components/SidePanels";
import SpendingAnalytics from "../components/SpendingAnalytics";

export default function DashboardPage() {
  const [message, setMessage] = useState("");

  return (
    <DashboardLayout>
      <nav aria-label="Breadcrumb" className="text-sm font-medium text-slate-600">Home › Dashboard › <span className="text-ink">Overview</span></nav>
      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-slate-600">Welcome back, Vikramaditya. Here is your financial overview and concierge updates.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setMessage("Statement download is coming soon.")} className="flex items-center gap-2 rounded-full border-2 border-ink px-5 py-3 font-semibold">
            <Download className="h-4 w-4" /> Download Statement
          </button>
          <button onClick={() => setMessage("New transfer is coming soon.")} className="flex items-center gap-2 rounded-full bg-gold-400 px-5 py-3 font-semibold shadow">
            <Plus className="h-4 w-4" /> New Transfer
          </button>
        </div>
      </div>
      {message && <p role="status" className="mt-3 text-sm text-gold-700">{message}</p>}

      <div className="mt-6 space-y-6">
        <BalanceCard />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <QuickServices />
            <RecentTransactions />
          </div>
          <div className="space-y-6">
            <SpendingAnalytics />
            <PointsCard />
            <InviteCard />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
