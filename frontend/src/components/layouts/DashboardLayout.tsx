import { useEffect, useState, type ReactNode } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../features/auth/store/authStore";
import { useNotice } from "../../hooks/useNotice";
import { ROUTES } from "../../utils/constants";
import DashboardFooter, { type DashboardFooterProps } from "../common/DashboardFooter";
import Notice from "../ui/Notice";
import TopNavbar, { type TopNavbarProps } from "../common/TopNavbar";
import SovereignScannerModal from "../../features/dashboard/components/SovereignScannerModal";
import TopNavbar from "../common/TopNavbar";
import Sidebar from "./sidebar/Sidebar";

export interface DashboardOutletContext {
  setNavbarOverride: (override: Partial<TopNavbarProps> | null) => void;
  setFooterOverride: (override: Partial<DashboardFooterProps> | null) => void;
}

interface DashboardLayoutProps {
  children?: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navbarOverride, setNavbarOverride] = useState<Partial<TopNavbarProps> | null>(null);
  const [footerOverride, setFooterOverride] = useState<Partial<DashboardFooterProps> | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const { message, show } = useNotice();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  function handleLogout() {
    setUser(null);
    navigate(ROUTES.login);
  }

  return (
    <div className="flex min-h-dvh overflow-x-clip bg-[#f7f8fc] text-ink">
      <Sidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex w-full min-w-0 flex-1 flex-col">
        <TopNavbar
          userName={user?.name}
          onMenuClick={() => setMobileOpen((prev) => !prev)}
          onScanQR={() => setScannerOpen(true)}
          onNotifications={() => show("Notifications are coming soon.")}
          onMessages={() => show("Messages are coming soon.")}
          onLogout={handleLogout}
          {...(navbarOverride ?? {})}
        />
        <main className="min-w-0 flex-1 overflow-x-clip px-2 py-4 min-[240px]:px-3 min-[360px]:px-4 sm:px-6 sm:py-6">
          {children ?? (
            <Outlet
              context={
                {
                  setNavbarOverride,
                  setFooterOverride,
                } satisfies DashboardOutletContext
              }
            />
          )}
          {children ?? <Outlet context={{ openScanQR: () => setScannerOpen(true) }} />}
        </main>
        <DashboardFooter {...(footerOverride ?? {})} />
        <Notice message={message} />
        <SovereignScannerModal
          isOpen={scannerOpen}
          onClose={() => setScannerOpen(false)}
          userName={user?.name}
        />
      </div>
    </div>
  );
}
