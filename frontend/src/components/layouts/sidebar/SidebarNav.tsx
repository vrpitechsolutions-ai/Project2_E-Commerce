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
import { NavLink } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";

interface SidebarNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

const navItems: SidebarNavItem[] = [
  { label: "Dashboard", to: ROUTES.dashboard, icon: LayoutGrid, end: true },

import {
  LayoutDashboard,
  UserRound,
  Landmark,
  ArrowLeftRight,
  CreditCard,
  TrendingUp,
  ReceiptText,
  ChartNoAxesCombined,
  ShoppingBag,
  ShieldCheck,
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
  },
  {
    label: "Compliance",
    to: ROUTES.dashboardCompliance,
    icon: ShieldCheck,
  },
  {
    label: "Settings",
    to: ROUTES.settings,
    icon: Settings,
  },
  { label: "Dashboard", to: ROUTES.dashboard, icon: LayoutGrid, end: true },
  { label: "My Services", to: ROUTES.services, icon: Wallet },
  { label: "Treasury", to: ROUTES.treasury, icon: Landmark },
  { label: "Transfers", to: ROUTES.transfers, icon: ArrowRightLeft },
  { label: "Cards", to: ROUTES.cards, icon: CreditCard },
  { label: "Investments", to: ROUTES.investments, icon: TrendingUp },
  { label: "Invoicing", to: ROUTES.invoicing, icon: ReceiptText },
  { label: "Analytics", to: ROUTES.analytics, icon: ChartNoAxesCombined },
  { label: "Compliance", to: ROUTES.dashboardCompliance, icon: ShieldCheck },
  { label: "Bank Accounts", to: `${ROUTES.dashboard}/bank-accounts`, icon: Wallet },
  { label: "Settings", to: ROUTES.settings, icon: Settings },
];

interface SidebarNavProps {
  onNavigate?: () => void;
}

export default function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label="Sidebar navigation" className="mt-4 space-y-1">
      {navItems.map(({ label, to, icon: Icon, end }) => (
  { label: "Buy Products", to: ROUTES.ott, icon: ShoppingBag, badge: "OTT" },
  { label: "Support Ledger", to: `${ROUTES.dashboard}/support-ledger`,icon:Headphones },
  { label: "Buy Products", to: `${ROUTES.dashboard}/ott`, icon: ShoppingBag, badge: "OTT" },
  { label: "Settings", to: ROUTES.settings, icon: Settings },
];

export default function SidebarNav({
  onNavigate,
}: SidebarNavProps) {
  const location = useLocation();

  return (
    <nav className="flex flex-col gap-1 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;

        const isDashboard =
          item.to === ROUTES.dashboard;

        const isActive = isDashboard
          ? location.pathname === ROUTES.dashboard
          : location.pathname === item.to ||
            location.pathname.startsWith(`${item.to}/`);

        return (
          <NavLink
            key={item.label}
            to={item.to}
            end={isDashboard}
            onClick={onNavigate}
            className={({ isActive: routeActive }) =>
              `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                isActive || routeActive
                  ? "bg-[#17243a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#17243a]"
              }`
            }
          >
            <Icon
              size={19}
              strokeWidth={1.8}
              className="shrink-0"
            />

            <span>{item.label}</span>
          </NavLink>
        );
      })}
    <nav aria-label="Sidebar navigation" className="mt-4 space-y-1">
      {navItems.map(({ label, to, icon: Icon, end, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          title={label}
          onClick={onNavigate}
          className={({ isActive }) =>
            `group flex items-center justify-center gap-3 overflow-hidden rounded-xl border px-2.5 py-2.5 text-base font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[240px]:justify-start min-[240px]:px-3.5 ${
              isActive
                ? "border-white/10 bg-navy-800/90 font-semibold text-gold-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`
          }
        >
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
                {badge && (
                  <span className="ml-auto hidden rounded bg-gold-400 px-1.5 py-0.5 text-[10px] font-bold text-navy-950 min-[240px]:inline">
                    {badge}
                  </span>
                )}
              </>
            );
          }}
          {({ isActive }) => (
            <>
              <Icon
                className={`h-5 w-5 shrink-0 transition-colors ${
                  isActive ? "text-gold-400" : "text-slate-400 group-hover:text-gold-300/80"
                }`}
              />
              <span className="hidden truncate min-[240px]:inline">{label}</span>
              <span className="hidden flex-1 truncate min-[240px]:inline">{label}</span>
              {badge && (
                <span className="hidden shrink-0 rounded border border-gold-400/50 bg-gold-400/15 px-1.5 py-0.5 text-[10px] font-bold text-gold-300 min-[240px]:inline-block">
                  {badge}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
}
