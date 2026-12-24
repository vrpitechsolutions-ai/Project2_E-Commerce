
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
    </nav>
  );
}
