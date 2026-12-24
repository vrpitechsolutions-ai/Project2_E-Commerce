import { Award, Plane } from "lucide-react";
import { NEXT_TIER_TARGET } from "../data/Referrals";

export default function TierProgress({ invited }: { invited: number }) {
  const percent = Math.min(100, Math.round((invited / NEXT_TIER_TARGET) * 100));
  const remaining = Math.max(0, NEXT_TIER_TARGET - invited);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <Award className="h-5 w-5 text-gold-700" /> Silver Advocate → Gold Sovereign Ambassador
        </h2>
        <p className="text-sm font-semibold text-gold-700">
          Current: {invited} / {NEXT_TIER_TARGET} invites
        </p>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={NEXT_TIER_TARGET}
        aria-valuenow={invited}
        className="mt-4 h-3 overflow-hidden rounded-full bg-blue-100"
      >
        <div className="h-full rounded-full bg-gradient-to-r from-gold-700 to-gold-300" style={{ width: `${percent}%` }} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <Plane className="h-4 w-4 text-gold-700" />
          {remaining} more invites to unlock 1.5% perpetual transaction fee discount + Concierge Air Charter pass
        </p>
        <p className="font-medium">Tier Refresh in 48 days</p>
      </div>
    </section>
  );
}