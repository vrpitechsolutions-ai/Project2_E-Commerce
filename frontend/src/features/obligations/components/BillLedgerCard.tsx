import { Leaf, Lock, PiggyBank, ShieldCheck } from "lucide-react";
import { ELECTRICITY_BILL_CHARGES } from "../data/obligationsData";

interface BillLedgerCardProps {
  onPayNow: () => void;
}

export default function BillLedgerCard({ onPayNow }: BillLedgerCardProps) {
  return (
    <section className="rounded-2xl border border-[#f0d999] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
            <ShieldCheck size={13} />
            Verified BBPS Ledger • Due in 4 Days
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            CA: #10294829104
          </span>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            BILL CYCLE PERIOD
          </p>
          <p className="mt-0.5 text-[11px] font-bold text-slate-800">
            12 Oct 2025 — 28 Oct 2025
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#f8f9fc] p-3.5 sm:p-4">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            REGISTERED CONSUMER ENTITY
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            Vikramaditya Singhania
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Patron Sovereign Account (Family Trust HQ)
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            AUTHORIZED DISCOM
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            Tata Power Distribution Ltd
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            License: MAHA-MUM-GRID-04
          </p>
        </div>
      </div>

      <div className="mt-4 divide-y divide-slate-100">
        {ELECTRICITY_BILL_CHARGES.map(({ label, amount, hasLeafIcon }) => (
          <div
            key={label}
            className="flex items-center justify-between gap-3 py-2.5 text-xs"
          >
            <span className="flex items-center gap-1.5 text-slate-600">
              {label}
              {hasLeafIcon && (
                <Leaf size={12} className="shrink-0 text-emerald-600" />
              )}
            </span>
            <span className="shrink-0 font-semibold text-slate-900">
              {amount}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <div>
          <p className="text-sm font-bold text-slate-900">
            Total Payable Amount
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Inclusive of all institutional municipal levies
          </p>
        </div>
        <p className="text-2xl font-extrabold tracking-tight text-slate-900">
          ₹ 42,650.00
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f0d999] bg-[#fffaf0] px-4 py-3">
        <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
          <PiggyBank size={15} className="shrink-0 text-[#b8891f]" />
          2% Sovereign Treasury Cashback (₹ 853.00) auto-credited upon payment
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#9a7322]">
          AUREUS YIELD
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPayNow}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#e2c268] to-[#cca43d] px-7 py-3 text-xs font-bold text-[#102343] shadow-sm transition hover:from-[#d7b65d] hover:to-[#be9633]"
        >
          <Lock size={13} />
          Pay Now • ₹ 42,650.00
        </button>

        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck size={14} className="text-emerald-600" />
          256-Bit Clearing &amp; Escrow Protection
        </span>
      </div>
    </section>
  );
}
