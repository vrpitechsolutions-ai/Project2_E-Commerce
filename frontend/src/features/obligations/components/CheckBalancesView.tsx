import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  Wallet,
  Zap,
} from "lucide-react";
import {
  LINKED_BANK_ACCOUNTS,
  LIQUIDITY_DISTRIBUTION,
  RECENT_SWEEPS_INFLOWS,
} from "../data/obligationsData";
import type { AccountGroup } from "../types/obligation.types";

interface CheckBalancesViewProps {
  onAction: (message: string) => void;
}

export default function CheckBalancesView({ onAction }: CheckBalancesViewProps) {
  const [accountFilter, setAccountFilter] = useState<AccountGroup>("all");
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const filteredAccounts = useMemo(() => {
    if (accountFilter === "all") return LINKED_BANK_ACCOUNTS;
    return LINKED_BANK_ACCOUNTS.filter((acc) => acc.group === accountFilter);
  }, [accountFilter]);

  function toggleReveal(id: string) {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-5">
      {/* Top 3 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Total Consolidated Liquidity */}
        <section className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0e1e38] via-[#132645] to-[#0b172c] p-5 text-white shadow-sm lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                <span className="h-2 w-2 rounded-full bg-[#e7c66e]" />
                TOTAL CONSOLIDATED LIQUIDITY
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                ↑ +4.8% vs last month
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                ₹ 3,84,62,850.00
              </span>
              <span className="text-xs font-semibold text-slate-400">INR</span>
            </div>

            <p className="mt-1 text-[11px] text-slate-400">
              Aggregated across 5 prime corporate clearing &amp; escrow accounts
            </p>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>30-Day Liquidity Curve</span>
              <span className="font-semibold text-[#e7c66e]">Peak: ₹ 3.92 Cr</span>
            </div>

            <svg
              viewBox="0 0 360 54"
              className="mt-2 h-14 w-full overflow-visible"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="liquidityCurveFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e7c66e" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#e7c66e" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,44 C55,44 95,40 140,34 C185,28 220,16 260,16 C300,16 330,19 360,14 L360,54 L0,54 Z"
                fill="url(#liquidityCurveFill)"
              />
              <path
                d="M0,44 C55,44 95,40 140,34 C185,28 220,16 260,16 C300,16 330,19 360,14"
                fill="none"
                stroke="#e7c66e"
                strokeWidth="2"
              />
              <circle cx="356" cy="14" r="3" fill="#e7c66e" />
            </svg>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onAction("Idle cash sweep initiated across linked rails.")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d3153] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#27406b]"
              >
                <Zap size={12} className="text-[#e7c66e]" />
                Sweep Idle Cash
              </button>
              <button
                type="button"
                onClick={() => onAction("Liquidity settings opened.")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <SlidersHorizontal size={12} />
                Liquidity Settings
              </button>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              Audit Hash #9884
            </span>
          </div>
        </section>

        {/* Primary Sovereign Escrow */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff8e6] text-[#9a7322]">
                <Wallet size={16} />
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                Auto-Sweep Active
              </span>
            </div>

            <p className="mt-4 text-xs font-medium text-slate-500">
              Primary Sovereign Escrow
            </p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              ₹ 4,85,250.00
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live clearing rail • 0-sec settlement
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAction("Add Escrow Funds modal opened.")}
            className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
          >
            <Plus size={14} />
            + Add Escrow Funds
          </button>
        </section>

        {/* Aureus Miles & Yield Ledger */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Tag size={15} />
              </span>
              <span className="text-[11px] font-semibold text-[#9a7322]">
                1:1 INR Value
              </span>
            </div>

            <p className="mt-4 text-xs font-medium text-slate-500">
              Aureus Miles &amp; Yield Ledger
            </p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              1,42,800{" "}
              <span className="text-sm font-semibold text-slate-400">Pts</span>
            </p>

            <div className="mt-3 rounded-xl border border-slate-100 bg-[#f6f8fc] px-3 py-2 text-[10px] leading-relaxed text-slate-600">
              <span className="font-bold text-slate-800">+12,250 pending</span>{" "}
              from recent aviation booking
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAction("Redeeming Aureus Miles for Air Charter.")}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#eef2f8] px-3 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-200"
          >
            Redeem for Air Charter
            <ChevronRight size={14} />
          </button>
        </section>
      </div>

      {/* Bottom 2-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.85fr)_340px]">
        {/* Linked Sovereign & Institutional Accounts */}
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-slate-900">
                Linked Sovereign &amp; Institutional Accounts
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                5 Linked
              </span>
            </div>

            <div className="inline-flex flex-wrap items-center rounded-xl border border-slate-200 bg-white p-1">
              {(
                [
                  { id: "all", label: "All Accounts (5)" },
                  { id: "corporate", label: "Corporate (3)" },
                  { id: "savings", label: "Savings / Escrow (2)" },
                ] as const
              ).map((tab) => {
                const active = accountFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAccountFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? "bg-[#0e1e38] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredAccounts.map((acc) => {
              const isRevealed = revealedIds.includes(acc.id);

              return (
                <article
                  key={acc.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${acc.monogramBg}`}
                      >
                        {acc.monogram}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                            {acc.bankName}
                          </h3>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${acc.tierBadgeClass}`}
                          >
                            {acc.tierBadge}
                          </span>
                          {acc.subBadge && (
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${acc.subBadgeClass}`}
                            >
                              {acc.subBadge}
                            </span>
                          )}
                        </div>

                        <p className="mt-1.5 text-[11px] text-slate-500">
                          <span className="font-mono font-semibold text-slate-700">
                            {acc.accountMask}
                          </span>{" "}
                          • {acc.ifscOrDesk}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {acc.branch}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {acc.syncedAgo}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        VERIFIED BOOK BALANCE
                      </p>
                      <div className="mt-1 flex flex-wrap items-baseline gap-2">
                        <span
                          className={`text-xl font-extrabold tracking-tight text-slate-900 transition sm:text-2xl ${
                            isRevealed ? "" : "select-none blur-[5px]"
                          }`}
                        >
                          ₹ {acc.balance}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {acc.fxNote ?? "INR"}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-[10px] text-slate-500 transition ${
                          isRevealed ? "" : "select-none blur-[3px]"
                        }`}
                      >
                        {acc.balanceNote}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleReveal(acc.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#d7b65d] px-3.5 py-2 text-[11px] font-bold text-[#102343] shadow-sm transition hover:bg-[#c9a74c]"
                      >
                        {isRevealed ? <EyeOff size={13} /> : <Lock size={13} />}
                        {isRevealed
                          ? "Hide Balance"
                          : "Reveal Decrypted Balance"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onAction(`Transfer initiated from ${acc.bankName}.`)
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Send size={12} />
                        Transfer
                      </button>

                      {acc.hasStatement && (
                        <button
                          type="button"
                          onClick={() =>
                            onAction(`Downloading statement for ${acc.bankName}.`)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <FileText size={12} />
                          Statement
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              onAction("Account Aggregator rail linking wizard opened.")
            }
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-3.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-white"
          >
            <Plus size={14} />
            Link Additional Institutional, Private, or Offshore Rail
          </button>
        </div>

        {/* Right Sidebar Panels */}
        <aside className="space-y-4">
          {/* Liquidity Distribution */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                Liquidity Distribution
              </h2>
              <span className="text-[11px] font-bold text-[#9a7322]">
                100% Verified
              </span>
            </div>

            <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              {LIQUIDITY_DISTRIBUTION.map((item) => (
                <div
                  key={item.label}
                  style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                />
              ))}
            </div>

            <div className="mt-4 space-y-2.5">
              {LIQUIDITY_DISTRIBUTION.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2 text-slate-600">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="shrink-0 font-bold text-slate-900">
                    {item.amount}{" "}
                    <span className="ml-1 font-medium text-slate-400">
                      {item.percent}%
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200/80 bg-[#f8f9fc] p-3 text-[11px] leading-relaxed text-slate-600">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#9a7322]" />
              <span>
                Deposit concentration in AAA sovereign credit tiers is currently{" "}
                <strong className="text-slate-900">99% compliant</strong> with
                your Trust Investment Mandate.
              </span>
            </div>
          </section>

          {/* Recent Sweeps & Inflows */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                Recent Sweeps &amp; Inflows
              </h2>
              <span className="text-[11px] font-bold text-[#9a7322]">
                Ledger
              </span>
            </div>

            <div className="mt-3.5 space-y-3">
              {RECENT_SWEEPS_INFLOWS.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        item.tone === "emerald"
                          ? "bg-emerald-50 text-emerald-600"
                          : item.tone === "amber"
                          ? "bg-amber-50 text-amber-600"
                          : "bg-teal-50 text-teal-600"
                      }`}
                    >
                      {item.tone === "emerald" ? (
                        <ArrowDownLeft size={14} />
                      ) : item.tone === "amber" ? (
                        <ArrowUpRight size={14} />
                      ) : (
                        <RefreshCw size={13} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {item.title}
                      </p>
                      <p className="truncate text-[10px] text-slate-400">
                        {item.meta}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-bold ${
                      item.tone === "emerald"
                        ? "text-emerald-700"
                        : "text-slate-800"
                    }`}
                  >
                    {item.amount}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* RBI AA Certified */}
          <section className="rounded-2xl bg-[#0e1e38] p-4 text-white shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1d3153] text-[#e7c66e]">
                <Eye size={15} />
              </span>
              <div>
                <h3 className="text-xs font-bold">RBI AA Certified</h3>
                <p className="text-[10px] text-slate-400">
                  Sahamati / OnAccount Network
                </p>
              </div>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-slate-300">
              Account balances are fetched via digitally signed FIP certificates
              with zero data retention on public nodes. All financial telemetry
              is decrypted client-side using sovereign hardware-level HSM
              keypairs.
            </p>

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] text-slate-400">
              <span>FIP ID: FIP-AUREUS-09</span>
              <span className="text-slate-300">Hardware Key: #8821</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
