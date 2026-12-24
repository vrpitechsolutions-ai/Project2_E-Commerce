import { useState } from "react";
import { ShieldCheck, TrendingUp } from "lucide-react";
import { SOVEREIGN_RAILS } from "../data/cardsData";

export default function PreApprovalBanner() {
  const [annualIncome, setAnnualIncome] = useState("1,20,00,000");
  const [selectedRail, setSelectedRail] = useState<string>(SOVEREIGN_RAILS[0]);
  const [checkedLimit, setCheckedLimit] = useState<string | null>(null);

  function handleCheckLimit() {
    setCheckedLimit(
      `Pre-qualified up to ₹50,00,000 revolving credit line via ${selectedRail}.`
    );
  }

  return (
    <section className="rounded-2xl bg-gradient-to-br from-[#0e1e38] via-[#132645] to-[#0b172c] p-4 text-white shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 max-w-xl">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="shrink-0 text-[#e7c66e]" />
            <h2 className="text-base font-bold tracking-tight sm:text-lg">
              Instant Sovereign Pre-Approval Engine
            </h2>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-300 sm:text-xs">
            Pre-qualified up to ₹50,00,000 revolving credit line based on verified
            liquid custody.
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Soft Check • Zero Bureau Score Impact
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_auto] xl:items-end">
        <label className="block">
          <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-300">
            DECLARED ANNUAL INCOME / NET WORTH (₹)
          </span>
          <div className="mt-1.5 flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-[#1c2e4c] px-3">
            <span className="text-xs font-semibold text-slate-400">₹</span>
            <input
              type="text"
              value={annualIncome}
              onChange={(e) => setAnnualIncome(e.target.value)}
              className="w-full min-w-0 bg-transparent text-xs font-semibold text-white outline-none placeholder:text-slate-400"
            />
          </div>
        </label>

        <label className="block">
          <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-300">
            EXISTING SOVEREIGN RAIL
          </span>
          <select
            value={selectedRail}
            onChange={(e) => setSelectedRail(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#1c2e4c] px-3 text-xs font-medium text-white outline-none"
          >
            {SOVEREIGN_RAILS.map((rail) => (
              <option key={rail} value={rail} className="bg-[#102343] text-white">
                {rail}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={handleCheckLimit}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#d7b65d] px-4 text-xs font-bold text-[#102343] shadow-sm transition hover:bg-[#c9a74c] md:col-span-2 xl:col-span-1"
        >
          <TrendingUp size={14} />
          Check Real-Time Limit
        </button>
      </div>

      {checkedLimit && (
        <p className="mt-3 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
          {checkedLimit}
        </p>
      )}
    </section>
  );
}
