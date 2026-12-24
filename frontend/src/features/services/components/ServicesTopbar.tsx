import {
    Search,
    QrCode,
    Bell,
    Headphones,
    ChevronDown,
    Menu,
} from "lucide-react";
import { useAuthStore } from "../../auth/store/authStore";

interface ServicesTopbarProps {
    onMenuClick?: () => void;
}

export default function ServicesTopbar({ onMenuClick }: ServicesTopbarProps) {
    return (
        <header className="flex min-h-[64px] items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
            <div className="flex items-center gap-2">
                {onMenuClick && (
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Open menu"
                        className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 lg:hidden"
                    >
                        <Menu size={20} />
                    </button>
                )}
                <div className="text-sm font-bold tracking-wide text-slate-800">
                    AUREUS
                </div>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
                <div className="hidden h-9 w-full max-w-[270px] items-center gap-2 rounded-full border border-slate-200 bg-[#f8f9fc] px-3 md:flex">
                    <Search size={14} className="shrink-0 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search credentials, vault keys..."
                        className="w-full min-w-0 bg-transparent text-[11px] outline-none placeholder:text-slate-400"
                    />
                    <span className="shrink-0 rounded bg-slate-200 px-1.5 py-0.5 text-[9px] text-slate-500">
                        ⌘K
                    </span>
                </div>

                <button
                    type="button"
                    aria-label="Scan QR"
                    className="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 px-2.5 text-[10px] font-semibold text-slate-700 sm:h-9 sm:gap-2 sm:px-3"
                >
                    <QrCode size={15} />
                    <span className="hidden sm:inline">Scan QR</span>
                </button>

                <div className="hidden shrink-0 whitespace-nowrap rounded-full border border-[#d8bd72] bg-[#fffdf5] px-2.5 py-1.5 text-[10px] font-bold text-slate-800 min-[360px]:block sm:px-3 sm:py-2">
                    ₹ 4,85,250.00
                </div>

                <button
                    type="button"
                    aria-label="Notifications"
                    className="relative shrink-0 rounded-full p-2 text-slate-600"
                >
                    <Bell size={16} />
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </button>

                <button
                    type="button"
                    aria-label="Support"
                    className="hidden shrink-0 rounded-full p-2 text-slate-600 sm:inline-flex"
                >
                    <Headphones size={16} />
                </button>

                <div className="flex shrink-0 items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#263b5b] text-[10px] font-bold text-white">
                        VS
                    </div>
                    <div className="hidden sm:block">
                        <p className="text-[10px] font-semibold text-slate-800">
                            Vikramaditya S.
                        {(useAuthStore.getState().user?.name || "M").trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                    </div>
                    <div className="hidden sm:block">
                        <p className="text-[10px] font-semibold text-slate-800">
                            {useAuthStore.getState().user?.name || "Member"}
                        </p>
                        <p className="text-[9px] text-emerald-600">
                            Accredited Sovereign
                        </p>
                    </div>
                    <ChevronDown size={12} className="hidden text-slate-500 sm:block" />
                </div>
            </div>
        </header>
    );
}