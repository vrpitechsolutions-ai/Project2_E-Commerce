import { useState } from "react";
import { Building2, RefreshCw, Zap } from "lucide-react";
import {
  BILLING_TARIFFS,
  DISTRIBUTION_OPERATORS,
} from "../data/obligationsData";

interface ClearanceDeskProps {
  onFetchBill: (operator: string, caNumber: string) => void;
}

export default function ClearanceDesk({ onFetchBill }: ClearanceDeskProps) {
  const [operator, setOperator] = useState<string>(DISTRIBUTION_OPERATORS[0]);
  const [caNumber, setCaNumber] = useState("10294829104");
  const [tariff, setTariff] = useState<string>(BILLING_TARIFFS[0]);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0e1e38] text-[#e7c66e]">
            <Zap size={18} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 sm:text-base">
              Electricity Utility Clearance Desk
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Real-time BBPS API Fetching with High-Voltage Tariff Validation
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-semibold text-emerald-700">
          Sovereign Direct Sync
        </span>
      </div>

      <div className="mt-5">
        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
          SEARCH OR SELECT DISTRIBUTION OPERATOR
          <div className="mt-2 flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3">
            <Building2 size={16} className="shrink-0 text-slate-400" />
            <select
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              className="w-full min-w-0 bg-transparent text-xs font-semibold text-slate-800 outline-none"
            >
              {DISTRIBUTION_OPERATORS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </label>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            HIGH FREQUENCY:
          </span>
          {DISTRIBUTION_OPERATORS.map((item) => {
            const active = operator === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setOperator(item)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                  active
                    ? "bg-[#0e1e38] text-white"
                    : "border border-slate-200 bg-[#f8f9fc] text-slate-600 hover:bg-slate-100"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            CONSUMER / CA NUMBER
          </span>
          <div className="mt-1.5 flex h-11 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3">
            <input
              type="text"
              value={caNumber}
              onChange={(e) => setCaNumber(e.target.value)}
              className="w-full min-w-0 bg-transparent font-mono text-xs font-bold text-slate-900 outline-none"
            />
            <span className="hidden shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500 min-[400px]:inline">
              Penthouse Worli - Grid A
            </span>
          </div>
        </label>

        <label className="block">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            BILLING UNIT / CYCLE TARIFF
          </span>
          <select
            value={tariff}
            onChange={(e) => setTariff(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 outline-none"
          >
            {BILLING_TARIFFS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => onFetchBill(operator, caNumber)}
          className="inline-flex items-center gap-2 rounded-full border border-[#0e1e38] bg-white px-5 py-2.5 text-xs font-bold text-[#0e1e38] transition hover:bg-slate-50"
        >
          <RefreshCw size={13} />
          Fetch Sovereign Bill
        </button>
      </div>
    </section>
  );
}
