import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Gem, Menu, MessageSquare, QrCode, Search } from "lucide-react";
import { ROUTES } from "../../utils/constants";

export default function TopNavbar({ onMenuClick }: { onMenuClick: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-8">
      <button aria-label="Open menu" className="lg:hidden" onClick={onMenuClick}>
        <Menu className="h-6 w-6" />
      </button>
      <Link to={ROUTES.dashboard} className="flex items-center gap-2">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-gold-300"><Gem className="h-5 w-5" /></div>
        <span className="hidden font-display text-xl font-bold sm:block">AUREUS</span>
      </Link>

      <label className="ml-2 hidden h-11 flex-1 items-center gap-2 rounded-full border border-slate-300 px-4 md:flex md:max-w-[240px]">
        <Search className="h-4 w-4 text-slate-500" />
        <input placeholder="Search services…" className="w-full bg-transparent text-sm outline-none" />
      </label>
      <button className="hidden h-11 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold xl:flex">
        <QrCode className="h-4 w-4" /> Scan QR
      </button>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm lg:flex">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Vault: <b>₹4,85,250.00</b>
        </div>
        <button aria-label="Notifications" className="relative grid h-11 w-11 place-items-center rounded-full border border-slate-200">
          <Bell className="h-5 w-5" />
          <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-red-500" />
        </button>
        <button aria-label="Messages" className="hidden h-11 w-11 place-items-center rounded-full border border-slate-200 sm:grid">
          <MessageSquare className="h-5 w-5" />
        </button>

        <div ref={ref} className="relative sm:border-l sm:border-slate-200 sm:pl-4">
          <button
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-3"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full bg-navy-800 font-semibold text-white">VS</span>
            <span className="hidden text-left text-sm leading-tight md:block">
              <span className="block font-semibold">Vikramaditya S.</span>
              <span className="block text-slate-500">Sovereign Patron</span>
            </span>
            <ChevronDown className={`hidden h-4 w-4 transition md:block ${menuOpen ? "rotate-180" : ""}`} />
          </button>

          {menuOpen && (
            <ul role="menu" className="absolute right-0 top-full mt-3 w-48 rounded-xl border border-slate-200 bg-white py-1 text-sm shadow-lg">
              {["Profile", "Account settings"].map((item) => (
                <li key={item}>
                  <button role="menuitem" onClick={() => setMenuOpen(false)} className="w-full px-4 py-2 text-left hover:bg-slate-50">{item}</button>
                </li>
              ))}
              <li className="border-t border-slate-200">
                <button role="menuitem" onClick={() => navigate(ROUTES.login)} className="w-full px-4 py-2 text-left text-red-600 hover:bg-slate-50">Logout</button>
              </li>
            </ul>
          )}
        </div>
      </div>
    </header>
  );
}
