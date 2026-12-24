import { useState } from "react";
import { Lock, CreditCard, Landmark, BadgeCheck, Plane, Download, RefreshCw, Search } from "lucide-react";
import { type Status, type IconKey, type Ticket } from "../data";

const icons: Record<IconKey, typeof Lock> = { lock: Lock, card: CreditCard, bank: Landmark, tax: BadgeCheck, air: Plane };
export const priorityStyle = {
  "High / Urgent": "bg-red-50 text-red-700 border-red-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-slate-100 text-slate-600 border-slate-200",
};
const tabs = ["All", "Open", "In Progress", "Resolved"] as const;
const SIZE = 5;

export default function TicketList({ tickets, selected, onSelect }: { tickets: Ticket[]; selected: string | null; onSelect: (id: string) => void }) {
  const [tab, setTab] = useState<"All" | Status>("All");
  const [priority, setPriority] = useState("All");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const rows = tickets.filter(t =>
    (tab === "All" || t.status === tab) &&
    (priority === "All" || t.priority === priority) &&
    `${t.id} ${t.subject} ${t.desk}`.toLowerCase().includes(q.toLowerCase()));

  const pages = Math.max(1, Math.ceil(rows.length / SIZE));
  const current = Math.min(page, pages);
  const reset = () => { setTab("All"); setPriority("All"); setQ(""); setPage(1); };
  const download = () => {
    const csv = rows.map(t => [t.id, t.subject, t.priority, t.date].join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "tickets.csv";
    a.click();
  };

  return (
    <section className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white">
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex max-w-full overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1">
            {tabs.map(t => (
              <button key={t} onClick={() => { setTab(t); setPage(1); }}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${tab === t ? "bg-[#0e1a38] text-white" : "text-slate-600"}`}>
                {t} ({tickets.filter(x => t === "All" || x.status === t).length})
              </button>
            ))}
          </div>
          <select value={priority} onChange={e => { setPriority(e.target.value); setPage(1); }} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
            <option value="All">All Priorities</option>
            {Object.keys(priorityStyle).map(p => <option key={p}>{p}</option>)}
          </select>
          <button onClick={download} aria-label="Download" className="rounded-lg border border-slate-200 p-2"><Download size={14} /></button>
          <button onClick={reset} aria-label="Refresh" className="rounded-lg border border-slate-200 p-2"><RefreshCw size={14} /></button>
        </div>
        <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <Search size={14} className="text-slate-400" />
          <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Search tickets by ID, subject, or custodian..." className="w-full bg-transparent text-xs outline-none" />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-left text-xs sm:min-w-[560px]">
          <thead className="border-y border-slate-200 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
            <tr>
              {["Ticket ID", "Subject & Category", "Priority", "Date & Time"].map((h, i) => (
                <th key={h} className={`px-2 py-3 sm:px-4 ${i === 0 ? "w-[112px] sm:w-auto" : ""} ${i > 1 ? "hidden md:table-cell lg:hidden xl:table-cell" : ""}`}>{h}</th>
              ))}
            </tr>
        <table className="w-full text-left text-xs">
          <thead className="border-y border-slate-200 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
            <tr>{["Ticket ID", "Subject & Category", "Priority", "Date & Time"].map((h, i) => <th key={h} className={`px-2 py-3 sm:px-4 ${i > 1 ? "hidden md:table-cell lg:hidden xl:table-cell" : ""}`}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.slice((current - 1) * SIZE, current * SIZE).map(t => {
              const Icon = icons[t.icon];
              const cut = t.id.lastIndexOf("-") + 1;
              return (
                <tr key={t.id} onClick={() => onSelect(t.id)} className={`cursor-pointer border-b border-slate-100 ${selected === t.id ? "bg-slate-50 shadow-[inset_3px_0_0_#8a6d1d]" : "hover:bg-slate-50"}`}>
                  <td className="px-2 py-4 align-top font-mono text-[11px] sm:px-4">
                    <button className="flex items-start gap-1.5">
                      <Icon size={12} className="shrink-0" />
                      <span className="whitespace-nowrap text-left">
                        {t.id.slice(0, cut)}
                        <br className="sm:hidden" />
                        {t.id.slice(cut)}
                      </span>
                    </button>
                  </td>
                  <td className="px-2 py-4 align-top sm:px-4">
                    <p className="break-words font-semibold text-slate-900">{t.subject}</p>
              return (
                <tr key={t.id} onClick={() => onSelect(t.id)} className={`cursor-pointer border-b border-slate-100 ${selected === t.id ? "bg-slate-50 shadow-[inset_3px_0_0_#8a6d1d]" : "hover:bg-slate-50"}`}>
                  <td className="px-2 py-4 font-mono text-[11px] sm:px-4">
                    <button className="flex items-center gap-1.5"><Icon size={12} /><span className="w-16 text-left">{t.id}</span></button>
                  </td>
                  <td className="w-full max-w-0 px-2 py-4 sm:px-4">
                    <p className="break-words font-semibold text-slate-900 xl:truncate">{t.subject}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{t.category}</p>
                    <p className="mt-1 text-[10px] text-slate-500 md:hidden lg:block xl:hidden">{t.priority} • {t.date}</p>
                  </td>
                  <td className="hidden px-4 py-4 md:table-cell lg:hidden xl:table-cell"><span className={`whitespace-nowrap rounded-full border px-2 py-1 text-[10px] font-semibold ${priorityStyle[t.priority]}`}>{t.priority}</span></td>
                  <td className="hidden whitespace-nowrap px-4 py-4 text-right md:table-cell lg:hidden xl:table-cell"><p className="font-medium">{t.date}</p><p className="text-[10px] text-slate-400">{t.desk}</p></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <p className="p-6 text-center text-xs text-slate-500">Koi ticket nahi mila.</p>}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-slate-200 p-4 text-xs text-slate-500">
        <span>Page <b>{current}</b> of {pages} ({rows.length} tickets)</span>
        <div className="flex gap-2">
          <button disabled={current === 1} onClick={() => setPage(current - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button>
          <button disabled={current === pages} onClick={() => setPage(current + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button>
        </div>
      </div>
    </section>
  );
}