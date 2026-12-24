import { useMemo, useState } from "react";
import { LayoutGrid, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import {
  DEFAULT_CARD_FILTERS,
  SOVEREIGN_CARDS,
} from "../data/cardsData";
import type { CardFilterState, CreditCardIssuance } from "../types/card.types";
import CardFilters from "../components/CardFilters";
import PreApprovalBanner from "../components/PreApprovalBanner";
import CreditCardItem from "../components/CreditCardItem";

export default function CardsPage() {
  const [filters, setFilters] = useState<CardFilterState>(DEFAULT_CARD_FILTERS);
  const [comparedIds, setComparedIds] = useState<string[]>(() =>
    SOVEREIGN_CARDS.filter((c) => c.defaultCompared).map((c) => c.id)
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function showNotice(text: string) {
    setNotice(text);
    window.setTimeout(() => {
      setNotice((current) => (current === text ? null : current));
    }, 3500);
  }

  function handleToggleArrayFilter(
    key: "annualFeeRanges" | "privilegeTypes" | "issuingBanks" | "materials",
    value: string
  ) {
    setFilters((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists
          ? prev[key].filter((item) => item !== value)
          : [...prev[key], value],
      };
    });
  }

  function handleResetFilters() {
    setFilters(DEFAULT_CARD_FILTERS);
  }

  function handleToggleCompare(id: string) {
    setComparedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const filteredCards = useMemo(() => {
    return SOVEREIGN_CARDS.filter((card) => {
      const matchesFee =
        filters.annualFeeRanges.length === 0 ||
        filters.annualFeeRanges.includes(card.annualFeeRange);
      const matchesBank =
        filters.issuingBanks.length === 0 ||
        filters.issuingBanks.includes(card.issuingBank);
      const matchesMaterial =
        filters.materials.length === 0 ||
        filters.materials.includes(card.materialCraft);
      const matchesPrivilege =
        filters.privilegeTypes.length === 0 ||
        card.privileges.some((p) => filters.privilegeTypes.includes(p));

      return matchesFee && matchesBank && matchesMaterial && matchesPrivilege;
    });
  }, [filters]);

  const comparedCards = useMemo(
    () => SOVEREIGN_CARDS.filter((card) => comparedIds.includes(card.id)),
    [comparedIds]
  );

  function handleApply(card: CreditCardIssuance) {
    showNotice(`Application initiated for ${card.name}.`);
  }

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {/* Breadcrumb & Page Header */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <p className="text-[11px] text-slate-500">
            Home <span className="mx-1.5 text-slate-400">/</span> Marketplace &amp; Concierge{" "}
            <span className="mx-1.5 text-slate-400">/</span>{" "}
            <span className="font-semibold text-slate-900">
              Credit Cards &amp; Metal Issuances
            </span>
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Elite Credit Cards &amp; Sovereign Metal Issuances
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Curated institutional and bespoke metal cards with uncapped reward
            multipliers, global lounge networks, and direct ledger integration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              showNotice("Concierge Advisory request sent to your private banker.")
            }
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Concierge Advisory
          </button>

          <button
            type="button"
            onClick={() =>
              showNotice("Eligibility Pre-Check verified: Tier 3 Sovereign.")
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#d7b65d] px-4 py-2 text-xs font-bold text-[#102343] shadow-sm transition hover:bg-[#c9a74c]"
          >
            <ShieldCheck size={14} />
            Eligibility Pre-Check
          </button>
        </div>
      </div>

      {/* Mobile Filter Toggle */}
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((open) => !open)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm"
        >
          <SlidersHorizontal size={14} />
          {mobileFiltersOpen ? "Hide Filters" : "Filter Cards"}
        </button>
      </div>

      {/* Main Content Grid: Filter Sidebar + Right Column */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className={`${mobileFiltersOpen ? "block" : "hidden"} lg:block`}>
          <CardFilters
            filters={filters}
            onToggleArrayFilter={handleToggleArrayFilter}
            onSelectIncome={(minIncome) =>
              setFilters((prev) => ({ ...prev, minIncome }))
            }
            onResetAll={handleResetFilters}
          />
        </div>

        <div className="min-w-0 space-y-4">
          <PreApprovalBanner />

          {/* Results Summary & Compare Dock Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-[11px] font-medium text-slate-600">
              Showing{" "}
              <span className="font-bold text-slate-900">
                {filteredCards.length} Sovereign Issuances
              </span>{" "}
              • Sorted by Sovereign Prestige Index
            </p>

            <button
              type="button"
              onClick={() => setCompareOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9a7322] hover:text-[#7c5b18]"
            >
              <LayoutGrid size={13} />
              {comparedIds.length} Cards Selected for Compare Dock
            </button>
          </div>

          {compareOpen && (
            <section className="rounded-2xl border border-[#e6d5a3] bg-[#fffdf7] p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#8d6b20]">
                  Compare Dock ({comparedCards.length} Selected)
                </h2>
                <button
                  type="button"
                  onClick={() => setCompareOpen(false)}
                  aria-label="Close Compare Dock"
                  className="rounded p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X size={14} />
                </button>
              </div>
              {comparedCards.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  Select at least one card using the Compare checkbox to review
                  side-by-side.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {comparedCards.map((card) => (
                    <div
                      key={card.id}
                      className="rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <p className="text-xs font-bold text-slate-900">
                        {card.name}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {card.metrics[0].value} • {card.metrics[1].value}
                      </p>
                      <p className="mt-1 text-[10px] font-medium text-emerald-700">
                        {card.metrics[2].value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Card Issuance List */}
          {filteredCards.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">
                No cards match the selected filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-3 rounded-full bg-[#d7b65d] px-4 py-2 text-xs font-bold text-[#102343]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCards.map((card) => (
                <CreditCardItem
                  key={card.id}
                  card={card}
                  isCompared={comparedIds.includes(card.id)}
                  onToggleCompare={handleToggleCompare}
                  onApply={handleApply}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
