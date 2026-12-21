import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  RECENT_TRANSACTIONS,
  TOTAL_CLEARED_RECORDS,
  TRANSACTION_FILTERS,
} from "../data/recentTransactions";
import type { TransactionFilter } from "../types/transaction.types";
import TransactionRow from "./TransactionRow";

export default function RecentTransactions() {
  const [activeFilter, setActiveFilter] = useState<TransactionFilter>("All");

  const visibleTransactions = useMemo(() => {
    if (activeFilter === "All") return RECENT_TRANSACTIONS;
    return RECENT_TRANSACTIONS.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  return (
    <section
      aria-labelledby="recent-transactions-heading"
      className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 px-2.5 py-3.5 min-[240px]:px-3.5 min-[240px]:py-4 min-[360px]:px-5 sm:flex-row sm:items-start sm:justify-between sm:px-6 sm:py-5">
        <div className="min-w-0">
          <h2
            id="recent-transactions-heading"
            className="font-display text-base font-semibold tracking-tight text-ink [overflow-wrap:anywhere] min-[360px]:text-lg"
          >
            Recent Transactions
          </h2>
          <p className="mt-1 text-sm text-slate-500 [overflow-wrap:anywhere]">
            Cleared financial movements across all linked reserve accounts
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter recent transactions"
          className="flex w-full flex-wrap items-center gap-1 self-start rounded-xl border border-slate-200/80 bg-[#f7f8fc] p-1 sm:inline-flex sm:w-auto sm:shrink-0"
        >
          {TRANSACTION_FILTERS.map((filter) => {
            const isSelected = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(filter)}
                className={`max-w-full truncate rounded-lg px-2.5 py-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[360px]:px-3 ${
                  isSelected
                    ? "bg-white font-semibold text-ink shadow-sm"
                    : "font-medium text-slate-500 hover:text-ink"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="divide-y divide-slate-100 px-3.5 min-[360px]:px-5 sm:px-6">
        {visibleTransactions.map((transaction) => (
          <TransactionRow key={transaction.id} transaction={transaction} />
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-3.5 py-3.5 min-[360px]:px-5 sm:px-6">
        <p className="text-xs font-medium text-slate-500">
          Showing {visibleTransactions.length} of {TOTAL_CLEARED_RECORDS} cleared records
        </p>

        <button
          type="button"
          className="inline-flex max-w-full items-center gap-1 text-xs font-semibold text-gold-700 transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
        >
          <span>View Full Ledger</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>
    </section>
  );
}
