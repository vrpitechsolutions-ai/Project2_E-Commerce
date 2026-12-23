import { Link, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Landmark,
    ShoppingBag,
    Wallet,
    Gift,
    LockKeyhole,
    MessageCircle,
    Settings,
    LogOut,
    ShieldCheck,
    X,
} from "lucide-react";
import { useAuthStore } from "../../auth/store/authStore";
import { ROUTES } from "../../../utils/constants";

const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard, to: ROUTES.dashboard },
    { label: "My Services", icon: Wallet, active: true },
    { label: "Bank Account", icon: Landmark },
    { label: "Buy Products", icon: ShoppingBag },
    { label: "Financial Services", icon: Wallet },
    { label: "Gift Cards", icon: Gift },
    { label: "E-Locker", icon: LockKeyhole },
    { label: "Chat & Calls", icon: MessageCircle },
    { label: "Settings", icon: Settings },
];

interface ServicesSidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

export default function ServicesSidebar({ isOpen = false, onClose }: ServicesSidebarProps) {
    const navigate = useNavigate();
    const setUser = useAuthStore((s) => s.setUser);

    function handleLogout() {
        setUser(null);
        onClose?.();
        navigate(ROUTES.login);
    }

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[230px] shrink-0 flex-col overflow-y-auto bg-[#0c1d3a] text-white transition-transform duration-200 ease-in-out lg:static lg:min-h-screen lg:translate-x-0 ${
                    isOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex h-[70px] shrink-0 items-center justify-between gap-2 border-b border-white/10 px-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d4b45e] text-[#d4b45e]">
                            <Landmark size={18} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold">Aureus Reserve</p>
                            <p className="text-[10px] text-[#d4b45e]">Private Tier #8821</p>
                        </div>
                    </div>
                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close sidebar"
                            className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

            <nav className="mt-5 space-y-1 px-3">
                {menuItems.map(({ label, icon: Icon, active, to }) => {
                    const className = `flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-xs transition ${active
                            ? "border border-[#d4b45e]/30 bg-[#243957] font-semibold text-[#e7c66e]"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`;

                    return to ? (
                        <Link key={label} to={to} onClick={onClose} className={className}>
                            <Icon size={15} />
                            {label}
                        </Link>
                    ) : (
                        <button key={label} type="button" onClick={onClose} className={className}>
                            <Icon size={15} />
                            {label}
                        </button>
                    );
                })}
            </nav>

            <div className="mx-3 mt-8 rounded-lg border border-[#d4b45e]/20 bg-[#172b4a] p-3">
                <div className="flex items-center justify-between">
                    <p className="text-[9px] font-semibold tracking-wide text-[#d4b45e]">
                        SOVEREIGN CIRCLE
                    </p>
                    <ShieldCheck size={13} className="text-[#d4b45e]" />
                </div>
                <p className="mt-2 text-[10px] leading-4 text-slate-400">
                    Privilege invites remaining: 2 allocations.
                </p>
                <button
                    type="button"
                    className="mt-3 w-full rounded bg-[#344968] py-2 text-[10px] font-semibold text-white"
                >
                    Invite Elite Tier
                </button>
            </div>

            <button
                type="button"
                onClick={handleLogout}
                className="mt-auto flex items-center gap-3 border-t border-white/10 px-5 py-5 text-xs text-slate-300 hover:text-white"
            >
                <LogOut size={15} />
                Logout
            </button>
            </aside>
        </>
    );
}