import { useState } from "react";
import {
  LayoutDashboard,
  UserRound,
  Landmark,
  ArrowLeftRight,
  ChevronDown,
  CreditCard,
  Wallet,
  TrendingUp,
  ReceiptText,
  ChartNoAxesCombined,
  ShoppingBag,
  ShieldCheck,
  Headphones,
  Settings,
} from "lucide-react";

import { NavLink, useLocation } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";

interface SidebarNavProps {
  onNavigate?: () => void;
}

interface SidebarNavItem {
  label: string;
  to: string;
  icon: React.ElementType;
  end?: boolean;
  badge?: string;
  children?: { label: string; to: string; badge?: string }[];
}

const navItems: SidebarNavItem[] = [
  {
    label: "Dashboard",
    to: ROUTES.dashboard,
    icon: LayoutDashboard,
  },
  {
    label: "My Services",
    to: ROUTES.services,
    icon: UserRound,
  },
  {
    label: "Treasury",
    to: ROUTES.treasury,
    icon: Landmark,
  },
  {
    label: "Transfers",
    to: ROUTES.transfers,
    icon: ArrowLeftRight,
  },
  {
    label: "Cards",
    to: ROUTES.cards,
    icon: CreditCard,
  },
  {
    label: "Investments",
    to: ROUTES.investments,
    icon: TrendingUp,
  },
  {
    label: "Invoicing",
    to: ROUTES.invoicing,
    icon: ReceiptText,
  },
  {
    label: "Analytics",
    to: ROUTES.analytics,
    icon: ChartNoAxesCombined,
  },
  {
    label: "Buy Products",
    to: "/dashboard/buy-products",
    icon: ShoppingBag,
    children: [{ label: "OTT & Subscriptions", to: ROUTES.ott, badge: "OTT" }],
  },
  {
    label: "Compliance",
    to: ROUTES.dashboardCompliance,
    icon: ShieldCheck,
  },
   {
    label: "Chat & Calls",
    to: `${ROUTES.dashboard}/chat`,
    icon: Headphones,
  },
  {
    label: "Bank Accounts",
    to: `${ROUTES.dashboard}/bank-accounts`,
    icon: Wallet,
  },
  {
    label: "Settings",
    to: ROUTES.settings,
    icon: Settings,
  },
];

interface SidebarNavProps {
  onNavigate?: () => void;
}

export default function SidebarNav({
  onNavigate,
}: SidebarNavProps) {
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState<string | null>(() =>
    location.pathname === ROUTES.ott || location.pathname === "/dashboard/buy-products"
      ? "Buy Products"
      : null,
  );

  return (
    <nav aria-label="Sidebar navigation" className="mt-4 space-y-1">
      {navItems.map(({ label, to, icon: Icon, end, badge, children }) => {
        if (children?.length) {
          const isOpen = openMenu === label;
          const parentActive =
            location.pathname === to || children.some((c) => location.pathname === c.to);
          return (
            <div key={to}>
              <NavLink
                to={to}
                title={label}
                onClick={() => {
                  setOpenMenu(isOpen ? null : label);
                  onNavigate?.();
                }}
                className={`group flex items-center justify-center gap-3 overflow-hidden rounded-xl border px-2.5 py-2.5 text-base font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[240px]:justify-start min-[240px]:px-3.5 ${
                  parentActive
                    ? "border-white/10 bg-navy-800/90 font-semibold text-gold-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 transition-colors ${
                    parentActive ? "text-gold-400" : "text-slate-400 group-hover:text-gold-300/80"
                  }`}
                />
                <span className="hidden flex-1 truncate min-[240px]:inline">{label}</span>
                <ChevronDown
                  className={`hidden h-4 w-4 shrink-0 transition-transform min-[240px]:block ${
                    isOpen ? "rotate-180 text-gold-300" : "text-slate-400"
                  }`}
                />
              </NavLink>
              {isOpen && (
                <div className="mt-1 space-y-1 pl-9 pr-2">
                  {children.map((sub) => (
                    <NavLink
                      key={sub.to}
                      to={sub.to}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition ${
                          isActive
                            ? "bg-navy-800/90 font-semibold text-gold-300"
                            : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                        }`
                      }
                    >
                      <span className="truncate">{sub.label}</span>
                      {sub.badge && (
                        <span className="ml-2 rounded bg-gold-400 px-1.5 py-0.5 text-[10px] font-bold text-navy-950">
                          {sub.badge}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        }

        return (
        <NavLink
          key={to}
          to={to}
          end={end}
          title={label}
          onClick={onNavigate}
          className={({ isActive }) => {
            const active = isActive || (to === ROUTES.services && location.pathname === ROUTES.profile);
            return `group flex items-center justify-center gap-3 overflow-hidden rounded-xl border px-2.5 py-2.5 text-base font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[240px]:justify-start min-[240px]:px-3.5 ${
              active
                ? "border-white/10 bg-navy-800/90 font-semibold text-gold-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`;
          }}
        >
          {({ isActive }) => {
            const active = isActive || (to === ROUTES.services && location.pathname === ROUTES.profile);
            return (
              <>
                <Icon
                  className={`h-5 w-5 shrink-0 transition-colors ${
                    active ? "text-gold-400" : "text-slate-400 group-hover:text-gold-300/80"
                  }`}
                />
                <span className="hidden truncate min-[240px]:inline">{label}</span>
                {badge && (
                  <span className="ml-auto hidden rounded bg-gold-400 px-1.5 py-0.5 text-[10px] font-bold text-navy-950 min-[240px]:inline">
                    {badge}
                  </span>
                )}
              </>
            );
          }}
        </NavLink>
        );
      })}
    </nav>
  );
}
