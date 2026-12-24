import {
  Check,
  Globe,
  Layers,
  MessageSquare,
  Phone,
  SlidersHorizontal,
  Wifi,
  Zap,
} from "lucide-react";
import {
  PLAN_CATEGORIES,
  PLAN_SORTS,
  type PlanCategory,
  type PlanSort,
  type TariffPlan,
} from "../data/invoicingData";

interface TariffPlansProps {
  plans: TariffPlan[];
  selectedPlanId: string;
  activeCategory: PlanCategory | "All";
  searchQuery: string;
  sortBy: PlanSort;
  onSelectCategory: (category: PlanCategory | "All") => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: PlanSort) => void;
  onSelectPlan: (planId: string) => void;
}

const SPEC_ICONS = {
  zap: Zap,
  phone: Phone,
  message: MessageSquare,
  wifi: Wifi,
  globe: Globe,
  layers: Layers,
};

const BADGE_STYLES = {
  emerald: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
  slate: "bg-slate-100 text-slate-700 border border-slate-200/70",
  gold: "bg-[#fff8e6] text-gold-700 border border-gold-300/70",
};

export default function TariffPlans({
  plans,
  selectedPlanId,
  activeCategory,
  searchQuery,
  sortBy,
  onSelectCategory,
  onSearchChange,
  onSortChange,
  onSelectPlan,
}: TariffPlansProps) {
  return (
    <section className="space-y-4">
      <div
        role="tablist"
        aria-label="Tariff categories"
        className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm"
      >
        {PLAN_CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(isActive ? "All" : category)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                isActive
                  ? "bg-navy-950 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-ink"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm min-[240px]:px-3.5">
        <label className="flex w-full min-w-0 items-center gap-2 min-[320px]:w-auto min-[320px]:flex-1">
          <SlidersHorizontal size={15} className="shrink-0 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Filter tariffs by keyword"
            placeholder="Filter tariffs by keyword..."
            className="w-full min-w-0 bg-transparent text-xs text-ink placeholder:text-slate-400 focus:outline-none sm:text-sm"
          />
        </label>

        <div className="flex flex-wrap items-center gap-1">
          <span className="text-xs text-slate-500">Sort:</span>
          {PLAN_SORTS.map((option) => {
            const active = sortBy === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onSortChange(option)}
                className={`rounded-lg px-2 py-1 text-xs font-semibold transition min-[240px]:px-2.5 ${
                  active
                    ? "bg-[#f8f9fc] text-ink ring-1 ring-slate-200"
                    : "text-slate-500 hover:text-ink"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {plans.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="font-display text-base font-semibold text-ink">
            No matching tariff plans
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your filter keyword or switching category tabs.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory("All");
              onSearchChange("");
            }}
            className="mt-4 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map((plan) => {
            const isSelected = plan.id === selectedPlanId;

            return (
              <article
                key={plan.id}
                className={`relative overflow-hidden rounded-3xl border p-3 shadow-sm transition min-[240px]:p-4 sm:p-5 ${
                  isSelected
                    ? "border-gold-400 bg-gradient-to-b from-[#fffdf7] to-white ring-1 ring-gold-400/40"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                {plan.featuredLabel && (
                  <span className="mb-2 inline-block rounded-full bg-gold-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink min-[300px]:absolute min-[300px]:right-4 min-[300px]:top-0 min-[300px]:mb-0 min-[300px]:rounded-none min-[300px]:rounded-b-lg min-[300px]:px-3 min-[300px]:py-1">
                    {plan.featuredLabel}
                  </span>
                )}

                <div className="flex flex-wrap items-baseline justify-between gap-2 min-[300px]:pr-28">
                  <div className="flex flex-wrap items-baseline gap-2 min-[240px]:gap-2.5">
                    <p className="font-display text-xl font-bold tracking-tight text-ink min-[240px]:text-2xl sm:text-3xl">
                      ₹ {plan.price.toLocaleString("en-IN")}
                    </p>
                    <span className="text-xs font-semibold text-slate-600 sm:text-sm">
                      {plan.validityLabel}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {plan.badges.map((badge) => (
                    <span
                      key={badge.label}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        BADGE_STYLES[badge.tone]
                      }`}
                    >
                      {badge.label}
                    </span>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {plan.specs.map(({ icon, text }) => {
                    const SpecIcon = SPEC_ICONS[icon];
                    return (
                      <p
                        key={text}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <SpecIcon
                          size={14}
                          className="mt-0.5 shrink-0 text-gold-700"
                        />
                        <span>{text}</span>
                      </p>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <p
                    className={`flex items-center gap-1.5 text-xs font-medium ${
                      plan.isFeatured ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {plan.isFeatured && (
                      <Zap size={13} className="shrink-0 text-emerald-600" />
                    )}
                    <span>{plan.footerNote}</span>
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition min-[260px]:w-auto ${
                      isSelected
                        ? "bg-gold-400 text-ink shadow-sm hover:bg-gold-500"
                        : "border border-slate-300 bg-white text-ink hover:border-gold-400 hover:bg-[#fcfaf5]"
                    }`}
                  >
                    {isSelected && <Check size={14} strokeWidth={2.5} />}
                    <span>{isSelected ? "Selected Plan" : "Select Plan"}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
