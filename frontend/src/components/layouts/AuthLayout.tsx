import type { ReactNode } from "react";
import { Activity, HelpCircle, Lock, Shield, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/utils/constants";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9ff]">
      <header className="flex h-16 items-center justify-between border-b border-[#c5c6cf]/50 bg-white px-6 lg:px-10">
        <Link to={ROUTES.LOGIN} className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b1c30] text-xs font-bold text-[#ffdf9e]">
            A
          </div>
          <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-widest text-[#0b1c30]">
            AURA LUXE
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-xs font-medium text-[#45464e] md:flex">
          <span className="text-[#45464e]">Support</span>
          <span className="border-b-2 border-[#d4af5a] py-5 font-semibold text-[#0b1c30]">
            Security
          </span>
          <span className="text-[#45464e]">Privacy</span>
        </nav>

        <div className="flex items-center gap-3">
          <span className="rounded-full border border-[#c5c6cf] px-4 py-1.5 text-xs font-semibold text-[#0b1c30]">
            24/7 Concierge
          </span>
          <HelpCircle className="hidden h-4 w-4 text-[#7684a8] sm:block" />
          <Lock className="hidden h-4 w-4 text-[#7684a8] sm:block" />
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#000105] via-[#0b1c30] to-[#0b1b3a] p-12 text-white lg:col-span-6 lg:flex">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
            style={{ background: "radial-gradient(circle, #ffdf9e 0%, transparent 70%)" }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "repeating-radial-gradient(circle at 60% 45%, transparent 0, #ffdf9e 1px, transparent 22px)",
            }}
          />

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#ffdf9e]/30 bg-[#0b1b3a] text-sm font-bold text-[#ffdf9e]">
                A
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#c5c6cf]">
                  Institutional Grade
                </p>
                <p className="text-xs font-bold text-white">Global Gateway</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7684a8]/30 bg-[#0b1b3a]/80 px-3 py-1 text-[11px] font-medium text-[#c5c6cf]">
              <span className="h-2 w-2 rounded-full bg-[#34d399]" />
              Node 01 • Prime Live
            </span>
          </div>

          <div className="relative z-10 my-8">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#fdd275]">
              The Sovereign Financial Network
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-white">
              One platform for every payment
            </h2>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#c5c6cf]">
              Seamlessly orchestrating ultra-high-limit credit, international wealth
              transfers, and bespoke commercial commerce in one unified vault.
            </p>

            <div className="mt-8 max-w-md rounded-2xl border border-[#7684a8]/30 bg-gradient-to-br from-[#102442] to-[#081326] p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-widest text-[#c5c6cf]">
                  EMV 5410 SECURE
                </span>
                <span className="text-xs font-bold tracking-widest text-[#ffdf9e]">
                  SOVEREIGN BLACK
                </span>
              </div>
              <div className="mt-6 flex items-center gap-4">
                <div className="h-7 w-10 rounded-md bg-gradient-to-br from-[#ffdf9e] to-[#c99e3f]" />
                <span className="font-[family-name:var(--font-mono)] text-sm tracking-widest text-white">
                  •••• 8829
                </span>
              </div>
              <div className="mt-6 flex items-end justify-between text-[10px]">
                <div>
                  <p className="text-[#7684a8]">AUTHORIZED MEMBER</p>
                  <p className="mt-0.5 font-semibold tracking-wider text-white">
                    SOVEREIGN PATRON
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[#7684a8]">PORTFOLIO TIER</p>
                  <p className="mt-0.5 font-semibold tracking-wider text-[#ffdf9e]">
                    PRIVATE CLIENT
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-[#7684a8]/25 bg-[#0b1b3a]/60 px-3 py-2.5 text-[10px] text-[#c5c6cf]">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#ffdf9e]" />
              <span>256-Bit Bank-Grade Encryption</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#7684a8]/25 bg-[#0b1b3a]/60 px-3 py-2.5 text-[10px] text-[#c5c6cf]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#ffdf9e]" />
              <span>RBI Compliant Architecture</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#7684a8]/25 bg-[#0b1b3a]/60 px-3 py-2.5 text-[10px] text-[#c5c6cf]">
              <Activity className="h-3.5 w-3.5 shrink-0 text-[#ffdf9e]" />
              <span>24/7 Fraud Monitoring</span>
            </div>
          </div>
        </aside>

        <main className="flex items-center justify-center p-6 sm:p-12 lg:col-span-6">
          <div className="w-full max-w-md rounded-3xl border border-[#c5c6cf]/50 bg-white p-8 shadow-xl">
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#0b1c30]">
              {title}
            </h1>
            <p className="mt-1 text-xs text-[#7684a8]">{subtitle}</p>

            <div className="mt-6">{children}</div>

            <div className="mt-6 border-t border-[#eff4ff] pt-4 text-center text-[10px] text-[#7684a8]">
              <p className="flex items-center justify-center gap-1.5">
                <Shield className="h-3 w-3" />
                256-bit encrypted • Secure payments • 24/7 support
              </p>
              <p className="mt-1">Terms of Service • Privacy Policy</p>
            </div>
          </div>
        </main>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c5c6cf]/50 bg-white px-6 py-3 text-[10px] text-[#7684a8] lg:px-10">
        <span>256-BIT ENCRYPTION • SECURE PAYMENTS • 24/7 SUPPORT</span>
        <div className="flex gap-4">
          <span>Terms of Service</span>
          <span>Privacy Protocol</span>
          <span>Compliance Status</span>
          <span className="font-semibold text-[#0b1c30]">RBI Disclosure</span>
        </div>
      </footer>
    </div>
  );
}
