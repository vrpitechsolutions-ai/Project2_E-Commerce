import { useState } from "react";
import { CheckCircle2, LockKeyhole } from "lucide-react";
import {
    SAMPLE_PERSONAL_ACCESS_INFO,
    type PersonalAccessInfo,
} from "../data/profileData";

export default function ProfileForm() {
    const [values, setValues] = useState<PersonalAccessInfo>(
        SAMPLE_PERSONAL_ACCESS_INFO
    );

    const updateField = (
        field: keyof Omit<PersonalAccessInfo, "lastSynced">,
        value: string
    ) => {
        setValues((current) => ({ ...current, [field]: value }));
    };

    const inputClass =
        "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-[#f8f9fc] px-3 text-[11px] text-slate-700 outline-none focus:border-[#c6a64e] focus:ring-2 focus:ring-[#c6a64e]/10";

    return (
        <section className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-sm font-bold text-slate-900">
                Personal & Access Information
            </h2>
            <p className="mt-1 text-[10px] text-slate-500">
                Official accredited credentials registered with RBI & Custodian.
            </p>

            <form
                className="mt-5 space-y-3"
                onSubmit={(event) => {
                    event.preventDefault();
                }}
            >
                <label className="block text-[10px] font-medium text-slate-600">
                    Full Legal Name
                    <div className="relative">
                        <input
                            className={`${inputClass} pr-9`}
                            value={values.fullName}
                            onChange={(event) => updateField("fullName", event.target.value)}
                        />
                        <CheckCircle2
                            size={13}
                            className="absolute right-3 top-4 text-emerald-600"
                        />
                    </div>
                </label>

                <label className="block text-[10px] font-medium text-slate-600">
                    <span className="flex flex-wrap items-center justify-between gap-1">
                        Official Email Address
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] text-emerald-700">
                            Primary Contact
                        </span>
                    </span>
                    <div className="relative">
                        <input
                            type="email"
                            className={`${inputClass} pr-9`}
                            value={values.email}
                            onChange={(event) => updateField("email", event.target.value)}
                        />
                        <CheckCircle2
                            size={13}
                            className="absolute right-3 top-4 text-emerald-600"
                        />
                    </div>
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block text-[10px] font-medium text-slate-600">
                        Direct Contact Number
                        <input
                            className={inputClass}
                            value={values.phone}
                            onChange={(event) => updateField("phone", event.target.value)}
                        />
                    </label>

                    <label className="block text-[10px] font-medium text-slate-600">
                        <span className="flex flex-wrap justify-between gap-1">
                            PAN / Institutional Tax UID
                            <span className="text-emerald-600">Verified NSDL</span>
                        </span>
                        <div className="relative">
                            <input
                                className={`${inputClass} pr-9`}
                                value={values.pan}
                                readOnly
                            />
                            <LockKeyhole
                                size={12}
                                className="absolute right-3 top-4 text-slate-500"
                            />
                        </div>
                    </label>
                </div>

                <label className="block text-[10px] font-medium text-slate-600">
                    Residential Citadel / Sovereign Address
                    <input
                        className={inputClass}
                        value={values.address}
                        onChange={(event) => updateField("address", event.target.value)}
                    />
                </label>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                        type="submit"
                        className="rounded-full bg-[#d7b65d] px-5 py-2.5 text-[10px] font-bold text-[#263047] shadow-sm hover:bg-[#c9a74c]"
                    >
                        ▣ &nbsp; Save Changes
                    </button>

                    <button
                        type="button"
                        onClick={() => setValues(SAMPLE_PERSONAL_ACCESS_INFO)}
                        className="rounded-full border border-slate-400 px-5 py-2.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <p className="w-full text-left text-[9px] text-slate-400 sm:ml-auto sm:w-auto sm:text-right">
                        Last profile synchronization: {values.lastSynced}
                    </p>
                </div>
            </form>
        </section>
    );
}