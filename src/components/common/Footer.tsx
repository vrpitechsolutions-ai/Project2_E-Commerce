import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";
import { ROUTES } from "../../utils/constants";

const links = [
  { label: "Terms of Service", to: ROUTES.terms },
  { label: "Privacy Protocol", to: ROUTES.privacy },
  { label: "Compliance Status", to: ROUTES.compliance },
  { label: "RBI Disclosure", to: ROUTES.rbiDisclosure },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="flex flex-col items-center justify-between gap-3 px-4 py-4 text-xs font-medium uppercase tracking-wider text-slate-600 sm:px-10 lg:flex-row">
        <p className="flex items-center gap-2 text-center">
          <BadgeCheck className="h-4 w-4 shrink-0 text-gold-700" />
          256-bit encryption • Secure payments • 24/7 support
        </p>

        <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-8 gap-y-2">
          {links.map(({ label, to }, i) => (
            <Link
              key={label}
              to={to}
              className={`transition hover:text-ink ${i === links.length - 1 ? "font-bold text-ink" : ""}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
