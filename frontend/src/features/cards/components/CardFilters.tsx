import { SlidersHorizontal } from "lucide-react";
import {
  ANNUAL_FEE_OPTIONS,
  CARD_MATERIAL_OPTIONS,
  ISSUING_BANK_OPTIONS,
  MIN_INCOME_OPTIONS,
  PRIVILEGE_TYPE_OPTIONS,
} from "../data/cardsData";
import type { CardFilterState } from "../types/card.types";

interface CardFiltersProps {
  filters: CardFilterState;
  onToggleArrayFilter: (
    key: "annualFeeRanges" | "privilegeTypes" | "issuingBanks" | "materials",
    value: string
  ) => void;
  onSelectIncome: (value: string) => void;
  onResetAll: () => void;
}

export default function CardFilters({
  filters,
  onToggleArrayFilter,
  onSelectIncome,
  onResetAll,
}: CardFiltersProps) {
  return (
    <aside className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-slate-700" />
          <h2 className="text-sm font-bold text-slate-900">Filter Cards</h2>
        </div>
        <button
          type="button"
          onClick={onResetAll}
          className="text-[11px] font-semibold text-[#b8922e] hover:text-[#96752a]"
        >
          Reset All
        </button>
      </div>

      <div className="mt-4 space-y-5">
        <FilterCheckboxGroup
          title="ANNUAL FEE RANGE"
          options={ANNUAL_FEE_OPTIONS}
          selected={filters.annualFeeRanges}
          onToggle={(value) => onToggleArrayFilter("annualFeeRanges", value)}
        />

        <FilterCheckboxGroup
          title="REWARDS & PRIVILEGE TYPE"
          options={PRIVILEGE_TYPE_OPTIONS}
          selected={filters.privilegeTypes}
          onToggle={(value) => onToggleArrayFilter("privilegeTypes", value)}
        />

        <FilterCheckboxGroup
          title="ISSUING BANK / NETWORK"
          options={ISSUING_BANK_OPTIONS}
          selected={filters.issuingBanks}
          onToggle={(value) => onToggleArrayFilter("issuingBanks", value)}
        />

        <div>
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            MINIMUM ANNUAL INCOME
          </h3>
          <div className="mt-2.5 space-y-2">
            {MIN_INCOME_OPTIONS.map((option) => {
              const checked = filters.minIncome === option;
              return (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-2.5 text-[11px] text-slate-700"
                >
                  <input
                    type="radio"
                    name="minIncome"
                    checked={checked}
                    onChange={() => onSelectIncome(option)}
                    className="h-3.5 w-3.5 accent-[#102343]"
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
        </div>

        <FilterCheckboxGroup
          title="CARD MATERIAL & CRAFT"
          options={CARD_MATERIAL_OPTIONS}
          selected={filters.materials}
          onToggle={(value) => onToggleArrayFilter("materials", value)}
        />
      </div>
    </aside>
  );
}

interface FilterCheckboxGroupProps {
  title: string;
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
}

function FilterCheckboxGroup({
  title,
  options,
  selected,
  onToggle,
}: FilterCheckboxGroupProps) {
  return (
    <div>
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {title}
      </h3>
      <div className="mt-2.5 space-y-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-start gap-2.5 text-[11px] leading-snug text-slate-700"
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded accent-[#102343]"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
