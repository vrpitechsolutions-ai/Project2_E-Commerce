import { Luggage } from "lucide-react";
import { formatRupees } from "../../../utils/formatters";
import { carriers, departureWindows } from "../data/flight";
import type { Cabin, DepartureWindow, Filters } from "../types/types";

interface FilterPanelProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
  counts: { direct: number; oneStop: number };
  cabin: Cabin;
  onCabinChange: (cabin: Cabin) => void;
}

const heading = "text-sm font-semibold uppercase tracking-wider";
const checkbox = "h-5 w-5 shrink-0 accent-[#0f1f44]";

export default function FilterPanel({ filters, onChange, onReset, counts, cabin, onCabinChange }: FilterPanelProps) {
  function toggleCarrier(id: string) {
    const next = filters.carriers.includes(id)
      ? filters.carriers.filter((c) => c !== id)
      : [...filters.carriers, id];
    onChange({ ...filters, carriers: next });
  }

  function toggleWindow(name: DepartureWindow) {
    const windows = filters.windows.includes(name)
      ? filters.windows.filter((w) => w !== name)
      : [...filters.windows, name];
    onChange({ ...filters, windows });
  }

  return (
    <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
        <h2 className="font-display text-xl font-semibold">Filter Itinerary</h2>
        <button type="button" onClick={onReset} className="text-sm font-semibold text-gold-700 hover:underline">
          Reset All
        </button>
      </div>

      <div className="mt-5 space-y-3">
        <h3 className={heading}>Stops</h3>
        <label className="flex items-center gap-3">
          <input type="checkbox" className={checkbox} checked={filters.direct} onChange={(e) => onChange({ ...filters, direct: e.target.checked })} />
          <span className="flex-1">Non-stop Direct</span>
          <span className="text-slate-500">({counts.direct})</span>
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" className={checkbox} checked={filters.oneStop} onChange={(e) => onChange({ ...filters, oneStop: e.target.checked })} />
          <span className="flex-1">1 Stop Corridor</span>
          <span className="text-slate-500">({counts.oneStop})</span>
        </label>
      </div>

      <div className="mt-6 space-y-2">
        <h3 className={heading}>Preferred cabin</h3>
        {(
          [
            { key: "first", label: "First Class Suite", price: "" },
            { key: "business", label: "Business Executive", price: `from ${formatRupees(145000)}` },
            { key: "jet", label: "Premium Private Jet", price: "Charter Only" },
          ] as const
        ).map(({ key, label, price }) => (
          <button
            key={key}
            type="button"
            aria-pressed={cabin === key}
            onClick={() => onCabinChange(key)}
            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm ${
              cabin === key ? "border-gold-500 bg-gold-300/10 font-semibold" : "border-transparent text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span>{label}</span>
            {price && <span className="font-semibold text-gold-700">{price}</span>}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        <h3 className={heading}>Partner carriers</h3>
        {carriers.map((carrier) => (
          <label key={carrier.id} className="flex items-center gap-3">
            <input type="checkbox" className={checkbox} checked={filters.carriers.includes(carrier.id)} onChange={() => toggleCarrier(carrier.id)} />
            <span className="flex-1">{carrier.name}</span>
            <span className="text-sm text-slate-500">₹{(carrier.from / 100000).toFixed(2)}L</span>
          </label>
        ))}
      </div>

      <div className="mt-6">
        <h3 className={heading}>Departure windows</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {departureWindows.map(({ name, range }) => {
            const active = filters.windows.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => toggleWindow(name)}
                className={`rounded-xl border p-3 text-center ${active ? "border-gold-500 bg-gold-300/10" : "border-slate-200"}`}
              >
                <span className="block font-semibold">{name}</span>
                <span className="block text-xs text-slate-500">{range}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        <p className="flex items-center gap-2 font-semibold text-ink">
          <Luggage className="h-4 w-4" /> Executive Baggage Protocol
        </p>
        <p className="mt-1">3 × 32kg checked allowance + VIP tarmac baggage handling escort included.</p>
      </div>
    </aside>
  );
}