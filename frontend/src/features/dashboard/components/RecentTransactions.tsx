import { useState } from "react";
import { ArrowRight, Receipt } from "lucide-react";
import { formatINR, transactions, type TxType } from "../services/DashboardData";

const tabs: ("All" | TxType)[] = ["All", "Transfers", "Merchant", "Investments"];
const badge = { Completed: "bg-emerald-50 text-emerald-700", Credited: "bg-emerald-50 text-emerald-700", Processing: "bg-amber-50 text-amber-600" };

export default function RecentTransactions() {
  const [tab, setTab] = useState<"All" | TxType>("All");
  const rows = tab === "All" ? transactions : transactions.filter((t) => t.type === tab);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold">Recent Transactions</h2>
          <p className="text-sm text-slate-600">Cleared financial movements across all linked reserve accounts</p>
        </div>
        <div role="tablist" className="flex flex-wrap rounded-xl border border-slate-200 p-1 text-sm">
          {tabs.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 font-medium transition ${tab === t ? "bg-slate-100 text-ink" : "text-slate-500 hover:text-ink"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <ul className="divide-y divide-slate-200 border-t border-slate-200">
        {rows.length === 0 && <li className="p-6 text-center text-slate-500">No transactions in this category.</li>}
        {rows.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-4 px-6 py-4">
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-slate-200 bg-slate-50"><Receipt className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1 basis-48">
              <p className="font-semibold">{t.name}</p>
              <p className="text-sm text-slate-500">{t.meta}</p>
            </div>
            <div className="text-right">
              <p className={`text-lg font-semibold ${t.amount > 0 ? "text-emerald-600" : "text-red-600"}`}>{t.amount > 0 ? "+" : "-"}{formatINR(t.amount)}</p>
              <p className="text-xs text-slate-500">{t.account}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-medium ${badge[t.status]}`}>{t.status}</span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 text-sm">
        <span className="text-slate-500">Showing {rows.length} of 68 cleared records</span>
        <button className="flex items-center gap-1 font-semibold text-gold-700 hover:underline">View Full Ledger <ArrowRight className="h-4 w-4" /></button>
      </div>
    </section>
  );
}
