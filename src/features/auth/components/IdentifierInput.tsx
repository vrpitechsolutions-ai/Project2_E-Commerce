import { useEffect, useRef, useState } from "react";
import { ChevronDown, CircleCheck } from "lucide-react";
import Input from "../../../components/ui/Input";
import type { IdentifierMethod, IdentifierValue } from "../../../types/common.types";
import { toIdentifier } from "../../../utils/validators";

// [country name, dial code]. One entry per dial code; add more as needed.
const COUNTRIES: [string, string][] = [
  ["India", "+91"],
  ["United States / Canada", "+1"],
  ["United Kingdom", "+44"],
  ["Australia", "+61"],
  ["Singapore", "+65"],
  ["United Arab Emirates", "+971"],
  ["Saudi Arabia", "+966"],
  ["Qatar", "+974"],
  ["Kuwait", "+965"],
  ["Oman", "+968"],
  ["Bahrain", "+973"],
  ["Pakistan", "+92"],
  ["Bangladesh", "+880"],
  ["Sri Lanka", "+94"],
  ["Nepal", "+977"],
  ["Bhutan", "+975"],
  ["Maldives", "+960"],
  ["Afghanistan", "+93"],
  ["China", "+86"],
  ["Hong Kong", "+852"],
  ["Japan", "+81"],
  ["South Korea", "+82"],
  ["Malaysia", "+60"],
  ["Indonesia", "+62"],
  ["Thailand", "+66"],
  ["Vietnam", "+84"],
  ["Philippines", "+63"],
  ["New Zealand", "+64"],
  ["Germany", "+49"],
  ["France", "+33"],
  ["Italy", "+39"],
  ["Spain", "+34"],
  ["Netherlands", "+31"],
  ["Switzerland", "+41"],
  ["Sweden", "+46"],
  ["Norway", "+47"],
  ["Denmark", "+45"],
  ["Ireland", "+353"],
  ["Russia / Kazakhstan", "+7"],
  ["Turkey", "+90"],
  ["Israel", "+972"],
  ["Egypt", "+20"],
  ["South Africa", "+27"],
  ["Nigeria", "+234"],
  ["Kenya", "+254"],
  ["Brazil", "+55"],
  ["Mexico", "+52"],
  ["Argentina", "+54"],
];

const methods: { key: IdentifierMethod; label: string }[] = [
  { key: "mobile", label: "Mobile" },
  { key: "email", label: "Email" },
];

// Scrollable country-code dropdown (only used inside this file)
function CountryCodeSelect({ value, onChange }: { value: string; onChange: (dial: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | TouchEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Country code"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 border-r border-slate-300 px-4 py-3 text-sm font-semibold"
      >
        {value}
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-20 mt-2 max-h-64 w-64 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {COUNTRIES.map(([name, dial]) => (
            <li key={dial} role="option" aria-selected={dial === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(dial);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-slate-50 ${
                  dial === value ? "bg-slate-50 font-semibold" : ""
                }`}
              >
                <span>{name}</span>
                <span className="text-slate-500">{dial}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface IdentifierInputProps {
  value: IdentifierValue;
  onChange: (value: IdentifierValue) => void;
}

export default function IdentifierInput({ value, onChange }: IdentifierInputProps) {
  const check = toIdentifier(value) && <CircleCheck className="mr-5 h-6 w-6 shrink-0 text-gold-700" />;

  return (
    <div className="space-y-3">
      <div
        role="radiogroup"
        aria-label="Use mobile number or email"
        className="inline-flex gap-1 rounded-full border border-blue-100 bg-blue-50 p-1"
      >
        {methods.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={value.method === key}
            onClick={() => value.method !== key && onChange({ ...value, method: key, value: "" })}
            className={`rounded-full px-5 py-1.5 text-sm font-semibold transition ${
              value.method === key ? "bg-ink text-white shadow" : "text-ink/80 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {value.method === "mobile" ? (
        <Input
          key="mobile"
          name="mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="Mobile number"
          value={value.value}
          onChange={(e) => onChange({ ...value, value: e.target.value.replace(/[^\d\s-]/g, "") })}
          leading={
            <CountryCodeSelect
              value={value.countryCode}
              onChange={(dial) => onChange({ ...value, countryCode: dial })}
            />
          }
          trailing={check}
        />
      ) : (
        <Input
          key="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={value.value}
          onChange={(e) => onChange({ ...value, value: e.target.value })}
          trailing={check}
        />
      )}
    </div>
  );
}
