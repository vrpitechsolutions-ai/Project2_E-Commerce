import { BadgeCheck, ShieldCheck, Wallet } from "lucide-react";

export default function ProfileIdentity() {
    return (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:gap-5 sm:p-5">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="relative shrink-0">
                    <img
                        src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&h=120&fit=crop&crop=faces"
                        alt="Profile portrait"
                        className="h-14 w-14 rounded-full border-2 border-[#d8bd72] object-cover sm:h-[68px] sm:w-[68px]"
                    />
                    <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#102343] text-white">
                        <ShieldCheck size={12} />
                    </span>
                </div>

                <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                        Vikramaditya Singhania
                    </h2>

                    <div className="mt-1 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                            <BadgeCheck size={11} />
                            Accredited Sovereign
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff8e6] px-2 py-1 text-[9px] font-semibold text-[#96752a]">
                            <ShieldCheck size={11} />
                            PRIVATE TIER FOUNDER • #8821
                        </span>
                    </div>

                    <p className="mt-2 text-[10px] text-slate-500">
                        Member since Oct 2021 • Sovereign Black Passholder
                    </p>
                </div>
            </div>

            <div className="flex gap-2">
                <div className="rounded-lg bg-[#f3fbf8] px-3 py-3">
                    <p className="text-[9px] text-slate-500">Compliance Check</p>
                    <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                        KYC Tier 3:
                    </p>
                    <p className="text-[10px] text-emerald-700">Unrestricted</p>
                </div>

                <div className="rounded-lg bg-[#f8f9fc] px-3 py-3">
                    <p className="text-[9px] text-slate-500">Reserve Custody</p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-slate-800">
                        <Wallet size={12} />
                        2 Linked
                    </p>
                    <p className="text-[10px] text-slate-700">Private Vaults</p>
                </div>
            </div>
        </section>
    );
}