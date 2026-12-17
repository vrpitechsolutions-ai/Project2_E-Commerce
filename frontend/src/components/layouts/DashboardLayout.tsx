import { useState, type ReactNode } from "react";
import DashboardFooter from "../common/DashboardFooter";
import Sidebar from "../common/Sidebar";
import TopNavbar from "../common/TopNavbar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[#f7f8fc] text-ink lg:flex">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar onMenuClick={() => setMenuOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-8">{children}</main>
        <DashboardFooter />
      </div>
    </div>
  );
}
