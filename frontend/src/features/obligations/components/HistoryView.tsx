import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  Download,
  Filter,
  Hourglass,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  X,
  Zap,
} from "lucide-react";
import { LEDGER_HISTORY_RECORDS } from "../data/obligationsData";
import type { LedgerTransactionRecord } from "../types/obligation.types";

interface HistoryViewProps {
  onAction: (message: string) => void;
}

const CATEGORY_TONES: Record<LedgerTransactionRecord["categoryTone"], string> = {
  indigo: "bg-indigo-50 text-indigo-700",
  teal: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-800",
  slate: "bg-slate-100 text-slate-700",
};

export default function HistoryView({ onAction }: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [bracketActive, setBracketActive] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(
    LEDGER_HISTORY_RECORDS[0].id
  );
  const [showVoucher, setShowVoucher] = useState(true);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LEDGER_HISTORY_RECORDS.filter((record) => {
      if (selectedStatus !== "All Statuses" && record.status !== selectedStatus) {
        return false;
      }
      if (
        selectedType === "Credits Only" &&
        !record.isCredit
      ) {
        return false;
      }
      if (selectedType === "Debits Only" && record.isCredit) {
        return false;
      }
      if (!q) return true;
      return (
        record.beneficiary.toLowerCase().includes(q) ||
        record.subtext.toLowerCase().includes(q) ||
        record.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedStatus, selectedType]);

  const selectedRecord = useMemo(
    () =>
      LEDGER_HISTORY_RECORDS.find((r) => r.id === selectedId) ??
      LEDGER_HISTORY_RECORDS[0],
    [selectedId]
  );

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedType("All Types");
    setSelectedStatus("All Statuses");
    setBracketActive(true);
  }

  return (
    <div className="space-y-5">
      {/* Top 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Total Debited / Spent
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <ArrowUpRight size={14} />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900">
            ₹ 48,92,450.00
          </p>
          <span className="mt-2 inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold text-rose-600">
            -12.4% vs last cycle
          </span>
          <p className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>Across 34 corporate settlements &amp; vendor payouts</span>
            <span>→</span>
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Total Credited / Inflow
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ArrowDownLeft size={14} />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900">
            ₹ 1,85,40,000.00
          </p>
          <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
            +28.6% vs last cycle
          </span>
          <p className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>Dividend distributions &amp; treasury sweeps</span>
            <span>→</span>
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Pending &amp; Settlement Queue
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Hourglass size={14} />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900">
            ₹ 4,26,100.00
          </p>
          <span className="mt-2 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700">
            • 3 Pending Clearing
          </span>
          <p className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>Awaiting counterparty AA/RTGS validation</span>
            <span>→</span>
          </p>
        </section>
      </div>

      {/* Filter Bar */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-[#f8f9fc] px-3">
          <Filter size={14} className="shrink-0 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by merchant, beneficiary, UTR or reference ID..."
            className="w-full min-w-0 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700">
            Date: <span className="font-bold text-slate-900">Oct 2025 (Custom)</span>
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 outline-none"
          >
            <option value="All Types">Type: All Types</option>
            <option value="Credits Only">Type: Credits Only</option>
            <option value="Debits Only">Type: Debits Only</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 outline-none"
          >
            <option value="All Statuses">Status: All Statuses</option>
            <option value="Settled">Status: Settled</option>
            <option value="In Escrow">Status: In Escrow</option>
          </select>

          {bracketActive && (
            <button
              type="button"
              onClick={() => setBracketActive(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6d090] bg-[#fffaf0] px-3 py-1.5 text-[11px] font-semibold text-[#8d6b20]"
            >
              Bracket: ₹ 50,000+
              <X size={12} />
            </button>
          )}

          <button
            type="button"
            onClick={handleResetFilters}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
          >
            Reset filters
          </button>

          <span className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
            Showing 28 of 142 records
          </span>
        </div>
      </section>

      {/* Main Ledger Table + Voucher Panel */}
      <div
        className={`grid grid-cols-1 items-start gap-5 ${
          showVoucher ? "xl:grid-cols-[minmax(0,1.7fr)_350px]" : ""
        }`}
      >
        {/* Left: Ledger Records & Settlements */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-sm font-bold text-slate-900">
                Ledger Records &amp; Settlements
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Realtime BBPS Synced
              </span>
            </div>

            <div className="flex items-center gap-2 text-slate-500">
              <button
                type="button"
                aria-label="Refresh ledger"
                onClick={() => onAction("Ledger records refreshed.")}
                className="rounded-lg p-1.5 hover:bg-slate-100"
              >
                <RefreshCw size={14} />
              </button>
              <button
                type="button"
                aria-label="Table settings"
                onClick={() => setShowVoucher(true)}
                className="rounded-lg p-1.5 hover:bg-slate-100"
              >
                <SlidersHorizontal size={14} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-[#f8f9fc] text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">BENEFICIARY / MERCHANT</th>
                  <th className="px-3 py-3">CATEGORY</th>
                  <th className="px-3 py-3">TIMESTAMP</th>
                  <th className="px-3 py-3">STATUS</th>
                  <th className="px-4 py-3 text-right">AMOUNT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredRecords.map((row) => {
                  const isSelected = row.id === selectedRecord.id;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => {
                        setSelectedId(row.id);
                        setShowVoucher(true);
                      }}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? "border-l-2 border-l-[#d7b65d] bg-[#fffdf7]"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {row.monogram ? (
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold ${row.monogramBg}`}
                            >
                              {row.monogram}
                            </span>
                          ) : (
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fff8e6] text-[#9a7322]">
                              <Zap size={14} />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900">
                              {row.beneficiary}
                            </p>
                            <p className="mt-0.5 text-[10px] text-slate-400">
                              {row.subtext}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-block rounded-md px-2 py-1 text-[10px] font-semibold ${
                            CATEGORY_TONES[row.categoryTone]
                          }`}
                        >
                          {row.category}
                        </span>
                      </td>

                      <td className="whitespace-pre-line px-3 py-3.5 text-[11px] text-slate-500">
                        {row.timestamp}
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            row.status === "Settled"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>

                      <td
                        className={`whitespace-nowrap px-4 py-3.5 text-right font-bold ${
                          row.isCredit ? "text-emerald-700" : "text-rose-600"
                        }`}
                      >
                        {row.amount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-[11px] text-slate-500">
            <span>
              Showing rows 1–{filteredRecords.length} of 28 filtered entries
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-lg border border-slate-200 px-3 py-1 font-semibold text-slate-400"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => onAction("Loaded next page of ledger records.")}
                className="rounded-lg border border-slate-200 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        {/* Right: Settlement Voucher & Receipt */}
        {showVoucher && (
          <aside className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0e1e38] text-[#e7c66e]">
                  <ShieldCheck size={16} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Settlement Voucher &amp; Receipt
                  </h3>
                  <p className="font-mono text-[10px] text-slate-400">
                    {selectedRecord.refId}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close voucher"
                onClick={() => setShowVoucher(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck size={14} className="shrink-0" />
              Verified BBPS Institutional Clearance • Instant Settlement
              Guaranteed
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#0e1e38] px-3.5 py-2.5 text-[11px] font-semibold text-white">
              <span>Total Amount Debited</span>
              <span className="text-[10px] font-bold tracking-wider text-[#e7c66e]">
                TIER 1 CLEARANCE
              </span>
            </div>

            <div className="mt-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                SETTLEMENT SPECIFICATIONS
              </p>

              <div className="mt-2.5 divide-y divide-slate-100 text-[11px]">
                <div className="flex items-start justify-between gap-3 py-2">
                  <span className="text-slate-500">Beneficiary</span>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">
                      {selectedRecord.specBeneficiary}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {selectedRecord.specSub}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 py-2">
                  <span className="text-slate-500">
                    {selectedRecord.consumerOrRefLabel}
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    {selectedRecord.consumerOrRefValue}{" "}
                    {selectedRecord.consumerOrRefTag && (
                      <span className="font-sans text-[10px] font-medium text-[#9a7322]">
                        {selectedRecord.consumerOrRefTag}
                      </span>
                    )}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 py-2">
                  <span className="text-slate-500">Paid via</span>
                  <span className="text-right font-semibold text-slate-900">
                    {selectedRecord.paidVia}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 py-2">
                  <span className="text-slate-500">Bank UTR</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-800">
                    {selectedRecord.bankUtr}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 py-2">
                  <span className="text-slate-500">NPCI BBPS Ref</span>
                  <span className="font-mono font-bold text-slate-900">
                    {selectedRecord.npciRef}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#f0d999] bg-[#fffaf0] px-3 py-2.5 text-[11px]">
              <span className="flex items-center gap-1.5 font-semibold text-[#8d6b20]">
                <Award size={14} className="shrink-0" />
                Cashback Yield Credited
              </span>
              <span className="font-bold text-slate-900">
                {selectedRecord.cashbackYield}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onAction(`Downloading Tax Invoice PDF (${selectedRecord.refId})...`)
              }
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#e2c268] to-[#cca43d] px-4 py-2.5 text-xs font-bold text-[#102343] shadow-sm transition hover:from-[#d7b65d] hover:to-[#be9633]"
            >
              <Download size={14} />
              Download Tax Invoice (PDF)
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}
