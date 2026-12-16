import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import Footer from "../../components/common/Footer";
import Header from "../../components/common/Header";
import HeroPanel from "./HeroPanel";
import { ROUTES } from "../../utils/constants";

interface AuthLayoutProps {
  active: "login" | "register";
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthLayout({
  active,
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  const tab = (key: AuthLayoutProps["active"], label: string, href: string) => (
    <Link
      to={href}
      className={`flex-1 rounded-full py-3.5 text-center text-sm font-semibold transition ${
        active === key
          ? "bg-ink text-white shadow"
          : "text-ink/80 hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="grid flex-1 grid-cols-1 lg:grid-cols-2">
        <HeroPanel />
        <section className="flex items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[560px] rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_20px_60px_-20px_rgba(15,31,68,0.15)] sm:p-14">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
            <div className="mt-9 flex gap-1 rounded-full border border-blue-100 bg-blue-50 p-1.5">
              {tab("login", "Login", ROUTES.login)}
              {tab("register", "Register", ROUTES.register)}
            </div>
            <div className="mt-8">{children}</div>
            <div className="mt-8 border-t border-slate-200 pt-6 text-center text-slate-600">
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-center">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>256-bit encrypted</span>
                </span>
                <span className="hidden sm:inline" aria-hidden="true">•</span>
                <span className="whitespace-nowrap">Secure payments</span>
                <span className="hidden sm:inline" aria-hidden="true">•</span>
                <span className="whitespace-nowrap">24/7 support</span>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}