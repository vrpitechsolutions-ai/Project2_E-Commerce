import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../utils/constants";

const links = [
  { label: "Terms of Service", to: ROUTES.terms },
  { label: "Privacy Protocol", to: ROUTES.privacy },
  { label: "Compliance Status", to: ROUTES.compliance },
  { label: "RBI Disclosure", to: ROUTES.rbiDisclosure },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-2.5 sm:px-8">
        <nav
          aria-label="Legal"
          className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-slate-500 sm:gap-x-4 sm:text-xs">
          {links.map(({ label, to }, i) => (
            <Fragment key={label}>
              <Link
                to={to}
                className={`whitespace-nowrap transition-colors hover:text-ink ${
                  i === links.length - 1 ? "font-semibold text-slate-800" : ""
                }`}>
                {label}
              </Link>
              {i < links.length - 1 && (
                <span className="text-slate-300 select-none" aria-hidden="true"> ·</span>
              )}
            </Fragment>
          ))}
        </nav>
      </div>
    </footer>
  );}
