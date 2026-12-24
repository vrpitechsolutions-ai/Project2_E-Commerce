import { TrendingDown } from "lucide-react";
import { formatRupees } from "../../../utils/formatters";
import type { FareDay } from "../types/types";

interface FareCalendarProps {
  days: FareDay[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function FareCalendar({ days, selectedId, onSelect }: FareCalendarProps) {
  const lowest = Math.min(...days.map((d) => d.fare));

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <h2 className="flex items-center gap-2 font-semibold uppercase tracking-wide">
          <TrendingDown className="h-4 w-4 text-gold-700" /> Lowest first class suite fares • Week of 18 Oct 2025
        </h2>
        <p className="text-slate-500">Prices include luxury passenger duty &amp; fast-track customs</p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {days.map((day) => {
          const selected = day.id === selectedId;
          return (
            <button
              key={day.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(day.id)}
              className={`relative rounded-xl border p-3 text-center transition hover:shadow-md ${
                selected ? "border-2 border-gold-500 bg-gold-300/10" : "border-slate-200 bg-slate-50"
              }`}
            >
              {day.fare === lowest && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  LOWEST
                </span>
              )}
              <p className={`text-xs ${selected ? "font-bold text-gold-700" : "text-slate-500"}`}>{day.label}</p>
              <p className="mt-1 text-lg font-semibold">{formatRupees(day.fare)}</p>
              <p className="text-xs text-slate-500">{selected ? "Selected Date" : day.note}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}