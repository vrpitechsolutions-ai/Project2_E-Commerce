import { useState } from "react";
import { CheckCircle2, Landmark, RefreshCw, SlidersHorizontal, Sparkles } from "lucide-react";

export default function AutopaySweepPanel() {
  const [autopayEnabled, setAutopayEnabled] = useState(true);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RefreshCw size={15} className="text-[#9a7322]" />
            <h2 className="text-sm font-bold text-slate-900">
              Treasury Autopay Sweep
            </h2>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={autopayEnabled}
            onClick={() => setAutopayEnabled((prev) => !prev)}
            className={`relative h-5 w-10 shrink-0 rounded-full transition ${
              autopayEnabled ? "bg-[#e2be62]" : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                autopayEnabled ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
          Auto-settles verified recurring invoices 48 hours prior to due date
          using preferred custody ledger to prevent late regulatory penalties.
        </p>

        <div className="mt-3.5">
          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            INSTITUTIONAL AUTOPAY CEILING
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#f8f9fc] px-3 py-2.5 text-xs font-semibold text-slate-800">
            <span>Max threshold: ₹ 2,50,000 / invoice</span>
            <SlidersHorizontal size={13} className="shrink-0 text-slate-400" />
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-slate-200/80 bg-[#f4f7fc] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
              SETTLEMENT CUSTODY SOURCE
            </span>
            <CheckCircle2 size={13} className="text-emerald-600" />
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Landmark size={13} className="shrink-0 text-[#9a7322]" />
            Aureus Sovereign Escrow Ledger
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Avail: ₹ 4,85,250.00 • Instant RBI RTGS Ready
          </p>
        </div>
      </section>

      <section className="rounded-2xl bg-[#0e1e38] p-4 text-white shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold uppercase tracking-wider text-[#e7c66e]">
            DIRECT BILLPAY BRIDGE
          </span>
          <Sparkles size={14} className="text-[#e7c66e]" />
        </div>
        <h3 className="mt-1.5 text-sm font-bold">Zero Friction Clearing</h3>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
          All utility payments are cleared through authenticated central banking
          rails with immediate receipt generation and stamped GST input credit
          certificates.
        </p>
      </section>
    </div>
  );
}
