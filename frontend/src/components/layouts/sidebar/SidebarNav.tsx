import {
  ArrowRightLeft,
  ChartNoAxesCombined,
  CreditCard,
  Landmark,
  LayoutGrid,
  ReceiptText,
  Settings,
  ShieldCheck,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
  Headphones,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";

interface SidebarNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

const navItems: SidebarNavItem[] = [
  { label: "Dashboard", to: ROUTES.dashboard, icon: LayoutGrid, end: true },
  { label: "My Services", to: ROUTES.services, icon: Wallet },
  { label: "Treasury", to: ROUTES.treasury, icon: Landmark },
  { label: "Transfers", to: ROUTES.transfers, icon: ArrowRightLeft },
  { label: "My Services", to: ROUTES.services, icon: Wallet },
  { label: "Treasury", to: ROUTES.treasury, icon: Landmark },
  { label: "Transfers", to: ROUTES.flights, icon: ArrowRightLeft },
  { label: "Cards", to: ROUTES.cards, icon: CreditCard },
  { label: "Investments", to: ROUTES.investments, icon: TrendingUp },
  { label: "Invoicing", to: ROUTES.invoicing, icon: ReceiptText },
  { label: "Analytics", to: ROUTES.analytics, icon: ChartNoAxesCombined },
  { label: "Compliance", to: ROUTES.dashboardCompliance, icon: ShieldCheck },
  { label: "Support Ledger", to: `${ROUTES.dashboard}/support-ledger`,icon:Headphones },
  { label: "Settings", to: ROUTES.settings, icon: Settings },
];

interface SidebarNavProps {
  onNavigate?: () => void;
}

export default function SidebarNav({ onNavigate }: SidebarNavProps) {
  const { pathname } = useLocation();

  return (
    <nav aria-label="Sidebar navigation" className="mt-4 space-y-1">
      {navItems.map(({ label, to, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          title={label}
          onClick={onNavigate}
          className={({ isActive }) => {
            const active = isActive || (to === ROUTES.services && pathname === ROUTES.profile);
            return `group flex items-center justify-center gap-3 overflow-hidden rounded-xl border px-2.5 py-2.5 text-base font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[240px]:justify-start min-[240px]:px-3.5 ${
              active
                ? "border-white/10 bg-navy-800/90 font-semibold text-gold-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`;
          }}
        >
          {({ isActive }) => (
            <>
              <Icon
                className={`h-5 w-5 shrink-0 transition-colors ${
                  isActive ? "text-gold-400" : "text-slate-400 group-hover:text-gold-300/80"
                }`}
              />
              <span className="hidden truncate min-[240px]:inline">{label}</span>
            </>
          )}
          className={({ isActive }) => {
            const active = isActive || (to === ROUTES.services && pathname === ROUTES.profile);
            return `group flex items-center justify-center gap-3 overflow-hidden rounded-xl border px-2.5 py-2.5 text-base font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[240px]:justify-start min-[240px]:px-3.5 ${
              active
                ? "border-white/10 bg-navy-800/90 font-semibold text-gold-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`;
          }}
        >
          {({ isActive }) => {
            const active = isActive || (to === ROUTES.services && pathname === ROUTES.profile);
            return (
              <>
                <Icon
                  className={`h-5 w-5 shrink-0 transition-colors ${
                    active ? "text-gold-400" : "text-slate-400 group-hover:text-gold-300/80"
                  }`}
                />
                <span className="hidden truncate min-[240px]:inline">{label}</span>
              </>
            );
          }}
        </NavLink>
      ))}
    </nav>
  );
}
