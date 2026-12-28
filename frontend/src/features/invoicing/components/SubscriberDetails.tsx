import { useState } from "react";
import { CheckCircle2, Globe, Plus, Smartphone, Star, Tv } from "lucide-react";
import type { ServiceMode, SubscriberLine } from "../data/invoicingData";

interface SubscriberDetailsProps {
  lines: SubscriberLine[];
  selectedLineId: string;
  identifierInput: string;
  operator: string;
  operatorShort: string;
  circle: string;
  onSelectLine: (line: SubscriberLine) => void;
  onIdentifierChange: (value: string) => void;
  onChangeOperator: () => void;
  onAddLine: (label: string, identifier: string, mode: ServiceMode) => void;
}

const LINE_ICONS = {
  star: Star,
  smartphone: Smartphone,
  tv: Tv,
  globe: Globe,
};

export default function SubscriberDetails({
  lines,
  selectedLineId,
  identifierInput,
  operator,
  operatorShort,
  circle,
  onSelectLine,
  onIdentifierChange,
  onChangeOperator,
  onAddLine,
}: SubscriberDetailsProps) {
  const [addingLine, setAddingLine] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newIdentifier, setNewIdentifier] = useState("");

  function handleCreateLine(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const label = newLabel.trim();
    const identifier = newIdentifier.trim();
    if (!label || !identifier) return;
    onAddLine(label, identifier, identifier.toUpperCase().startsWith("ID") ? "dth" : "mobile");
    setNewLabel("");
    setNewIdentifier("");
    setAddingLine(false);
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm min-[240px]:p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold tracking-tight text-ink sm:text-lg">
          Subscriber Details
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          Verified Active
        </span>
      </div>

      <div className="mt-4">
        <label
          htmlFor="subscriber-line-id"
          className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
        >
          Line / Mobile Identifier
        </label>
        <div className="relative mt-1.5">
          <input
            id="subscriber-line-id"
            type="text"
            value={identifierInput}
            onChange={(e) => onIdentifierChange(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-[#f8f9fc] pl-2.5 pr-7 text-[11px] font-semibold text-ink outline-none transition focus:border-gold-500 focus:bg-white focus:ring-2 focus:ring-gold-400/20 min-[240px]:h-11 min-[240px]:pl-3.5 min-[240px]:pr-10 min-[240px]:text-sm"
          />
          <CheckCircle2
            size={14}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-emerald-600 min-[240px]:right-3"
          />
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200/80 bg-[#f8f9fc] p-3 min-[240px]:p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="min-w-0 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Detected Operator &amp; Network
          </p>
          <button
            type="button"
            onClick={onChangeOperator}
            className="text-left text-xs font-semibold text-gold-700 hover:underline"
          >
            Change Operator
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2.5 min-[240px]:gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-red-600 font-display text-xs font-bold text-white shadow-sm min-[240px]:h-9 min-[240px]:w-9">
            {operatorShort}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink min-[240px]:text-sm">
              {operator}
            </p>
            <p className="truncate text-xs text-slate-500">{circle}</p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
          <h3 className="font-display text-sm font-semibold text-ink">
            Directory Privileges
          </h3>
          <span className="text-xs font-medium text-slate-500">
            {lines.length} Registered Lines
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {lines.map((line) => {
            const Icon = LINE_ICONS[line.icon];
            const isSelected = line.id === selectedLineId;

            return (
              <button
                key={line.id}
                type="button"
                onClick={() => onSelectLine(line)}
                aria-pressed={isSelected}
                className={`flex w-full items-center gap-2.5 rounded-2xl border p-2.5 text-left transition min-[240px]:gap-3 min-[240px]:p-3 ${
                  isSelected
                    ? "border-gold-500 bg-[#fcfaf5] shadow-sm"
                    : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-[#f8f9fc]"
                }`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl min-[240px]:h-9 min-[240px]:w-9 ${
                    isSelected
                      ? "bg-gold-400/25 text-gold-700"
                      : "bg-[#f4f6fc] text-slate-500"
                  }`}
                >
                  <Icon size={15} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-ink">
                    {line.label}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">
                    {line.identifier}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                    isSelected ? "border-gold-700" : "border-slate-300"
                  }`}
                >
                  {isSelected && (
                    <span className="h-2 w-2 rounded-full bg-gold-700" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {addingLine ? (
          <form
            onSubmit={handleCreateLine}
            className="mt-3 space-y-2 rounded-2xl border border-slate-200 bg-[#f8f9fc] p-3"
          >
            <input
              type="text"
              placeholder="Line label (e.g. Boardroom Line)"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-ink outline-none focus:border-gold-500"
              required
            />
            <input
              type="text"
              placeholder="Number or DTH ID"
              value={newIdentifier}
              onChange={(e) => setNewIdentifier(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-ink outline-none focus:border-gold-500"
              required
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-full bg-gold-400 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-gold-500"
              >
                Save Line
              </button>
              <button
                type="button"
                onClick={() => setAddingLine(false)}
                className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAddingLine(true)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-[#f8f9fc] px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-gold-500 hover:text-ink"
          >
            <Plus size={14} className="shrink-0" />
            <span>Register New Executive Line</span>
          </button>
        )}
      </div>
    </section>
  );
}
