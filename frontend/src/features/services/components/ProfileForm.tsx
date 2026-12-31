import { useState } from "react";
import { CheckCircle2, LockKeyhole, Save } from "lucide-react";
import { useAuthStore } from "../../auth/store/authStore";
import {
  SAMPLE_PERSONAL_ACCESS_INFO,
  type PersonalAccessInfo,
} from "../data/profileData";

export default function ProfileForm() {
  const user = useAuthStore((s) => s.user);
  const initialValues: PersonalAccessInfo = {
    ...SAMPLE_PERSONAL_ACCESS_INFO,
    fullName: user?.name || SAMPLE_PERSONAL_ACCESS_INFO.fullName,
  };

  const [values, setValues] = useState<PersonalAccessInfo>(initialValues);
  const [savedNotice, setSavedNotice] = useState("");

  const updateField = (
    field: keyof Omit<PersonalAccessInfo, "lastSynced">,
    value: string
  ) => {
    setSavedNotice("");
    setValues((current) => ({ ...current, [field]: value }));
  };

  const inputClass =
    "h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-[#f8f9fc] px-3.5 text-sm text-ink outline-none transition focus:border-gold-500 focus:bg-white focus:ring-2 focus:ring-gold-400/20";

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-3.5 shadow-sm min-[280px]:p-4 sm:p-6">
      <h2 className="font-display text-lg font-semibold tracking-tight text-ink break-words sm:text-xl">
        Personal &amp; Access Information
      </h2>
      <p className="mt-1 text-xs text-slate-500 break-words min-[280px]:text-sm">
        Official accredited credentials registered with RBI &amp; Custodian.
      </p>

      <form
        className="mt-5 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSavedNotice("Profile changes saved.");
        }}
      >
        <label htmlFor="profile-full-name" className="block text-sm font-medium text-slate-700">
          Full Legal Name
          <div className="relative mt-1.5">
            <input
              id="profile-full-name"
              name="fullName"
              autoComplete="name"
              className={`${inputClass} pr-10`}
              value={values.fullName}
              onChange={(event) => updateField("fullName", event.target.value)}
            />
            <CheckCircle2
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-600"
            />
          </div>
        </label>

        <label htmlFor="profile-email" className="block text-sm font-medium text-slate-700">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>Official Email Address</span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              Primary Contact
            </span>
          </span>
          <div className="relative mt-1.5">
            <input
              id="profile-email"
              name="email"
              type="email"
              autoComplete="email"
              className={`${inputClass} pr-10`}
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
            />
            <CheckCircle2
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-600"
            />
          </div>
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label htmlFor="profile-phone" className="block min-w-0 text-sm font-medium text-slate-700">
            Direct Contact Number
            <div className="relative mt-1.5">
              <input
                id="profile-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                className={`${inputClass} pr-10`}
                value={values.phone}
                onChange={(event) => updateField("phone", event.target.value)}
              />
              <CheckCircle2
                size={16}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-600"
              />
            </div>
          </label>

          <label htmlFor="profile-pan" className="block min-w-0 text-sm font-medium text-slate-700">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span>PAN / Institutional Tax UID</span>
              <span className="text-xs font-semibold text-emerald-600">
                Verified NSDL
              </span>
            </span>
            <div className="relative mt-1.5">
              <input
                id="profile-pan"
                name="pan"
                className={`${inputClass} cursor-default pr-10 text-slate-700`}
                value={values.pan}
                readOnly
              />
              <LockKeyhole
                size={15}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>
          </label>
        </div>

        <label htmlFor="profile-address" className="block text-sm font-medium text-slate-700">
          Residential Citadel / Sovereign Address
          <input
            id="profile-address"
            name="address"
            autoComplete="street-address"
            className={`${inputClass} mt-1.5`}
            value={values.address}
            onChange={(event) => updateField("address", event.target.value)}
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-gold-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[280px]:w-auto"
          >
            <Save size={15} className="shrink-0" />
            Save Changes
          </button>

          <button
            type="button"
            onClick={() => {
              setValues(initialValues);
              setSavedNotice("");
            }}
            className="w-full rounded-full border border-slate-300 bg-white px-6 py-2.5 text-center text-sm font-semibold text-ink transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[280px]:w-auto"
          >
            Cancel
          </button>

          <p className="w-full text-left text-xs text-slate-400 break-words sm:ml-auto sm:w-auto sm:text-right">
            Last profile synchronization: {values.lastSynced}
          </p>
        </div>

        {savedNotice && (
          <p role="status" className="text-xs font-medium text-emerald-700">
            {savedNotice}
          </p>
        )}
      </form>
    </section>
  );
}