import { useState } from "react";
import { Headphones, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import ProfileForm from "../components/ProfileForm";
import ProfileIdentity from "../components/ProfileIdentity";
import SecurityPanel from "../components/SecurityPanel";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<"profile" | "support">("profile");

  return (
    <>
      <div>
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-slate-600 min-[300px]:text-sm"
        >
          <span>Home</span>
          <span aria-hidden="true">›</span>
          <span>My Services</span>
          <span aria-hidden="true">›</span>
          <span className="text-ink">Profile &amp; Credentials</span>
        </nav>

        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-base font-semibold leading-snug tracking-tight text-ink break-words min-[220px]:text-lg min-[260px]:text-xl min-[320px]:text-2xl min-[360px]:text-3xl sm:text-4xl">
              Executive Profile &amp; Services
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 break-words min-[260px]:text-sm min-[360px]:text-base">
              Manage your sovereign identity, accredited status, and enterprise
              security keys.
            </p>
          </div>

          <div className="flex max-w-full flex-wrap items-center self-start rounded-2xl border border-slate-200 bg-[#edf0f8] p-1 min-[260px]:rounded-full">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition min-[260px]:flex-initial min-[260px]:px-4 min-[260px]:py-2 min-[260px]:text-sm ${
                activeTab === "profile"
                  ? "bg-navy-900 text-white shadow-sm"
                  : "text-slate-600 hover:text-ink"
              }`}
            >
              <UserRound size={15} className="shrink-0" />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("support")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition min-[260px]:flex-initial min-[260px]:px-4 min-[260px]:py-2 min-[260px]:text-sm ${
                activeTab === "support"
                  ? "bg-navy-900 text-white shadow-sm"
                  : "text-slate-600 hover:text-ink"
              }`}
            >
              <Headphones size={15} className="shrink-0" />
              <span>Support</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        <ProfileIdentity />

        {activeTab === "profile" ? (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="min-w-0 lg:col-span-2">
              <ProfileForm />
            </div>
            <div className="min-w-0">
              <SecurityPanel />
            </div>
          </div>
        ) : (
          <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
              Dedicated Sovereign Concierge
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              24/7 private banking desk for credential verification, vault
              transfers, and hardware key recovery.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-[#f8f9fc] p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Phone size={15} className="shrink-0 text-gold-700" />
                  Private Hotline
                </p>
                <p className="mt-1.5 text-sm text-slate-600">+91 22 6800 8821</p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-[#f8f9fc] p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Mail size={15} className="shrink-0 text-gold-700" />
                  Concierge Desk
                </p>
                <p className="mt-1.5 break-all text-sm text-slate-600">
                  concierge@aureusreserve.in
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200/70 bg-[#f3fbf8] p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <ShieldCheck size={15} className="shrink-0" />
                  Priority SLA
                </p>
                <p className="mt-1.5 text-sm text-emerald-700">
                  Under 5 min response
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}