import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { services } from "../services/DashboardData";

export default function QuickServices() {
  const [all, setAll] = useState(false);
  const [selected, setSelected] = useState("");

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">Quick Services & Utilities</h2>
          <p className="text-sm text-slate-600">Instant concierge fulfillment and lifestyle billings</p>
        </div>
        <button onClick={() => setAll((a) => !a)} className="flex shrink-0 items-center gap-1 font-semibold text-gold-700 hover:underline">
          {all ? "Show less" : "View All (18)"} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {(all ? [...services, ...services] : services).map(({ label, sub, icon: Icon, badge }, i) => (
          <button
            key={label + i}
            onClick={() => setSelected(label)}
            className={`relative flex min-h-[170px] flex-col items-center gap-2 rounded-2xl border p-4 text-center transition hover:-translate-y-0.5 hover:shadow-md ${
              selected === label ? "border-gold-500 bg-gold-300/10" : "border-slate-200 bg-slate-50"
            }`}
          >
            {badge && <span className="absolute -top-3 rounded-full bg-amber-500 px-3 py-0.5 text-xs font-semibold text-white">{badge}</span>}
            <span className="grid h-14 w-14 place-items-center rounded-full bg-blue-50"><Icon className="h-6 w-6" /></span>
            <span className="font-semibold">{label}</span>
            <span className="text-xs text-slate-500">{sub}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
