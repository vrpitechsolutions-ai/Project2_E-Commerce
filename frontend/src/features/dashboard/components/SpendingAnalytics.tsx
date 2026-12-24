import { useState } from "react";
import { formatINR } from "../../../utils/formatters";
import { spending } from "../data/spending";
import type { ApiSpendingItem } from "../services/dashboardService";

const R = 80;
const C = 2 * Math.PI * R;

export default function SpendingAnalytics({ items = [] }: { items?: ApiSpendingItem[] }) {
  const [hover, setHover] = useState<number | null>(null);
export default function SpendingAnalytics({ items = [] }: { items?: ApiSpendingItem[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const totalAmount = items.reduce((acc, s) => acc + s.amount, 0);
  let offset = 0;

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2.5 shadow-sm min-[240px]:p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-base font-semibold [overflow-wrap:anywhere] min-[240px]:text-xl">
          Spending Analytics
        </h2>
        <span className="text-xs font-semibold text-slate-500">Live Summary</span>
      </div>

      {items.length === 0 ? (
        <p className="mt-6 text-center text-sm text-slate-500">No spending activity recorded yet.</p>
      ) : (
        <>
          <div className="relative mx-auto mt-6 h-20 w-20 max-w-full min-[200px]:h-32 min-[200px]:w-32 min-[300px]:h-40 min-[300px]:w-40 min-[360px]:h-48 min-[360px]:w-48 sm:h-56 sm:w-56">
            <svg viewBox="0 0 200 200" className="-rotate-90">
              {items.map((s, i) => {
                const len = (s.percent / 100) * C;
                const circle = (
                  <circle
                    key={s.label}
                    cx="100"
                    cy="100"
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={hover === i ? 26 : 20}
                    strokeDasharray={`${Math.max(len - 2, 0)} ${C - Math.max(len - 2, 0)}`}
                    strokeDashoffset={-offset}
                    className="cursor-pointer transition-all"
                    opacity={hover === null || hover === i ? 1 : 0.4}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                  />
                );
                offset += len;
                return circle;
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 hidden flex-col items-center justify-center px-4 text-center min-[200px]:flex">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {hover === null ? "Total volume" : items[hover].label}
              </p>
              <p className="font-display text-xl font-semibold sm:text-2xl">
                {hover === null
                  ? formatINR(totalAmount).replace(".00", "")
                  : formatINR(items[hover].amount).replace(".00", "")}
              </p>
            </div>
          </div>

          <ul className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-sm">
            {items.map((s, i) => (
              <li
                key={s.label}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            );
            offset += len;
            return circle;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 hidden flex-col items-center justify-center px-4 text-center min-[200px]:flex">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {hover === null ? "Total spent" : spending[hover].label}
          </p>
          <p className="font-display text-xl font-semibold sm:text-2xl">
            {hover === null ? "₹2,76,800" : formatINR(spending[hover].amount).replace(".00", "")}
          </p>
          {hover === null && <p className="text-xs font-semibold text-emerald-600">↓ 4.2% MoM</p>}
        </div>
      </div>

      <ul className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-sm">
        {spending.map((s, i) => (
          <li
            key={s.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className={`flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-1 min-[360px]:gap-2 ${
              hover === i ? "bg-slate-50" : ""
            }`}
          >
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: s.color }} />
            <span className="min-w-0 flex-1 truncate">{s.label}</span>
            <span className="shrink-0 text-slate-500">{s.percent}%</span>
            <span className="min-w-[68px] shrink-0 text-right font-semibold tabular-nums sm:w-20">
              {formatINR(s.amount).replace(".00", "")}
            </span>
          </li>
        ))}
      </ul>
        <span className="text-xs font-semibold text-slate-500">Live Summary</span>
      </div>

      {items.length === 0 ? (
        <p className="mt-6 text-center text-sm text-slate-500">No spending activity recorded yet.</p>
      ) : (
        <>
          <div className="relative mx-auto mt-6 h-20 w-20 max-w-full min-[200px]:h-32 min-[200px]:w-32 min-[300px]:h-40 min-[300px]:w-40 min-[360px]:h-48 min-[360px]:w-48 sm:h-56 sm:w-56">
            <svg viewBox="0 0 200 200" className="-rotate-90">
              {items.map((s, i) => {
                const len = (s.percent / 100) * C;
                const circle = (
                  <circle
                    key={s.label}
                    cx="100"
                    cy="100"
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={hover === i ? 26 : 20}
                    strokeDasharray={`${Math.max(len - 2, 0)} ${C - Math.max(len - 2, 0)}`}
                    strokeDashoffset={-offset}
                    className="cursor-pointer transition-all"
                    opacity={hover === null || hover === i ? 1 : 0.4}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                  />
                );
                offset += len;
                return circle;
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 hidden flex-col items-center justify-center px-4 text-center min-[200px]:flex">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {hover === null ? "Total volume" : items[hover].label}
              </p>
              <p className="font-display text-xl font-semibold sm:text-2xl">
                {hover === null
                  ? formatINR(totalAmount).replace(".00", "")
                  : formatINR(items[hover].amount).replace(".00", "")}
              </p>
            </div>
          </div>

          <ul className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-sm">
            {items.map((s, i) => (
              <li
                key={s.label}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className={`flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-1 min-[360px]:gap-2 ${
                  hover === i ? "bg-slate-50" : ""
                }`}
              >
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: s.color }} />
                <span className="min-w-0 flex-1 truncate">{s.label}</span>
                <span className="shrink-0 text-slate-500">{s.percent}%</span>
                <span className="min-w-[68px] shrink-0 text-right font-semibold tabular-nums sm:w-20">
                  {formatINR(s.amount).replace(".00", "")}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
