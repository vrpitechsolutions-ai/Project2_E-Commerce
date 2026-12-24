import { useState } from "react";
import { CornerDownLeft, ShieldCheck } from "lucide-react";
import type { CreditCardIssuance } from "../types/card.types";
import CardVisual from "./CardVisual";

interface CreditCardItemProps {
  card: CreditCardIssuance;
  isCompared: boolean;
  onToggleCompare: (id: string) => void;
  onApply: (card: CreditCardIssuance) => void;
}

export default function CreditCardItem({
  card,
  isCompared,
  onToggleCompare,
  onApply,
}: CreditCardItemProps) {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <CardVisual
          theme={card.theme}
          brandTopLeft={card.brandTopLeft}
          brandTopRight={card.brandTopRight}
          lastFour={card.lastFour}
          cardholder={card.cardholder}
          networkLabel={card.networkLabel}
          materialCaption={card.materialCaption}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                  {card.name}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    card.tierTone === "gold"
                      ? "bg-[#f9f1dc] text-[#8d6b20]"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {card.tierBadge}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Issuing Partner:{" "}
                <span className="font-semibold text-slate-700">
                  {card.issuingPartner}
                </span>
              </p>
            </div>

            <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={isCompared}
                onChange={() => onToggleCompare(card.id)}
                className="h-3.5 w-3.5 rounded accent-[#102343]"
              />
              Compare
            </label>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-[#f6f8fc] p-3.5 sm:grid-cols-3">
            {card.metrics.map((metric) => (
              <div key={metric.label} className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  {metric.label}
                </p>
                <p
                  className={`mt-1 text-xs font-bold ${
                    metric.accent === "gold"
                      ? "text-[#9a7322]"
                      : metric.accent === "emerald" && metric.value.includes("0%")
                      ? "text-emerald-700"
                      : "text-slate-900"
                  }`}
                >
                  {metric.value}
                </p>
                <p
                  className={`mt-0.5 text-[10px] ${
                    metric.accent === "emerald"
                      ? "text-emerald-600"
                      : "text-slate-500"
                  }`}
                >
                  {metric.subtext}
                </p>
              </div>
            ))}
          </div>

          <ul className="mt-3.5 space-y-1.5">
            {card.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600"
              >
                <ShieldCheck
                  size={14}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {showGuide && (
            <div className="mt-3 rounded-xl border border-[#e6d5a3] bg-[#fffdf7] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8d6b20]">
                Sovereign Benefits Guide
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-slate-700">
                {card.benefitsSummary.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setShowGuide((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-800 hover:text-[#9a7322]"
            >
              {showGuide ? "Hide Benefits Guide" : "View Benefits Guide"}
              <CornerDownLeft size={12} />
            </button>

            <button
              type="button"
              onClick={() => onApply(card)}
              className="rounded-full bg-[#d7b65d] px-5 py-2 text-[11px] font-bold text-[#102343] shadow-sm transition hover:bg-[#c9a74c]"
            >
              Apply Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
