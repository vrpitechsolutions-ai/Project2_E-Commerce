import { useEffect, useState } from "react";
import { Headphones, UserRound } from "lucide-react";
import ServicesSidebar from "../components/ServicesSidebar";
import ServicesTopbar from "../components/ServicesTopbar";
import ProfileIdentity from "../components/ProfileIdentity";
import ProfileForm from "../components/ProfileForm";
import SecurityPanel from "../components/SecurityPanel";

export default function ProfilePage() {
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(min-width: 1024px)");
        const handleChange = (e: MediaQueryListEvent) => {
            if (e.matches) setMobileOpen(false);
        };

        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, []);

    return (
        <div className="flex min-h-dvh overflow-x-clip bg-[#f7f8fc]">
            <ServicesSidebar
                isOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
            />

            <main className="flex min-w-0 flex-1 flex-col overflow-x-clip">
                <ServicesTopbar onMenuClick={() => setMobileOpen(true)} />

                <div className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-4 sm:px-5 sm:py-5 lg:px-8">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[10px] text-slate-500">
                                Home &gt; My Services &gt;{" "}
                                <span className="font-semibold text-slate-700">
                                    Profile & Credentials
                                </span>
                            </p>

                            <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                Executive Profile & Services
                            </h1>

                            <p className="mt-1 text-[11px] text-slate-500">
                                Manage your sovereign identity, accredited status, and
                                enterprise security keys.
                            </p>
                        </div>

                        <div className="flex shrink-0 items-center rounded-full bg-[#edf0f8] p-1">
                            <button
                                type="button"
                                className="flex items-center gap-2 rounded-full bg-[#102343] px-4 py-2 text-[10px] font-semibold text-white shadow-sm"
                            >
                                <UserRound size={12} />
                                Profile
                            </button>
                            <button
                                type="button"
                                className="flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-semibold text-slate-600"
                            >
                                <Headphones size={12} />
                                Support
                            </button>
                        </div>
                    </div>

                    <ProfileIdentity />

                    <div className="mt-4 grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.9fr)]">
                        <ProfileForm />
                        <SecurityPanel />
                    </div>
                </div>

                <footer className="mt-8 border-t border-slate-200 bg-white px-4 py-3 text-center text-[9px] tracking-wide text-slate-400">
                    ◈ 256-BIT ENCRYPTION &nbsp; • &nbsp; SECURE PAYMENTS &nbsp; •
                    &nbsp; 24/7 CONCIERGE SUPPORT &nbsp; • &nbsp; RBI LICENSED CUSTODIAN
                    PARTNER
                </footer>
            </main>
        </div>
    );
}