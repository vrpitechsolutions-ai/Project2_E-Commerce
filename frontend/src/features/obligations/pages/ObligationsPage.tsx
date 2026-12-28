import { useState } from "react";
import {
  ArrowLeftRight,
  History,
  ReceiptText,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  OBLIGATION_TABS,
  UPCOMING_SOVEREIGN_DUES,
} from "../data/obligationsData";
import type { CategoryId, ObligationTab } from "../types/obligation.types";
import CategoryGrid from "../components/CategoryGrid";
import ClearanceDesk from "../components/ClearanceDesk";
import BillLedgerCard from "../components/BillLedgerCard";
import UpcomingDuesPanel from "../components/UpcomingDuesPanel";
import AutopaySweepPanel from "../components/AutopaySweepPanel";
import InvoicingPage from "../../invoicing/pages/InvoicingPage";

const TAB_ICONS: Record<ObligationTab, React.ElementType> = {
  "Bills & Recharges": ReceiptText,
  "Check Balances": Wallet,
  History: History,
  "Payments & Transfers": ArrowLeftRight,
};

export default function ObligationsPage() {
  const [activeTab, setActiveTab] = useState<ObligationTab>("Bills & Recharges");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryId>("electricity");
  const [selectedDueId, setSelectedDueId] = useState<string>(
    UPCOMING_SOVEREIGN_DUES[0].id
  );
  const [notice, setNotice] = useState<string | null>(null);

  function showNotice(text: string) {
    setNotice(text);
    window.setTimeout(() => {
      setNotice((current) => (current === text ? null : current));
    }, 3500);
  }

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <p className="text-[11px] text-slate-500">
            Home &gt; Marketplace &amp; Concierge &gt;{" "}
            <span className="font-semibold text-slate-800">
              Financial Services &amp; Sovereign Bill Settlement
            </span>
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Institutional Utility &amp; Financial Obligations
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Automated treasury clearing, real-time Bharat BillPay (BBPS)
            clearing, and high-limit family office utility settlement.
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-700">
          <ShieldCheck size={14} />
          BBPS Direct Gateway Connected
        </span>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="mt-5 flex flex-wrap items-center gap-5 border-b border-slate-200">
        {OBLIGATION_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab];
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`inline-flex items-center gap-2 border-b-2 pb-3 text-xs font-semibold transition ${
                isActive
                  ? "border-[#0e1e38] text-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon size={14} />
              {tab}
            </button>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.85fr)_340px]">
        <div className="min-w-0 space-y-5">
          <CategoryGrid
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          <ClearanceDesk
            onFetchBill={(operator, caNumber) =>
              showNotice(
                `Fetched verified BBPS bill for CA #${caNumber} (${operator}).`
              )
            }
          />

          <BillLedgerCard
            onPayNow={() =>
              showNotice(
                "Payment of ₹ 42,650.00 queued via Aureus Sovereign Escrow Ledger."
              )
            }
          />
        </div>

        <aside className="space-y-4">
          <UpcomingDuesPanel
            selectedDueId={selectedDueId}
            onSelectDue={(id) => {
              setSelectedDueId(id);
              const due = UPCOMING_SOVEREIGN_DUES.find((d) => d.id === id);
              if (due) setSelectedCategory(due.categoryId);
            }}
          />

          <AutopaySweepPanel />
        </aside>
      </div>

      <div className="mt-10 border-t border-slate-200 pt-8">
        <InvoicingPage />
      </div>
    </div>
  );
}
