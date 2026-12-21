import { useState } from "react";
import {
    ShieldCheck,
    Fingerprint,
    Smartphone,
    Monitor,
    KeyRound,
    CheckCircle2,
    XCircle,
} from "lucide-react";

const authenticationLogs = [
    {
        city: "Mumbai, IN",
        status: "Active Now",
        device: "Chrome on macOS",
        ip: "103.21.58.12",
        icon: Monitor,
    },
    {
        city: "London, UK",
        status: "Oct 24, 18:30 GMT",
        device: "Safari iOS • Authenticated",
        ip: "",
        icon: Smartphone,
    },
    {
        city: "Zurich, CH",
        status: "Oct 21, 09:15 CET",
        device: "Private Gateway • Authenticated",
        ip: "",
        icon: KeyRound,
    },
];

export default function SecurityPanel() {
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

    return (
        <aside className="space-y-4 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
            <div>
                <h2 className="text-sm font-bold text-slate-900">
                    Security & Sovereign Protocol
                </h2>
                <p className="mt-1 text-[10px] text-slate-500">
                    Multi-layer credential defense.
                </p>
            </div>

            <div className="rounded-lg border border-slate-100 bg-[#f8f9fc] p-3">
                <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-slate-700">
                            Master Passkey
                        </p>
                        <p className="mt-2 text-sm tracking-[3px] text-slate-800">
                            ••••••••••••
                        </p>
                        <p className="mt-1 text-[9px] text-slate-400">
                            Changed 42d ago
                        </p>
                    </div>
                    <button
                        type="button"
                        className="shrink-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-[9px] font-semibold text-slate-700"
                    >
                        Update
                        <br />
                        Master Key
                    </button>
                </div>
            </div>

            <div className="rounded-lg border border-slate-100 bg-[#f8f9fc] p-3">
                <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-slate-700">
                            Two-Factor Auth (2FA)
                        </p>
                        <p className="mt-1 text-[9px] text-slate-500">
                            Hardware token active
                        </p>
                    </div>

                    <button
                        type="button"
                        role="switch"
                        aria-checked={twoFactorEnabled}
                        onClick={() => setTwoFactorEnabled((enabled) => !enabled)}
                        className={`relative h-5 w-10 shrink-0 rounded-full transition ${twoFactorEnabled ? "bg-[#102343]" : "bg-slate-300"
                            }`}
                    >
                        <span
                            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${twoFactorEnabled ? "left-[22px]" : "left-0.5"
                                }`}
                        />
                    </button>
                </div>

                <p className="mt-2 flex items-center gap-1 text-[9px] text-emerald-700">
                    <ShieldCheck size={11} />
                    YubiKey Sovereign
                </p>
                <p className="ml-4 text-[9px] text-emerald-700">5C NFC</p>
            </div>

            <div className="rounded-lg border border-slate-100 bg-[#f8f9fc] p-3">
                <div className="flex items-center gap-3">
                    <Fingerprint size={23} className="shrink-0 text-slate-500" />
                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold text-slate-700">
                            Biometric Passkey
                        </p>
                        <p className="mt-1 text-[9px] text-slate-500">
                            Apple Touch ID
                            <br />
                            (MacBook Pro 16)
                        </p>
                    </div>
                    <CheckCircle2 size={13} className="shrink-0 text-emerald-600" />
                </div>
            </div>

            <div>
                <div className="flex items-center justify-between">
                    <h3 className="text-[11px] font-bold text-slate-800">
                        Recent Authentication Log
                    </h3>
                    <span className="text-[9px] text-slate-400">Audited</span>
                </div>

                <div className="mt-2 space-y-2">
                    {authenticationLogs.map((log) => {
                        const Icon = log.icon;

                        return (
                            <div
                                key={log.city}
                                className="rounded-lg bg-[#f5f7fb] p-3"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-700">
                                            {log.city}
                                            {log.city === "Mumbai, IN" && (
                                                <span className="ml-1 text-emerald-600">
                                                    • {log.status}
                                                </span>
                                            )}
                                        </p>
                                        {log.city !== "Mumbai, IN" && (
                                            <p className="mt-1 text-[9px] text-slate-400">
                                                {log.status}
                                            </p>
                                        )}
                                        <p className="mt-1 text-[9px] text-slate-500">
                                            {log.device}
                                        </p>
                                        {log.ip && (
                                            <p className="mt-1 text-[9px] text-slate-400">
                                                IP {log.ip}
                                            </p>
                                        )}
                                    </div>
                                    <Icon size={13} className="shrink-0 text-slate-500" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <button
                type="button"
                className="flex items-center gap-1 text-[9px] font-semibold text-red-600 hover:text-red-700"
            >
                <XCircle size={12} />
                Terminate all other active sessions
            </button>
        </aside>
    );
}