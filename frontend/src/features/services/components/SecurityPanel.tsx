import { useState } from "react";
import {
  CheckCircle2,
  Fingerprint,
  KeyRound,
  LogOut,
  Monitor,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

const authenticationLogs = [
  {
    city: "Mumbai, IN",
    status: "Active Now",
    isActive: true,
    details: "Chrome on macOS • IP 103.21.58.12",
    icon: Monitor,
  },
  {
    city: "London, UK",
    status: "Oct 24, 18:30 GMT",
    isActive: false,
    details: "Safari iOS • Authenticated",
    icon: Smartphone,
  },
  {
    city: "Zurich, CH",
    status: "Oct 21, 09:15 CET",
    isActive: false,
    details: "Private Gateway • Authenticated",
    icon: KeyRound,
  },
];

export default function SecurityPanel() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  return (
    <aside className="space-y-4 rounded-3xl border border-slate-200 bg-white p-3.5 shadow-sm min-[280px]:p-4 sm:p-6">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-ink break-words sm:text-xl">
          Security &amp; Sovereign Protocol
        </h2>
        <p className="mt-1 text-xs text-slate-500 break-words min-[280px]:text-sm">
          Multi-layer credential defense.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-[#f8f9fc] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">Master Passkey</p>
          <span className="text-xs text-slate-400">Changed 42d ago</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 truncate text-base tracking-[3px] text-ink">
            ••••••••••••
          </p>
          <button
            type="button"
            className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-sm transition hover:bg-slate-50"
          >
            Update Master Key
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-[#f8f9fc] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">
              Two-Factor Auth (2FA)
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Hardware token active
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-label="Toggle two-factor authentication"
            aria-checked={twoFactorEnabled}
            onClick={() => setTwoFactorEnabled((enabled) => !enabled)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
              twoFactorEnabled ? "bg-navy-900" : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition ${
                twoFactorEnabled ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <ShieldCheck size={14} className="shrink-0" />
          <span>YubiKey Sovereign 5C NFC</span>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-[#f8f9fc] p-3.5 sm:p-4">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 min-[240px]:grid">
            <Fingerprint size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink break-words">Biometric Passkey</p>
            <p className="mt-0.5 text-xs text-slate-500 break-words">
              Apple Touch ID (MacBook Pro 16)
            </p>
          </div>
          <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
        </div>
      </div>

      <div className="pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-ink">
            Recent Authentication Log
          </h3>
          <span className="text-xs text-slate-400">Audited</span>
        </div>

        <div className="mt-3 space-y-2.5">
          {authenticationLogs.map((log) => {
            const Icon = log.icon;

            return (
              <div
                key={log.city}
                className="rounded-xl border border-slate-200/70 bg-[#f8f9fc] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p className="text-xs font-semibold text-ink">
                        {log.city}
                      </p>
                      <span
                        className={`text-xs ${
                          log.isActive
                            ? "font-semibold text-emerald-600"
                            : "text-slate-400"
                        }`}
                      >
                        {log.isActive ? `• ${log.status}` : log.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{log.details}</p>
                  </div>
                  <Icon size={15} className="mt-0.5 shrink-0 text-slate-500" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 transition hover:text-red-700"
      >
        <LogOut size={14} />
        Terminate all other active sessions
      </button>
    </aside>
  );
}