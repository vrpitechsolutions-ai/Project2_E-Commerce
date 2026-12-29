import { useState } from "react";
import { ArrowLeftRight, Clock, ShieldCheck, TrainFront } from "lucide-react";

interface TrainOption {
  id: string;
  name: string;
  trainNo: string;
  from: string;
  to: string;
  depart: string;
  arrive: string;
  duration: string;
  coachClass: string;
  price: string;
}

const sampleTrains: TrainOption[] = [
  {
    id: "tr-1",
    name: "Vande Bharat Executive",
    trainNo: "20607",
    from: "KSR Bengaluru (SBC)",
    to: "MGR Chennai Central (MAS)",
    depart: "05:50",
    arrive: "10:25",
    duration: "4h 35m",
    coachClass: "Executive Chair Car (EC)",
    price: "₹2,450",
  },
//   {
//     id: "tr-2",
//     name: "Maharajas' Express Royal Suite",
//     trainNo: "19001",
//     from: "Mumbai CSMT (CSMT)",
//     to: "New Delhi (NDLS)",
//     depart: "16:30",
//     arrive: "08:15",
//     duration: "15h 45m",
//     coachClass: "Presidential Suite",
//     price: "₹1,45,000",
//   },
];

interface TrainSectionProps {
  onAction: (msg: string) => void;
}

export default function TrainSection({ onAction }: TrainSectionProps) {
  const [fromStation, setFromStation] = useState("KSR Bengaluru (SBC)");
  const [toStation, setToStation] = useState("MGR Chennai Central (MAS)");
  const [travelDate, setTravelDate] = useState("2026-12-28");
  const [selectedTrainId, setSelectedTrainId] = useState<string>(sampleTrains[0].id);

  const selectedTrain = sampleTrains.find((t) => t.id === selectedTrainId) ?? sampleTrains[0];

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-[1fr_auto_1fr_1fr_auto] md:items-end">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">From Station</label>
          <input
            value={fromStation}
            onChange={(e) => setFromStation(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-medium outline-none focus:border-slate-900"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setFromStation(toStation);
            setToStation(fromStation);
          }}
          className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 hover:bg-slate-50"
          title="Swap stations"
        >
          <ArrowLeftRight className="h-4 w-4 text-slate-600" />
        </button>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">To Station</label>
          <input
            value={toStation}
            onChange={(e) => setToStation(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-medium outline-none focus:border-slate-900"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Departure Date</label>
          <input
            type="date"
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-medium outline-none focus:border-slate-900"
          />
        </div>

        <button
          type="button"
          onClick={() => onAction(`Showing rail corridors for ${fromStation} → ${toStation}.`)}
          className="h-11 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Search Trains
        </button>
      </div>

      {/* Results + Coach Preview */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          {sampleTrains.map((train) => {
            const isSelected = train.id === selectedTrain.id;
            return (
              <div
                key={train.id}
                onClick={() => setSelectedTrainId(train.id)}
                className={`cursor-pointer rounded-2xl border bg-white p-5 transition ${
                  isSelected ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-800">
                      <TrainFront className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-semibold text-slate-900">{train.name}</h3>
                      <p className="text-xs text-slate-500">Train #{train.trainNo} • {train.coachClass}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-900">{train.price}</p>
                    <p className="text-xs text-emerald-600">Available</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                  <div>
                    <p className="font-semibold">{train.depart}</p>
                    <p className="text-xs text-slate-500">{train.from}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" /> {train.duration}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{train.arrive}</p>
                    <p className="text-xs text-slate-500">{train.to}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Cabin Card */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Selected Rail Suite</p>
          <h4 className="mt-1 text-lg font-bold text-slate-900">{selectedTrain.name}</h4>
          <p className="text-sm text-slate-600">{selectedTrain.coachClass}</p>

          <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            <div className="flex justify-between">
              <span>Date</span>
              <span className="font-semibold">{travelDate}</span>
            </div>
            <div className="flex justify-between">
              <span>Fare</span>
              <span className="font-semibold">{selectedTrain.price}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAction(`Reserved ${selectedTrain.coachClass} on ${selectedTrain.name}.`)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <ShieldCheck className="h-4 w-4" /> Reserve Rail Cabin
          </button>
        </aside>
      </div>
    </div>
  );
}
