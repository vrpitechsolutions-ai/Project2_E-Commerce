import { ShieldCheck } from "lucide-react";
import { ArrowRight, Sparkle } from "lucide-react";
import { ROUTES } from "../../../utils/constants";
import { useNavigate } from "react-router-dom";

interface SidebarEliteCardProps {
  onInvite?: () => void;
}


export default function SidebarEliteCard({ onInvite }: SidebarEliteCardProps) {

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
}
