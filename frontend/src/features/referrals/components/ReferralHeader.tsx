import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";
import { ROUTES } from "../../../utils/constants";

export default function ReferralHeader() {
  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-[11px] font-medium text-slate-500">
        Home / <Link to={ROUTES.dashboard} className="hover:underline">Dashboard</Link> /{" "}
        <span className="font-semibold text-slate-900">Referral Program</span>
      </nav>
      <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Referral &amp; Sovereign Rewards
          </h1>
          <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-500">
            Invite fellow accredited members to Aura Luxe Reserve and earn ₹500 wealth credit for every approved tier
            accession.
          </p>
        </div>
        <Link
          to={ROUTES.terms}
          className="flex shrink-0 items-center gap-2 self-start rounded-full border-2 border-ink px-4 py-2 text-xs font-semibold"
        >
          <BadgeCheck className="h-4 w-4" /> View Terms &amp; Payouts
        </Link>
      </div>
    </div>
  );
}