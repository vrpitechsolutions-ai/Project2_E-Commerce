import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, BarChart3, CreditCard, FileText, Landmark, LayoutDashboard, LogOut, Settings,
  ShieldCheck, Shield, TrendingUp, ArrowLeftRight, X, Crown,
} from "lucide-react";
import { ROUTES } from "../../utils/constants";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Treasury", icon: Landmark },
  { label: "Transfers", icon: ArrowLeftRight },
  { label: "Cards", icon: CreditCard },
  { label: "Investments", icon: TrendingUp },
  { label: "Invoicing", icon: FileText },
  { label: "Analytics", icon: BarChart3 },
  { label: "Compliance", icon: ShieldCheck },
  { label: "Settings", icon: Settings },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const [active, setActive] = useState("Dashboard");
  const [invited, setInvited] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy-950 p-5 text-white transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between rounded-2xl bg-navy-800 p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400 text-ink">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">Aureus Reserve</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">● Private tier #8821</p>
            </div>
          </div>
          <button aria-label="Close menu" className="lg:hidden" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => {
                setActive(label);
                onClose();
              }}
              className={`flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left font-medium transition ${
                active === label ? "bg-navy-700 text-white" : "text-slate-300 hover:bg-navy-800"
              }`}
            >
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </nav>

        <div className="mt-4 rounded-2xl border border-white/10 bg-navy-900 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-semibold"><Crown className="h-4 w-4 text-gold-300" /> Elite Club</span>
            <span className="rounded-md bg-navy-700 px-2 py-0.5 text-xs font-semibold text-gold-300">Earn ₹500</span>
          </div>
          <p className="mt-2 text-slate-400">Invite accredited partners to Aureus Reserve Tier.</p>
          <button
            onClick={() => setInvited(true)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-navy-700 py-2.5 font-semibold text-gold-300 hover:bg-navy-800"
          >
            {invited ? "Invitation link copied" : <>Invite Elite Tier <ArrowRight className="h-4 w-4" /></>}
          </button>
        </div>

        <button onClick={() => navigate(ROUTES.login)} className="mt-4 flex items-center gap-4 px-4 py-3 text-slate-300 hover:text-white">
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </aside>
    </>
  );
}
