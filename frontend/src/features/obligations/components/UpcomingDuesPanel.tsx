import { CalendarClock, Flame, Plane, Wifi, Zap } from "lucide-react";
import { UPCOMING_SOVEREIGN_DUES } from "../data/obligationsData";
import type { CategoryId } from "../types/obligation.types";

const DUE_ICONS: Partial<Record<CategoryId, React.ElementType>> = {
  electricity: Zap,
  broadband: Wifi,
  gas: Flame,
  insurance: Plane,
};

interface UpcomingDuesPanelProps {
  selectedDueId: string;
  onSelectDue: (id: string) => void;
}

export default function UpcomingDuesPanel({
  selectedDueId,
  onSelectDue,
}: UpcomingDuesPanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarClock size={16} className="text-[#9a7322]" />
          <h2 className="text-sm font-bold text-slate-900">
            Upcoming Sovereign Dues
          </h2>
        </div>
        <span className="shrink-0 rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold text-red-600">
          4 Pending Bills
        </span>
      </div>

      <div className="mt-3.5 space-y-2.5">
        {UPCOMING_SOVEREIGN_DUES.map((due) => {
          const Icon = DUE_ICONS[due.categoryId] ?? Zap;
          const isSelected = selectedDueId === due.id;

          return (
            <button
              key={due.id}
              type="button"
              onClick={() => onSelectDue(due.id)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                isSelected
                  ? "border-[#e3be61] bg-[#fffdf7]"
                  : "border-slate-200/80 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    isSelected
                      ? "bg-[#fbf1d4] text-[#9a7322]"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Icon size={15} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {due.title}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      due.isUrgent
                        ? "bg-red-50 text-red-600"
                        : "text-slate-500"
                    }`}
                  >
                    {due.dueLabel}
                  </span>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-xs font-bold text-slate-900">{due.amount}</p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {due.statusLabel}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
