import { Shield, X } from "lucide-react";

interface SidebarBrandCardProps {
  onClose?: () => void;
}

export default function SidebarBrandCard({ onClose }: SidebarBrandCardProps) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-2 overflow-hidden rounded-2xl border border-white/10 bg-navy-900/90 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] min-[240px]:flex-row min-[240px]:justify-between min-[240px]:px-3 min-[240px]:py-3">
      <div className="flex min-w-0 items-center gap-2.5 min-[240px]:flex-1">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-gold-300 via-gold-400 to-gold-500 text-navy-950 shadow-sm">
          <Shield className="h-5 w-5 fill-navy-950" strokeWidth={2} />
        </div>
        <div className="hidden min-w-0 flex-1 min-[240px]:block">
          <p className="truncate font-display text-base font-semibold leading-tight tracking-tight text-white">
            Aureus Reserve
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-slate-400">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
            <span className="truncate">PRIVATE TIER #8821</span>
          </p>
        </div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
