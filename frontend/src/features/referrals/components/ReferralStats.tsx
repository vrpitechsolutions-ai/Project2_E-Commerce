import { Clock, Users, Wallet } from "lucide-react";
import { formatINR } from "../../../utils/formatters";
import { REWARD_PER_REFERRAL } from "../data/Referrals";
import type { Referral } from "../types/types";

export default function ReferralStats({ referrals }: { referrals: Referral[] }) {
  const credited = referrals.filter((r) => r.status === "Credited").length;
  const pending = referrals.filter((r) => r.status === "Pending KYC" || r.status === "In Review").length;

  const cards = [
    {
      label: "Members invited",
      icon: Users,
      value: `${referrals.length} Members`,
      chip: "+3 this month", 
      chipClass: "bg-emerald-50 text-emerald-700",
      note: "Active spark trend",
    },
    {
      label: "Rewards earned",
      icon: Wallet,
      value: formatINR(credited * REWARD_PER_REFERRAL),
      chip: `+${formatINR(pending * REWARD_PER_REFERRAL).replace(".00", "")} pending`,
      chipClass: "bg-emerald-50 text-emerald-700",
      note: "Liquid vault sweep active",
    },
    {
      label: "Pending verification",
      icon: Clock,
      value: `${pending} Applications`,
      chip: "Under KYC Review",
      chipClass: "bg-amber-50 text-amber-700",
      note: "24-hour turnaround",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map(({ label, icon: Icon, value, chip, chipClass, note }) => (
        <div key={label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">{label}</p>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50">
              <Icon className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-4 font-display text-3xl font-semibold">{value}</p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${chipClass}`}>{chip}</span>
            {note}
          </p>
        </div>
      ))}
    </div>
  );
}