import { Link, NavLink } from "react-router-dom";
import { Box, CircleHelp, Lock } from "lucide-react";
import { BRAND_NAME, ROUTES } from "../../utils/constants";

const navItems = [
  { label: "Support", to: ROUTES.support },
  { label: "Security", to: ROUTES.security },
  { label: "Privacy", to: ROUTES.privacy },
];

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="flex h-[60px] items-center justify-between gap-4 px-4 sm:px-10">
        <Link to={ROUTES.login} className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-gold-300">
            <Box className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight text-ink">{BRAND_NAME}</span>
        </Link>

        <nav aria-label="Primary" className="hidden h-full items-center gap-10 md:flex">
          {navItems.map(({ label, to }) => (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `flex h-full items-center border-b-2 text-base transition ${
                  isActive
                    ? "border-gold-700 font-semibold text-ink"
                    : "border-transparent font-medium text-slate-600 hover:text-ink"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            to={ROUTES.support}
            className="hidden rounded-full border border-slate-300 px-5 py-2.5 text-base font-semibold text-ink transition hover:bg-slate-50 sm:block"
          >
            Contact Concierge
          </Link>
          <Link to={ROUTES.support} aria-label="Help" className="text-ink transition hover:text-gold-700">
            <CircleHelp className="h-6 w-6" />
          </Link>
          <Link to={ROUTES.security} aria-label="Security" className="text-ink transition hover:text-gold-700">
            <Lock className="h-6 w-6" />
          </Link>
        </div>
      </div>
    </header>
  );
}
