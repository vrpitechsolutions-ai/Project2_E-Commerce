import { Nfc, ShieldCheck, Shield, Radar } from "lucide-react";

const badges = [
  { icon: Shield, text: "256-Bit Bank-Grade Encryption" },
  { icon: ShieldCheck, text: "RBI Compliant Architecture" },
  { icon: Radar, text: "24/7 Fraud Monitoring" },
];


//updating heropanel
export default function HeroPanel() {
  return (
    <section className="relative flex flex-col overflow-hidden bg-navy-900 px-6 py-10 text-white sm:px-12 lg:min-h-screen lg:px-[100px] lg:py-[100px]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.12),transparent_45%)]" />
      <div className="relative mx-auto w-full max-w-[800px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-xl border border-white/15 bg-white/10 font-display text-3xl font-bold text-gold-300">
              A
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[0.2em] text-gold-300">INSTITUTIONAL GRADE</p>
              <p className="text-lg font-semibold">Global Gateway</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white/90">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Node 01 • Prime Live
          </div>
        </div>

        <p className="mt-3 text-sm font-semibold tracking-[0.2em] text-gold-400">
          THE SOVEREIGN FINANCIAL NETWORK
        </p>

        <h1 className="mt-6 font-display text-white font-semibold  text-4xl leading-[1.1] tracking-tight sm:text-5xl">
          One platform for every payment
        </h1>

        <p className="mt-8 max-w-[760px] text-xl leading-relaxed text-white/75">
          Seamlessly orchestrating ultra-high-limit credit, international wealth transfers, and
          bespoke commercial commerce in one unified vault.
        </p>


        <div className="mt-10 rounded-3xl border border-white/10 bg-navy-950/60 p-8 shadow-2xl backdrop-blur">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-gold-300">
              <Nfc className="h-8 w-8" />
              <span className="font-semibold tracking-[0.18em] text-white/85">EMV 5410 SECURE</span>
            </div>
            <span className="text-2xl font-bold tracking-wide text-gold-300">SOVEREIGN BLACK</span>
          </div>

          <div className="mt-8 flex items-center gap-5">
            <div className="h-14 w-16 rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 shadow-inner" />
            <span className="text-xl tracking-[0.3em] text-white/80">•••• 8829</span>
          </div>

          <div className="mt-10 flex items-end justify-between">
            <div>
              <p className="text-xs tracking-[0.15em] text-white/50">AUTHORIZED MEMBER</p>
              <p className="mt-1 text-xl font-semibold tracking-wide">VIKRAMADITYA S.</p>
            </div>
            <div className="text-right">
              <p className="text-xs tracking-[0.15em] text-white/50">PORTFOLIO TIER</p>
              <p className="mt-1 text-xl font-semibold tracking-wide text-gold-300">PRIVATE CLIENT</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {badges.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white/85"
            >
              <Icon className="h-6 w-6 shrink-0 text-gold-300" />
              <span className="text-lg leading-snug">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}