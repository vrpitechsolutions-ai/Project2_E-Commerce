import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, BadgeCheck, ChevronDown, Info, Search, Users } from "lucide-react";
import { ROUTES } from "../../../utils/constants";
import type { Place, TripType } from "../types/types";
import { defaultPlaces } from "../data/flight";
const tripTypes: TripType[] = ["One Way", "Round Trip", "Multi-City / Chauffeur Link"];


interface SearchPanelProps {
  tripType: TripType;
  onTripTypeChange: (type: TripType) => void;
  from: Place;
  to: Place;
  places?: Place[];
  onFromChange: (place: Place) => void;
  onToChange: (place: Place) => void;
  onSwap: () => void;
  departDate: string;
  returnDate: string;
  onDepartDateChange: (date: string) => void;
  onReturnDateChange: (date: string) => void;
  onSearch: () => void;
}

const box = "min-w-[170px] flex-1 rounded-xl border border-slate-200 bg-slate-50 p-3";
const label = "text-xs font-semibold uppercase tracking-wider text-slate-500";

export default function SearchPanel(props: SearchPanelProps) {
  const { tripType, from, to, departDate, returnDate, places = defaultPlaces } = props;
  const [openField, setOpenField] = useState<"from" | "to" | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenField(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="flex flex-wrap gap-1">
          {tripTypes.map((type) => (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={tripType === type}
              onClick={() => props.onTripTypeChange(type)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tripType === type ? "bg-ink text-white" : "text-slate-600 hover:text-ink"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-2 text-sm font-semibold text-gold-700">
          <BadgeCheck className="h-4 w-4" /> Complimentary Chauffeur &amp; Lounge Privileges Included
        </p>
      </div>

      <div ref={containerRef} className="mt-5 flex flex-wrap items-stretch gap-3 border-t border-slate-200 pt-5">
        {/* FROM Dropdown */}
        <div className="relative min-w-[170px] flex-1">
          <button
            type="button"
            onClick={() => setOpenField(openField === "from" ? null : "from")}
            className={`${box} w-full text-left transition hover:border-gold-400`}
          >
            <span className={`${label} flex items-center justify-between`}>
              From <ChevronDown className="h-3.5 w-3.5" />
            </span>
            <p className="mt-1 truncate">
              <b className="text-lg">{from.code}</b> <span className="text-sm text-slate-600">{from.name}</span>
            </p>
          </button>

          {openField === "from" && (
            <ul className="absolute left-0 z-20 mt-2 max-h-60 w-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg">
              {places
                .filter((p) => p.code !== to.code)
                .map((place) => (
                  <li key={place.code}>
                    <button
                      type="button"
                      onClick={() => {
                        props.onFromChange(place);
                        setOpenField(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                        place.code === from.code ? "bg-ink font-semibold text-white" : "hover:bg-slate-100"
                      }`}
                    >
                      <span>{place.name}</span>
                      <span className="font-mono text-xs opacity-75">{place.code}</span>
                    </button>
                  </li>
                ))}
            </ul>
          )}
        </div>

        {/* SWAP Button */}
        <button
          type="button"
          onClick={props.onSwap}
          aria-label="Swap origin and destination"
          className="grid h-12 w-12 shrink-0 place-items-center self-center rounded-full border border-gold-400 bg-gold-300/20 text-gold-700 hover:bg-gold-300/40"
        >
          <ArrowLeftRight className="h-5 w-5" />
        </button>

        {/* TO Dropdown */}
        <div className="relative min-w-[170px] flex-1">
          <button
            type="button"
            onClick={() => setOpenField(openField === "to" ? null : "to")}
            className={`${box} w-full text-left transition hover:border-gold-400`}
          >
            <span className={`${label} flex items-center justify-between`}>
              To <ChevronDown className="h-3.5 w-3.5" />
            </span>
            <p className="mt-1 truncate">
              <b className="text-lg">{to.code}</b> <span className="text-sm text-slate-600">{to.name}</span>
            </p>
          </button>

          {openField === "to" && (
            <ul className="absolute left-0 z-20 mt-2 max-h-60 w-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg">
              {places
                .filter((p) => p.code !== from.code)
                .map((place) => (
                  <li key={place.code}>
                    <button
                      type="button"
                      onClick={() => {
                        props.onToChange(place);
                        setOpenField(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                        place.code === to.code ? "bg-ink font-semibold text-white" : "hover:bg-slate-100"
                      }`}
                    >
                      <span>{place.name}</span>
                      <span className="font-mono text-xs opacity-75">{place.code}</span>
                    </button>
                  </li>
                ))}
            </ul>
          )}
        </div>

        <label className={box}>
          <span className={label}>Departure</span>
          <input
            type="date"
            value={departDate}
            onChange={(e) => props.onDepartDateChange(e.target.value)}
            className="mt-1 block w-full bg-transparent font-semibold outline-none"
          />
        </label>
        {tripType === "Round Trip" && (
          <label className={box}>
            <span className={label}>Return</span>
            <input
              type="date"
              value={returnDate}
              min={departDate}
              onChange={(e) => props.onReturnDateChange(e.target.value)}
              className="mt-1 block w-full bg-transparent font-semibold outline-none"
            />
          </label>
        )}
        <div className={box}>
          <p className={`${label} flex items-center gap-1`}>
            <Users className="h-3.5 w-3.5" /> Travellers &amp; Cabin
          </p>
          <p className="mt-1 font-semibold">1 Adult • First Suite</p>
        </div>
        <button
          type="button"
          onClick={props.onSearch}
          aria-label="Search flights"
          className="grid w-full shrink-0 place-items-center rounded-xl bg-gradient-to-r from-gold-500 to-gold-300 px-6 py-4 text-ink sm:w-auto"
        >
          <Search className="h-6 w-6" />
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0" />
          <span>
            Require bespoke chartered Falcon 8X or helipad transfer in Mayfair?{" "}
            <Link to={ROUTES.support} className="font-semibold text-gold-700 hover:underline">
              Contact Aviation Concierge.
            </Link>
          </span>
        </p>
        <p className="font-mono text-xs font-semibold">
          {from.code} UTC+5:30 ⇄ {to.code} UTC+1:00
        </p>
      </div>
    </section>
  );
}
