import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Gem, LogOut, Menu, MessageSquare, QrCode, Search, Shield, X } from "lucide-react";
import { navItems } from "../../features/dashboard/services/DashboardData";
import { ROUTES } from "../../utils/constants";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("Dashboard");
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-[#f7f8fc] text-ink lg:flex">
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy-950 p-5 text-white transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between rounded-2xl bg-navy-800 p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400 text-ink"><Shield className="h-5 w-5" /></div>
            <div>
              <p className="font-display text-lg font-semibold">Aureus Reserve</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">● Private tier #8821</p>
            </div>
          </div>
          <button aria-label="Close menu" className="lg:hidden" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
        </div>

        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => { setActive(label); setOpen(false); }}
              className={`flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left font-medium transition ${
                active === label ? "bg-navy-700 text-white" : "text-slate-300 hover:bg-navy-800"
              }`}
            >
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </nav>

        <button onClick={() => navigate(ROUTES.login)} className="mt-4 flex items-center gap-4 px-4 py-3 text-slate-300 hover:text-white">
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-8">
          <button aria-label="Open menu" className="lg:hidden" onClick={() => setOpen(true)}><Menu className="h-6 w-6" /></button>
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
              <Bell className="h-5 w-5" /><span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-red-500" />
            </button>
            <button aria-label="Messages" className="hidden h-11 w-11 place-items-center rounded-full border border-slate-200 sm:grid">
              <MessageSquare className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-3 sm:border-l sm:border-slate-200 sm:pl-4">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-navy-800 font-semibold text-white">VS</div>
              <div className="hidden text-sm leading-tight md:block">
                <p className="font-semibold">Vikramaditya S.</p>
                <p className="text-slate-500">Sovereign Patron</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 md:block" />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8">{children}</main>

        <footer className="flex flex-col gap-2 border-t border-slate-200 px-4 py-4 text-xs uppercase tracking-wider text-slate-500 sm:px-8 md:flex-row md:justify-between">
          <p>256-bit encryption • Secure payments • 24/7 concierge support</p>
          <p>RBI licensed custodian partner • Aura reserve disclosures</p>
        </footer>
      </div>
    </div>
  );
}
