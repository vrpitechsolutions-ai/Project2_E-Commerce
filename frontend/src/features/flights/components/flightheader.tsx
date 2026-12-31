import { Link } from "react-router-dom";
import { Plane, TrainFront } from "lucide-react";
import { ROUTES } from "../../../utils/constants";
import type { Mode } from "../types/types";

const modes: { key: Mode; label: string; icon: typeof Plane }[] = [
  { key: "flights", label: "Commercial & Private Flights", icon: Plane },
  { key: "trains", label: "High-Speed & Luxury Trains", icon: TrainFront },
];

interface FlightsHeaderProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

export default function FlightsHeader({ mode, onModeChange }: FlightsHeaderProps) {
  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-sm font-medium text-slate-600">
        <Link to={ROUTES.dashboard} className="hover:underline">Home</Link> › Marketplace &amp; Concierge ›{" "}
        <span className="text-ink">Executive Travel &amp; Aviation</span>
      </nav>
      <div className="mt-2 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Sovereign Flights &amp; High-Speed Rail
          </h1>
          <p className="mt-1 text-slate-600">
            Bespoke commercial first class, charter connections, and high-speed executive rail corridors.
          </p>
        </div>
        <div role="tablist" className="flex flex-wrap gap-1 rounded-full border border-blue-100 bg-blue-50 p-1.5">
          {modes.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => onModeChange(key)}
              className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${
                mode === key ? "bg-ink text-white shadow" : "text-slate-600 hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}