import { LogIn, LogOut, ShieldCheck, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useAppStore } from "@/store/appStore";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/helpers";

const NAV_ITEMS = [{ label: "Sign In", path: ROUTES.LOGIN, icon: LogIn }] as const;

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const mobileSidebarOpen = useAppStore((s) => s.mobileSidebarOpen);
  const setMobileSidebarOpen = useAppStore((s) => s.setMobileSidebarOpen);
  const clearSession = useAuthStore((s) => s.clearSession);

  function handleLogout() {
    clearSession();
    setMobileSidebarOpen(false);
    navigate(ROUTES.LOGIN, { replace: true });
  }

  return (
    <>
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#000105]/60 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col overflow-hidden bg-[#0b1c30] text-[#f8f9ff] transition-transform duration-200 lg:translate-x-0",
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#7684a8]/20 px-5">
          <Link to={ROUTES.LOGIN} className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#ffdf9e] to-[#d4af5a] text-sm font-bold text-[#0b1c30]">
              A
            </div>
            <div>
              <p className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                Aureus Reserve
              </p>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#ffdf9e]">
                • Private Tier #8821
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#c5c6cf] hover:bg-[#0b1b3a] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-medium transition",
                  isActive
                    ? "border border-[#ffdf9e]/25 bg-[#152a4a] text-[#ffdf9e] shadow-sm"
                    : "text-[#c5c6cf] hover:bg-[#0b1b3a]/70 hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-[#ffdf9e]" : "text-[#7684a8]"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-[#7684a8]/20 bg-[#0b1c30] p-3.5">
          <div className="rounded-xl border border-[#7684a8]/25 bg-[#102442] p-3 text-[11px] text-[#c5c6cf]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#ffdf9e]">
              <ShieldCheck className="h-3.5 w-3.5" />
              JWT Auth Active
            </span>
            <p className="mt-1 text-[10px]">Day 01 Login &amp; Session Guard</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 flex w-full items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium text-[#c5c6cf] hover:bg-[#0b1b3a] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
