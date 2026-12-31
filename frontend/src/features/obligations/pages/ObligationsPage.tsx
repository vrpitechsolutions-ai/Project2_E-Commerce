import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  ArrowLeftRight,
  Calendar,
  ChevronDown,
  Download,
  History,
  Home,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Wallet,
} from "lucide-react";
import type { DashboardOutletContext } from "../../../components/layouts/DashboardLayout";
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
import CheckBalancesView from "../components/CheckBalancesView";
import HistoryView from "../components/HistoryView";
import PaymentsTransfersView from "../components/PaymentsTransfersView";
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
  const outletContext = useOutletContext<DashboardOutletContext | undefined>();

  useEffect(() => {
    if (!outletContext?.setNavbarOverride) return;
    if (activeTab === "Check Balances") {
      outletContext.setNavbarOverride({
        brandBadge: "LUXE TREASURY",
        hideGemLogo: true,
        searchPlaceholder: "Search institutional accounts, rails",
        useSearchIcon: true,
        useLedgerPill: true,
        showSupportIcon: true,
        userName: "Lord Sterling",
        userRole: "Sovereign Trustee",
        avatarUrl:
          "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&h=120&fit=crop&crop=faces",
      });
      outletContext.setFooterOverride?.({
        leftText: "256-BIT ENCRYPTION • SECURE PAYMENTS • 24/7 CONCIERGE SUPPORT",
        rightText: "RBI LICENSED CUSTODIAN PARTNER • AURA RESERVE DISCLOSURES",
        bgClassName: "bg-white",
      });
    } else if (activeTab === "History") {
      outletContext.setNavbarOverride({
        brandBadge: "VAULT",
        hideGemLogo: true,
        searchPlaceholder: "Search historical...",
        useSearchIcon: true,
        useLedgerPill: true,
        ledgerBgClass: "border-[#e6c875] bg-[#fdf4dc]",
        ledgerDotClass: "bg-[#d7b65d]",
        ledgerLabel: "LEDGER:",
        showSupportIcon: true,
        supportOnlineDot: true,
        notificationCount: 2,
        userName: "Vikramaditya S.",
        userRole: "Managing Trustee",
        avatarUrl:
          "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&h=120&fit=crop&crop=faces",
      });
      outletContext.setFooterOverride?.(null);
    } else if (activeTab === "Payments & Transfers") {
      outletContext.setNavbarOverride({
        brandBadge: "VAULT",
        hideGemLogo: true,
        searchPlaceholder: "Search counterparties, IBAN, VPA, br...",
        useSearchIcon: true,
        useLedgerPill: true,
        ledgerBgClass: "border-[#e6c875] bg-[#fffdf5]",
        ledgerDotClass: "bg-[#d7b65d]",
        ledgerLabel: "LEDGER ESCROW",
        showSupportIcon: true,
        userName: "Vikramaditya S.",
        userRole: "Managing Patron",
        avatarUrl:
          "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&h=120&fit=crop&crop=faces",
      });
      outletContext.setFooterOverride?.(null);
    } else {
      outletContext.setNavbarOverride(null);
      outletContext.setFooterOverride?.(null);
    }
    return () => {
      outletContext.setNavbarOverride(null);
      outletContext.setFooterOverride?.(null);
    };
  }, [activeTab, outletContext]);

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
          {activeTab === "Check Balances" ? (
            <p className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
              <Home size={12} className="shrink-0 text-slate-400" />
              <span>Home</span>
              <span className="text-slate-400">/</span>
              <span>Marketplace &amp; Concierge</span>
              <span className="text-slate-400">/</span>
              <span className="font-semibold text-slate-800">
                Financial Services &amp; Sovereign Bill Settlement
              </span>
            </p>
          ) : activeTab === "Payments & Transfers" ? (
            <p className="text-[11px] text-slate-500">
              Home &gt; Marketplace &amp; Concierge &gt; Financial Services &amp; Sovereign Bill Settlement &gt;{" "}
              <span className="font-semibold text-slate-800">
                Payments &amp; Transfers
              </span>
            </p>
          ) : (
            <p className="text-[11px] text-slate-500">
              Home &gt; Marketplace &amp; Concierge &gt;{" "}
              <span className="font-semibold text-slate-800">
                Financial Services &amp; Sovereign Bill Settlement
              </span>
            </p>
          )}

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            {activeTab === "Check Balances"
              ? "Sovereign Treasury & Account Balances"
              : activeTab === "History"
                ? "Transaction Ledger & Historical Settlements"
                : activeTab === "Payments & Transfers"
                  ? "Institutional Payments & Sovereign Capital Transfers"
                  : "Institutional Utility & Financial Obligations"}
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            {activeTab === "Check Balances"
              ? "Real-time multi-institution liquidity monitoring, instant balance decryption, and unified net-worth telemetry."
              : activeTab === "History"
                ? "Institutional audit-ready clearance records, automated BBPS reconciliation, and cryptographic UTR receipts."
                : activeTab === "Payments & Transfers"
                  ? "Instant RTGS, IMPS, UPI 2.0, and sovereign escrow settlement with zero-counterparty slippage and cryptographic AA clearance."
                  : "Automated treasury clearing, real-time Bharat BillPay (BBPS) clearing, and high-limit family office utility settlement."}
          </p>
        </div>

        {activeTab === "Check Balances" ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => showNotice("Refreshing all linked institutional balances...")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
            >
              <RefreshCw size={13} />
              Refresh All Balances
            </button>
            <button
              type="button"
              onClick={() => showNotice("Exporting verified Liquidity Audit PDF...")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#d7b65d] px-4 py-2 text-xs font-bold text-[#102343] shadow-sm transition hover:bg-[#c9a74c]"
            >
              <Download size={13} />
              Export Liquidity Audit
            </button>
          </div>
        ) : activeTab === "History" ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => showNotice("Date range: Last 30 Days (Oct 1 - Oct 31, 2025)")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Calendar size={13} />
              Last 30 Days: Oct 1 - Oct 31, 2025
              <ChevronDown size={13} />
            </button>
            <button
              type="button"
              onClick={() => showNotice("Exporting Transaction Ledger (PDF / CSV)...")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-slate-50"
            >
              <Download size={13} />
              Export Ledger (PDF / CSV)
            </button>
          </div>
        ) : activeTab === "Payments & Transfers" ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
              • NPCI / RTGS Rail: Operational
            </span>
            <button
              type="button"
              onClick={() => showNotice("Add Beneficiary form opened.")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-slate-50"
            >
              <UserPlus size={14} />
              Add Beneficiary
            </button>
          </div>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-700">
            <ShieldCheck size={14} />
            BBPS Direct Gateway Connected
          </span>
        )}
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
              {tab === "History" && (
                <span className="rounded-full bg-[#fbf1d4] px-2 py-0.5 text-[10px] font-bold text-[#8d6b20]">
                  28 Active
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      {activeTab === "Check Balances" ? (
        <div className="mt-5">
          <CheckBalancesView onAction={showNotice} />
        </div>
      ) : activeTab === "History" ? (
        <div className="mt-5">
          <HistoryView onAction={showNotice} />
        </div>
      ) : activeTab === "Payments & Transfers" ? (
        <div className="mt-5">
          <PaymentsTransfersView onAction={showNotice} />
        </div>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
