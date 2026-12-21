import { LogOut } from "lucide-react";

interface SidebarLogoutProps {
  onLogout: () => void;
}

export default function SidebarLogout({ onLogout }: SidebarLogoutProps) {
  return (
    <div className="mt-3 border-t border-white/10 pt-2.5">
      <button
        type="button"
        onClick={onLogout}
        title="Logout"
        aria-label="Logout"
        className="group flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl px-2.5 py-2.5 text-base font-medium text-slate-400 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[240px]:justify-start min-[240px]:px-3.5"
      >
        <LogOut className="h-5 w-5 shrink-0 text-slate-400 transition-colors group-hover:text-gold-300/80" />
        <span className="hidden truncate min-[240px]:inline">Logout</span>
      </button>
    </div>
  );
}
