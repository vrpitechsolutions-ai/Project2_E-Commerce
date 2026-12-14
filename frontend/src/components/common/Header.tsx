import { Menu } from "lucide-react";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useAppStore } from "@/store/appStore";
import { getInitials } from "@/utils/formatters";

export function Header() {
  const user = useAuthStore((s) => s.user);
  const setMobileSidebarOpen = useAppStore((s) => s.setMobileSidebarOpen);

  const userName = user?.full_name ?? "Sovereign Patron";
  const initials = getInitials(userName);

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-[#c5c6cf]/50 bg-white/95 px-4 backdrop-blur sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="rounded-lg border border-[#c5c6cf] p-2 text-[#0b1c30] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-widest text-[#0b1c30]">
          AUREUS LUXE
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b1c30] text-[11px] font-bold text-[#ffdf9e]">
          {initials}
        </div>
        <div className="hidden leading-tight sm:block">
          <p className="text-xs font-bold text-[#0b1c30]">{userName}</p>
          <p className="text-[10px] text-[#7684a8]">
            {user?.role ? user.role.toUpperCase() : "Sovereign Patron"}
          </p>
        </div>
      </div>
    </header>
  );
}
