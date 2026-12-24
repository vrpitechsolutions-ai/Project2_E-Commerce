import { Star } from "lucide-react";
import { formatRupees } from "../../../utils/formatters";
import type { Flight, SortKey } from "../types/types";

const sortLabels: Record<SortKey, string> = {
  fastest: "Fastest & Highest Rated",
  price: "Lowest Price",
  earliest: "Earliest Departure",
};

interface FlightResultsProps {
  flights: Flight[];
  selectedId: string | null;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  onSelect: (id: string) => void;
  onBook: (flight: Flight) => void;
}

export default function FlightResults({ flights, selectedId, sort, onSortChange, onSelect, onBook }: FlightResultsProps) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">
          {flights.length} Verified Sovereign {flights.length === 1 ? "Corridor" : "Corridors"} Available
        </h2>
        <label className="flex items-center gap-2 text-sm text-slate-500">
          Sort by:
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortKey)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-ink"
          >
            {(Object.keys(sortLabels) as SortKey[]).map((key) => (
              <option key={key} value={key}>{sortLabels[key]}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 space-y-5">
        {flights.length === 0 && (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            No corridors match your filters. Try resetting them.
          </p>
        )}
        {flights.map((f) => {
          const selected = f.id === selectedId;
          return (
            <article
              key={f.id}
              className={`relative rounded-3xl bg-white p-5 shadow-sm sm:p-6 ${
                selected ? "border-2 border-gold-500" : "border border-slate-200"
              }`}
            >
              {f.badge && (
                <span className="absolute -top-3 right-6 flex items-center gap-1 rounded-full bg-gold-400 px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
                  <Star className="h-3 w-3" /> {f.badge}
                </span>
              )}

              <header className="flex flex-wrap items-start gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-50 font-bold">{f.logo}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-semibold">
                    {f.airline} • {f.flightNo}
                  </h3>
                  <p className="text-sm text-slate-500">{f.aircraft}</p>
                </div>
                {f.tag && (
                  <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{f.tag}</span>
                )}
              </header>

              <div className="mt-5 grid grid-cols-[auto_1fr_auto] items-center gap-4 border-t border-slate-200 pt-5">
                <div>
                  <p className="font-display text-3xl font-semibold">{f.depart}</p>
                  <p className="text-sm font-semibold">{f.departAirport}</p>
                </div>
                <div className="text-center text-xs text-slate-500">
                  <p>{f.duration} • {f.stops === 0 ? "Direct" : "1 Stop"}</p>
                  <div className="my-2 h-px bg-slate-300" />
                  <p>{f.route}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-3xl font-semibold">{f.arrive}</p>
                  <p className="text-sm font-semibold">{f.arriveAirport}</p>
                </div>
              </div>

              <ul className="mt-4 flex flex-wrap gap-2">
                {f.highlights.map((item) => (
                  <li key={item} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm">{item}</li>
                ))}
              </ul>

              <footer className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <div>
                  <p className="font-display text-2xl font-semibold">{formatRupees(f.price)}</p>
                  <p className="text-sm text-slate-500">{f.miles}</p>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => onSelect(f.id)}
                    className="rounded-xl border border-slate-300 px-5 py-3 font-semibold hover:bg-slate-50"
                  >
                    Select Cabin
                  </button>
                  <button
                    type="button"
                    onClick={() => onBook(f)}
                    className="rounded-xl bg-gradient-to-r from-gold-500 to-gold-300 px-5 py-3 font-bold text-ink"
                  >
                    Book Suite
                  </button>
                </div>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}