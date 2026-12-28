import { ArrowRight, Sparkle } from "lucide-react";
import { ShieldCheck } from "lucide-react";
import { ROUTES } from "../../../utils/constants";
import { useNavigate } from "react-router-dom";

interface SidebarEliteCardProps {
  onInvite?: () => void;
}

export default function SidebarEliteCard({ onInvite }: SidebarEliteCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/85 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] min-[240px]:p-3.5">
      <div className="flex items-center justify-center gap-2 min-[240px]:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-[1.5px] border-gold-400 text-gold-400">
            <Sparkle className="h-2.5 w-2.5" strokeWidth={2.2} />
          </span>
          <span className="hidden truncate font-display text-sm font-semibold text-white min-[240px]:inline">
            Elite Club
          </span>
        </div>
        <span className="hidden shrink-0 whitespace-nowrap rounded-md border border-gold-400/25 bg-gold-400/15 px-2 py-0.5 text-xs font-semibold text-gold-300 min-[240px]:inline-block">
          Earn ₹500
        </span>
      </div>

      <p className="mt-2 hidden text-sm leading-relaxed text-slate-400 min-[240px]:block">
        Invite accredited partners to Aureus Reserve Tier.

export default function SidebarEliteCard({ onInvite }: SidebarEliteCardProps) {
  const navigate = useNavigate();
  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#13223d] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] min-[240px]:p-4">
      <div className="flex items-center justify-center gap-2 min-[240px]:justify-between">
        <span className="hidden truncate font-display text-sm font-semibold text-[#f5d57a] min-[240px]:inline">
          Sovereign Circle
        </span>
        <ShieldCheck className="h-[18px] w-[18px] shrink-0 text-[#f5d57a]" strokeWidth={1.9} />
      </div>

      <p className="mt-2 hidden text-xs leading-relaxed text-slate-400 min-[240px]:block">
        Extend zero-limit concierge privileges to family offices.
      </p>

      <button
        type="button"
        onClick={onInvite}
        title="Invite Elite Tier"
        aria-label="Invite Elite Tier"
        className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-navy-800/90 px-2 py-2 text-sm font-semibold text-white transition hover:border-gold-400/40 hover:bg-navy-700/90 hover:text-gold-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[240px]:mt-3 min-[240px]:px-3"
      >
        <span className="hidden truncate min-[240px]:inline">Invite Elite Tier</span>
        <ArrowRight className="h-4 w-4 shrink-0" />
        onClick={() => {
          if (onInvite) {
            onInvite();
          }
          navigate(ROUTES.referrals);
        }}
        title="Invite Elite Tier"
        aria-label="Invite Elite Tier"
        className="mt-2.5 flex w-full items-center justify-center rounded-full bg-[#fde08d] px-2 py-2.5 text-xs font-semibold text-[#0b1b3b] transition hover:bg-[#f7d470] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[240px]:mt-3.5 min-[240px]:px-3"
      >
        <span className="truncate">Invite Elite Tier</span>
      </button>
    </div>
  );
}
