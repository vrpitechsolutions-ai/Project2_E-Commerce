import { useState } from "react";
import { formatINR, spending } from "../services/DashboardData";

const R = 80, C = 2 * Math.PI * R;

export default function SpendingAnalytics() {
  const [hover, setHover] = useState<number | null>(null);
  let offset = 0;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-semibold">Spending Analytics</h2>
        <span className="text-xs font-semibold text-slate-500">October 2024</span>
      </div>

      <div className="relative mx-auto mt-6 h-56 w-56">
        <svg viewBox="0 0 200 200" className="-rotate-90">
          {spending.map((s, i) => {
            const len = (s.percent / 100) * C;
            const circle = (
              <circle
                key={s.label} cx="100" cy="100" r={R} fill="none" stroke={s.color}
                strokeWidth={hover === i ? 26 : 20} strokeDasharray={`${len - 2} ${C - len + 2}`} strokeDashoffset={-offset}
                className="cursor-pointer transition-all" opacity={hover === null || hover === i ? 1 : 0.4}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              />
            );
            offset += len;
            return circle;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{hover === null ? "Total spent" : spending[hover].label}</p>
          <p className="font-display text-2xl font-semibold">{hover === null ? "₹2,76,800" : formatINR(spending[hover].amount).replace(".00", "")}</p>
          {hover === null && <p className="text-xs font-semibold text-emerald-600">↓ 4.2% MoM</p>}
        </div>
      </div>

      <ul className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-sm">
        {spending.map((s, i) => (
          <li key={s.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className={`flex cursor-pointer items-center gap-2 rounded-lg px-1 ${hover === i ? "bg-slate-50" : ""}`}>
            <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
            <span className="flex-1">{s.label}</span>
            <span className="text-slate-500">{s.percent}%</span>
            <span className="w-20 text-right font-semibold">{formatINR(s.amount).replace(".00", "")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
