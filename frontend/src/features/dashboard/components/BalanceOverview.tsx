import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, Percent, Plus, QrCode, Receipt, Send } from "lucide-react";
import { formatINR } from "../../../utils/formatters";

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

interface BalanceOverviewProps {
  totalBalance?: string;
  tierName?: string;
  activeCards?: number;
  cartItems?: number;
}

export default function BalanceOverview({
  totalBalance,
  tierName,
  activeCards,
  cartItems,
}: BalanceOverviewProps) {
  const [hidden, setHidden] = useState(false);
  const [notice, setNotice] = useState("");
interface BalanceOverviewProps {
  totalBalance?: string;
  tierName?: string;
  activeCards?: number;
  cartItems?: number;
}

export default function BalanceOverview({
  totalBalance,
  tierName,
  activeCards,
  cartItems,
}: BalanceOverviewProps) {
  const [hidden, setHidden] = useState(false);
  const [notice, setNotice] = useState("");
  const formattedBalance = formatINR(Number(totalBalance ?? 0));
  const badgeLabel = tierName ? `${tierName} Active` : "Account Active";

  return (
    <section className="grid gap-6 overflow-hidden rounded-3xl bg-navy-900 p-3 text-white shadow-lg min-[240px]:p-5 sm:p-6 lg:grid-cols-2 lg:p-10">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs min-[320px]:gap-3 min-[320px]:text-sm">
          <span className="font-semibold uppercase tracking-wide text-gold-300 [overflow-wrap:anywhere] min-[320px]:tracking-widest">
            Total liquid balance
          </span>
          <span className="rounded-full bg-navy-700 px-2.5 py-1 text-xs text-emerald-300 min-[320px]:px-3">
            ● Prime Active
            ● {badgeLabel}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 min-[360px]:gap-3">
          <p className="min-w-0 font-display text-lg font-semibold tabular-nums [overflow-wrap:anywhere] min-[240px]:text-2xl min-[360px]:text-3xl sm:text-4xl xl:text-5xl">
            {hidden ? "₹ ••••••••" : "₹ 4,85,250.00"}
            {hidden ? "₹ ••••••••" : formattedBalance}
          </p>
          <button
            type="button"
            aria-label={hidden ? "Show balance" : "Hide balance"}
            onClick={() => setHidden((h) => !h)}
            className="shrink-0 text-slate-300 hover:text-white"
          >
            {hidden ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
          </button>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, color }) => (
          {[
            { label: "Active Cards", value: String(activeCards ?? 0), icon: ArrowDownLeft, color: "text-emerald-400" },
            { label: "Cart Items", value: String(cartItems ?? 0), icon: ArrowUpRight, color: "text-white" },
            stats[2],
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy-700">
                <Icon className={`h-4 w-4 ${color}`} />
              </span>
              <div className="min-w-0 text-sm">
                <p className="text-slate-300">{label}</p>
                <p className={`truncate font-semibold ${color}`}>{hidden ? "••••" : value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="min-w-0">
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
          {actions.map(({ label, sub, icon: Icon, gold }) => (
            <button
              key={label}
              type="button"
              onClick={() => setNotice(`${label} is coming soon.`)}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:bg-white/10"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${
                  gold ? "bg-gold-400 text-ink" : "bg-navy-700"
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{label}</span>
                <span className="block truncate text-xs text-slate-400">{sub}</span>
              </span>
            </button>
          ))}
        </div>
        {notice && (
          <p role="status" className="mt-3 flex items-center gap-2 text-sm text-gold-300">
            <Send className="h-4 w-4 shrink-0" />
            {notice}
          </p>
        )}
      </div>
    </section>
  );
}
