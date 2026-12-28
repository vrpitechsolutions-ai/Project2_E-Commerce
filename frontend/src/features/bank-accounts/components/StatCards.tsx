import { stats } from "../data";

export default function StatCards({ total, primaryBank }: { total: number; primaryBank: string }) {
  return (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, Icon, value, note }, i) => (
            <div key={label} className={`rounded-xl border border-slate-100 bg-white p-4 shadow-sm ${i === 0 ? "border-b-2 border-b-[#8a6d1d]" : ""}`}>
              <div className="flex justify-between text-[11px] text-slate-500">{label}<Icon size={14} /></div>
              <p className="mt-2 text-lg font-bold">{i === 0 ? `${total + 1} Active Rails` : i === 1 ? primaryBank : value}</p>
              <p className="mt-1 text-[11px] text-emerald-700">{note}</p>
            </div>
          ))}
        </section>
  );
}
