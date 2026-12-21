import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../features/auth/store/authStore";
import { ROUTES } from "../../../utils/constants";
import SidebarBrandCard from "./SidebarBrandCard";
import SidebarEliteCard from "./SidebarEliteCard";
import SidebarLogout from "./SidebarLogout";
import SidebarNav from "./SidebarNav";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  function handleLogout() {
    setUser(null);
    onClose();
    navigate(ROUTES.login);
  }

  function handleInvite() {
    onClose();
  }

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-sm transition-opacity lg:hidden"
        />
      )}

      <aside
        aria-label="Primary sidebar"
        className={`sidebar-scroll fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(296px,100vw)] shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-navy-800/80 bg-navy-950 bg-[radial-gradient(ellipse_at_top,rgba(30,51,102,0.38),transparent_60%)] px-2.5 py-4 font-sans text-white transition-transform duration-300 ease-out min-[240px]:px-3.5 lg:sticky lg:top-0 lg:z-auto lg:w-[272px] lg:translate-x-0 ${
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <SidebarBrandCard onClose={onClose} />
        <SidebarNav onNavigate={onClose} />
        <div className="mt-auto pt-4">
          <SidebarEliteCard onInvite={handleInvite} />
          <SidebarLogout onLogout={handleLogout} />
        </div>
      </aside>
    </>
  );
}
