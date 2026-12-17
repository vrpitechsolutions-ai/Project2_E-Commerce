import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, Percent, Plus, QrCode, Receipt, Send } from "lucide-react";

const actions = [
  { label: "Add Money", sub: "Instant wire / UPI", icon: Plus, gold: true },
  { label: "Send", sub: "Global & RTGS", icon: ArrowUpRight },
  { label: "Scan QR", sub: "Terminal checkout", icon: QrCode },
  { label: "Pay Bills", sub: "Scheduled auto-pay", icon: Receipt },
];

const stats = [
  { label: "Monthly Inflow", value: "+₹2,40,000.00", icon: ArrowDownLeft, color: "text-emerald-400" },
  { label: "Monthly Outflow", value: "-₹84,210.00", icon: ArrowUpRight, color: "text-white" },
  { label: "Yield Accrual", value: "7.25% p.a.", icon: Percent, color: "text-gold-300" },
];

export default function BalanceOverview() {
  const [hidden, setHidden] = useState(false);
  const [notice, setNotice] = useState("");

  return (
    <section className="grid gap-6 rounded-3xl bg-navy-900 p-6 text-white shadow-lg lg:grid-cols-2 lg:p-10">
      <div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-semibold uppercase tracking-widest text-gold-300">Total liquid balance</span>
          <span className="rounded-full bg-navy-700 px-3 py-1 text-xs text-emerald-300">● Prime Active</span>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <p className="font-display text-4xl font-semibold sm:text-5xl">{hidden ? "₹ ••••••••" : "₹ 4,85,250.00"}</p>
          <button aria-label={hidden ? "Show balance" : "Hide balance"} onClick={() => setHidden((h) => !h)} className="text-slate-300 hover:text-white">
            {hidden ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
          </button>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy-700"><Icon className={`h-4 w-4 ${color}`} /></span>
              <div className="text-sm"><p className="text-slate-300">{label}</p><p className={`font-semibold ${color}`}>{hidden ? "••••" : value}</p></div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="grid grid-cols-2 gap-3">
          {actions.map(({ label, sub, icon: Icon, gold }) => (
            <button
              key={label}
              onClick={() => setNotice(`${label} is coming soon.`)}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:bg-white/10"
            >
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${gold ? "bg-gold-400 text-ink" : "bg-navy-700"}`}><Icon className="h-5 w-5" /></span>
              <span><span className="block font-semibold">{label}</span><span className="block text-xs text-slate-400">{sub}</span></span>
            </button>
          ))}
        </div>
        {notice && <p role="status" className="mt-3 flex items-center gap-2 text-sm text-gold-300"><Send className="h-4 w-4" />{notice}</p>}
      </div>
    </section>
  );
}
