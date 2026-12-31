import {
  CreditCard,
  Droplets,
  Flame,
  Landmark,
  Shield,
  Wifi,
  Zap,
} from "lucide-react";
import { OBLIGATION_CATEGORIES } from "../data/obligationsData";
import type { CategoryId } from "../types/obligation.types";

const CATEGORY_ICONS: Record<CategoryId, React.ElementType> = {
  electricity: Zap,
  water: Droplets,
  gas: Flame,
  broadband: Wifi,
  insurance: Shield,
  "loan-emi": Landmark,
  cards: CreditCard,
};

interface CategoryGridProps {
  selectedCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
}

export default function CategoryGrid({
  selectedCategory,
  onSelectCategory,
}: CategoryGridProps) {
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900">
          Utility &amp; Obligation Category
        </h2>
        <span className="text-[11px] font-medium text-slate-500">
          7 Settlement Channels
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 min-[420px]:grid-cols-4 sm:grid-cols-7">
        {OBLIGATION_CATEGORIES.map(({ id, label, statusText, hasDot }) => {
          const Icon = CATEGORY_ICONS[id];
          const isSelected = selectedCategory === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectCategory(id)}
              className={`relative flex flex-col items-center justify-center rounded-2xl border px-2 py-3.5 text-center transition ${
                isSelected
                  ? "border-[#e3be61] bg-[#fffdf7] shadow-sm"
                  : "border-slate-200/80 bg-white hover:border-slate-300"
              }`}
            >
              {hasDot && (
                <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#b8891f]" />
              )}

              <span
                className={`mb-2.5 flex h-10 w-10 items-center justify-center rounded-full ${
                  isSelected
                    ? "bg-[#fbf1d4] text-[#9a7322]"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon size={17} />
              </span>

              <span className="text-xs font-bold text-slate-900">{label}</span>

              <span
                className={`mt-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  isSelected
                    ? "bg-[#fbf1d4] text-[#9a7322]"
                    : "text-slate-400"
                }`}
              >
                {statusText}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
