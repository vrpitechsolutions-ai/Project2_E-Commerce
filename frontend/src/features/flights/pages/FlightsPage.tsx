import { useMemo, useState } from "react";
import Notice from "../../../components/ui/Notice";
import { useNotice } from "../../../hooks/useNotice";
import FareCalendar from "../components/FareCalendar";
import FilterPanel from "../components/FilterPanel";
import FlightResults from "../components/FlightResults";
import FlightsHeader from "../components/flightheader";
import SearchPanel from "../components/SearchPanel";
import SuitePreview from "../components/SuitePreview";
import TrainSection from "../components/TrainSection";
import { defaultFilters, defaultFrom, defaultTo, fareDays, flights, windowOf } from "../data/flight";
import type { Cabin, Filters, Flight, Mode, Place, SortKey, TripType } from "../types/types";

const sorters: Record<SortKey, (a: Flight, b: Flight) => number> = {
  fastest: (a, b) => a.minutes - b.minutes || b.rating - a.rating,
  price: (a, b) => a.price - b.price,
  earliest: (a, b) => a.depart.localeCompare(b.depart),
};

export default function FlightsPage() {
  const { message, show } = useNotice();

  const [mode, setMode] = useState<Mode>("flights");
  const [tripType, setTripType] = useState<TripType>("Round Trip");
  const [from, setFrom] = useState<Place>(defaultFrom);
  const [to, setTo] = useState<Place>(defaultTo);
  const [dateId, setDateId] = useState("fri18");
  const [departDate, setDepartDate] = useState("2025-10-18");
  const [returnDate, setReturnDate] = useState("2025-10-26");
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [cabin, setCabin] = useState<Cabin>("first");
  const [sort, setSort] = useState<SortKey>("fastest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [seatId, setSeatId] = useState("2A");
  const [showFilters, setShowFilters] = useState(false);

  const visible = useMemo(
    () =>
      flights
        .filter(
          (f) =>
            ((f.stops === 0 && filters.direct) || (f.stops === 1 && filters.oneStop)) &&
            filters.carriers.includes(f.carrierId) &&
            (filters.windows.length === 0 || filters.windows.includes(windowOf(f.depart))),
        )
        .sort(sorters[sort]),
    [filters, sort],
  );

  const selectedFlight = visible.find((f) => f.id === selectedId) ?? visible[0] ?? null;
  const counts = {
    direct: flights.filter((f) => f.stops === 0).length,
    oneStop: flights.filter((f) => f.stops === 1).length,
  };

  function selectDate(id: string) {
    const day = fareDays.find((d) => d.id === id);
    if (!day) return;
    setDateId(id);
    setDepartDate(day.date);
  }

  function changeCabin(next: Cabin) {
    if (next !== "first") {
      show(next === "jet" ? "Private jets are charter only. Contact Aviation Concierge." : "Business cabin fares are coming soon.");
      return;
    }
    setCabin(next);
  }

  
  return (
    <div className="space-y-6">
      <FlightsHeader mode={mode} onModeChange={setMode} />

      {mode === "trains" ? (
        <TrainSection onAction={show} />
      ) : (
        <>

<SearchPanel
        tripType={tripType}
        onTripTypeChange={setTripType}
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
        onSwap={() => {
          setFrom(to);
          setTo(from);
        }}
        departDate={departDate}
        returnDate={returnDate}
        onDepartDateChange={setDepartDate}
        onReturnDateChange={setReturnDate}
        onSearch={() => show(`Showing ${visible.length} corridors for ${from.code} → ${to.code}.`)}
      />


          <FareCalendar days={fareDays} selectedId={dateId} onSelect={selectDate} />

          <button
            type="button"
            onClick={() => setShowFilters((open) => !open)}
            className="w-full rounded-xl border border-slate-300 bg-white py-3 font-semibold lg:hidden"
          >
            {showFilters ? "Hide filters" : "Show filters"}
          </button>

          <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_360px]">
            <div className={showFilters ? "block" : "hidden lg:block"}>
              <FilterPanel
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(defaultFilters)}
                counts={counts}
                cabin={cabin}
                onCabinChange={changeCabin}
              />
            </div>
            <FlightResults
              flights={visible}
              selectedId={selectedFlight?.id ?? null}
              sort={sort}
              onSortChange={setSort}
              onSelect={setSelectedId}
              onBook={(f) => show(`Booking ${f.flightNo} is coming soon.`)}
            />
            <div className="lg:col-span-2 xl:col-span-1">
              <SuitePreview
                flight={selectedFlight}
                seatId={seatId}
                onSeatChange={setSeatId}
                onConfirm={() => show(`Suite ${seatId} reserved. The ledger step is coming soon.`)}
              />
            </div>
          </div>
        </>
      )}

      <Notice message={message} />
    </div>
  );
}