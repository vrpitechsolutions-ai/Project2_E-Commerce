import { BadgeCheck, ShieldCheck, Wallet } from "lucide-react";
import { useAuthStore } from "../../auth/store/authStore";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "VS";
  if (parts.length === 0) return "M";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export default function ProfileIdentity() {
  const user = useAuthStore((s) => s.user);
  const fullName = user?.name || "Vikramaditya Singhania";
  const fullName = user?.name || "Member";
  const initials = getInitials(fullName);

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-3.5 shadow-sm min-[280px]:p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
      <div className="flex min-w-0 flex-col items-start gap-3 min-[260px]:flex-row min-[260px]:items-center min-[260px]:gap-4">
        <div className="relative shrink-0">
          <span
            aria-label={fullName}
            className="grid h-12 w-12 place-items-center rounded-full border-2 border-gold-400 bg-gradient-to-br from-navy-900 to-navy-800 font-display text-base font-bold tracking-wide text-gold-300 shadow-sm min-[260px]:h-14 min-[260px]:w-14 min-[260px]:text-lg sm:h-20 sm:w-20 sm:text-2xl"
          >
            {initials}
          </span>
          <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-navy-900 text-white min-[260px]:h-6 min-[260px]:w-6">
            <ShieldCheck size={12} />
          </span>
        </div>

        <div className="min-w-0 max-w-full">
          <h2 className="font-display text-base font-bold tracking-tight text-ink break-words min-[260px]:text-lg sm:truncate sm:text-2xl">
            {fullName}
          </h2>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 min-[280px]:px-3">
              <BadgeCheck size={14} className="shrink-0" />
              <span className="break-words">Accredited Sovereign</span>
            </span>
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-gold-300/70 bg-[#fff8e6] px-2.5 py-1 text-xs font-semibold text-gold-700 min-[280px]:px-3">
              <ShieldCheck size={14} className="shrink-0" />
              <span className="break-words">PRIVATE TIER FOUNDER • #8821</span>
            </span>
          </div>

          <p className="mt-2 text-xs text-slate-500 break-words min-[280px]:text-sm">
            Member since Oct 2021 • Sovereign Black Passholder
          </p>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-3 min-[320px]:grid-cols-2 sm:flex sm:w-auto sm:shrink-0">
        <div className="min-w-0 rounded-2xl border border-emerald-200/70 bg-[#f3fbf8] px-3.5 py-3 sm:min-w-[148px] sm:px-4">
          <p className="text-xs font-medium text-slate-500">Compliance Check</p>
          <p className="mt-1 text-sm font-semibold leading-snug text-emerald-700">
            KYC Tier 3:
            <br />
            Unrestricted
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-[#f8f9fc] px-3.5 py-3 sm:min-w-[156px] sm:px-4">
          <p className="text-xs font-medium text-slate-500">Reserve Custody</p>
          <p className="mt-1 flex items-start gap-1.5 text-sm font-semibold leading-snug text-ink">
            <Wallet size={15} className="mt-0.5 shrink-0 text-slate-700" />
            <span>
              2 Linked
              <br />
              Private Vaults
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}