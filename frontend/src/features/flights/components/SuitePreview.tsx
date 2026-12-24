import { Check, ShieldCheck } from "lucide-react";
import { groundProtocols, seats } from "../data/flight";
import type { Flight } from "../types/types";

interface SuitePreviewProps {
  flight: Flight | null;
  seatId: string;
  onSeatChange: (id: string) => void;
  onConfirm: () => void;
}

export default function SuitePreview({ flight, seatId, onSeatChange, onConfirm }: SuitePreviewProps) {
  if (!flight) {
    return (
      <aside className="grid min-h-[240px] place-items-center rounded-3xl border border-slate-200 bg-white p-6 text-center text-slate-500 shadow-sm">
        Select a flight to preview its suite.
      </aside>
    );
  }

  const seat = seats.find((s) => s.id === seatId);
  const seatLabel = seat?.position === "Window" ? "Window Port" : "Center Aisle";

  return (
    <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm xl:sticky xl:top-24">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">{flight.suite.model} First Suite Preview</p>
          <h2 className="mt-1 font-display text-xl font-semibold">
            Suite {seatId} ({seatLabel})
          </h2>
        </div>
        <span className="shrink-0 rounded-xl bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Reserved For Patron
        </span>
      </div>

      {/* TODO: Replace the gradient with a real suite photo, e.g. /images/suite.jpg. */}
      <div className="relative mt-4 flex h-48 items-end overflow-hidden rounded-2xl bg-gradient-to-br from-amber-900 via-navy-800 to-navy-950 p-4 text-white">
        <div>
          <p className="font-semibold">{flight.suite.title} {seatId}</p>
          <p className="text-xs text-gold-300">{flight.suite.details}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-slate-50 p-4">
        <p className="flex items-center justify-between text-sm font-semibold text-slate-600">
          Forward First Galley &amp; Bar
          <span className="flex items-center gap-1 text-xs"><span className="h-2 w-2 rounded-full bg-gold-500" /> Selected</span>
        </p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {seats.map((s) => {
            const occupied = s.position === "Occupied";
            const active = s.id === seatId;
            return (
              <button
                key={s.id}
                type="button"
                disabled={occupied}
                aria-pressed={active}
                onClick={() => onSeatChange(s.id)}
                className={`rounded-lg border px-1 py-2 text-center text-sm ${
                  active ? "border-2 border-gold-500 bg-gold-300/10 font-bold"
                  : occupied ? "border-slate-200 bg-slate-100 text-slate-400"
                  : "border-slate-200 bg-white hover:border-gold-400"
                }`}
              >
                <span className="block font-semibold">{s.id}</span>
                <span className="block text-[11px]">{active ? "Active" : s.position}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider">Patron ground protocols</h3>
        <ul className="mt-3 space-y-2">
          {groundProtocols.map((item) => (
            <li key={item} className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded bg-ink text-white"><Check className="h-3.5 w-3.5" /></span>
              <span className="flex-1">{item}</span>
              <span className="text-xs font-semibold text-gold-700">Included</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={onConfirm}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-500 to-gold-300 px-4 py-4 text-lg font-bold text-ink"
      >
        Confirm Suite {seatId} &amp; Proceed to Ledger <ShieldCheck className="h-5 w-5" />
      </button>
    </aside>
  );
}