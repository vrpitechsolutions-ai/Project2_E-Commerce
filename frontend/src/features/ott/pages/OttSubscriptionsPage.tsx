import { useMemo, useState } from "react";
import { Check, Sparkles, Zap } from "lucide-react";
import {
  CYCLE_META,
  OTT_BUNDLES,
  OTT_PLANS,
  formatINRCompact,
  type BillingCycle,
  type SuiteCategory,
} from "../data/ottData";

export default function OttSubscriptionsPage() {
  const [cycle, setCycle] = useState<BillingCycle>("yearly");
  const [category, setCategory] = useState<SuiteCategory>("all");
  const [selectedId, setSelectedId] = useState<string>("bloomberg");
  const [keycardAddon, setKeycardAddon] = useState(true);
  const [liaisonAddon, setLiaisonAddon] = useState(true);
  const [voucherApplied, setVoucherApplied] = useState(true);
  const [changeModalOpen, setChangeModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const allSelectable = useMemo(
    () => [
      ...OTT_PLANS.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        seatsLabel: p.seatsLabel,
        price: p.prices[cycle],
      })),
      ...OTT_BUNDLES.map((b) => ({
        id: b.id,
        code: "SB",
        name: b.name,
        seatsLabel: "Syndicate Bundle",
        price: b.prices[cycle],
      })),
    ],
    [cycle],
  );

  const selectedPlan =
    allSelectable.find((item) => item.id === selectedId) ?? allSelectable[0];

  const filteredPlans = useMemo(() => {
    if (category === "all") return OTT_PLANS;
    return OTT_PLANS.filter((p) => p.category === category);
  }, [category]);

  const baseSubtotal = selectedPlan.price;
  const keycardCost = keycardAddon ? 8500 : 0;
  const rebate = voucherApplied ? Math.round(baseSubtotal * 0.1) : 0;
  const grandTotal = baseSubtotal + keycardCost - rebate;
  const meta = CYCLE_META[cycle];

  function handleConfirmOrder() {
    setReviewModalOpen(false);
    setNotice(
      `Order confirmed for ${selectedPlan.name} (${meta.adj}) — ${formatINRCompact(grandTotal)} settled via Custody Ledger.`,
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      {notice && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800"
        >
          {notice}
        </div>
      )}

      {/* Breadcrumb & Header */}
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <nav aria-label="Breadcrumb" className="text-[11px] font-medium text-slate-500">
            Home <span className="mx-1 text-slate-400">›</span> Marketplace &amp; Concierge{" "}
            <span className="mx-1 text-slate-400">›</span> Buy Products{" "}
            <span className="mx-1 text-slate-400">›</span>{" "}
            <span className="font-semibold text-slate-900">OTT &amp; Platform Subscriptions</span>
          </nav>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Executive Streaming &amp; Platform Subscriptions
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Institutional and bespoke digital access suites with direct vault settlement, multi-seat
            allocation, and zero-fee corporate billing.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-4 lg:flex-nowrap">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
            <Zap size={13} className="text-amber-500" />
            Direct Ledger Auto-Debit
          </span>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Assigned Seats
            </p>
            <p className="text-xs font-bold text-slate-900">24 Active</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Vault Direct Debit
            </p>
            <p className="text-xs font-bold text-emerald-700">Enabled (Tier 1)</p>
          </div>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left column */}
        <div className="min-w-0 space-y-6">
          {/* Hero Banner */}
          <section className="rounded-3xl bg-gradient-to-br from-[#071238] via-[#0a1b54] to-[#0f2466] p-6 text-white shadow-lg sm:p-8">
            <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
              <div className="max-w-lg">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  ◉ EXCLUSIVE PATRON PASSES
                </span>
                <h2 className="mt-4 font-display text-2xl font-bold leading-snug sm:text-[26px]">
                  Curated Intelligence &amp; Entertainment Portfolios
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  Consolidated enterprise billing with direct multi-tenant provisioning. Zero
                  foreign exchange markups on international publications.
                </p>
                <ul className="mt-5 space-y-2 text-xs font-semibold text-amber-200">
                  <li className="flex items-center gap-2">
                    <Sparkles size={13} className="text-amber-400" />
                    4K HDR &amp; Lossless Spatial Audio
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles size={13} className="text-amber-400" />
                    Direct Bloomberg B-PIPE &amp; FT Feeds
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles size={13} className="text-amber-400" />
                    Zero-markup Corporate Settlement
                  </li>
                </ul>
              </div>

              <div className="shrink-0 space-y-3">
                <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
                  {(["monthly", "quarterly", "yearly"] as BillingCycle[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCycle(c)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                        cycle === c
                          ? "bg-white text-slate-900 shadow"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {CYCLE_META[c].label}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-center text-[11px] font-medium text-slate-200">
                  ✨ Save up to 35% + 15,000 Sovereign Miles
                </div>
              </div>
            </div>
          </section>

          {/* Filter Pills */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5 md:flex-nowrap">
              {(
                [
                  { id: "all", label: "All Institutional Access" },
                  { id: "intelligence", label: "Financial Intelligence (BBG & FT)" },
                  { id: "media", label: "Media & Entertainment" },
                ] as { id: SuiteCategory; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    category === tab.id
                      ? "border-[#0b1b3b] bg-[#0b1b3b] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Displaying: <b className="text-slate-800">{filteredPlans.length} Institutional Suites</b>
            </p>
          </div>

          {/* 3-Column Plans Grid */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredPlans.map((plan) => {
              const isSelected = selectedId === plan.id;
              return (
                <article
                  key={plan.id}
                  className={`flex flex-col rounded-2xl border bg-white p-5 transition ${
                    isSelected
                      ? "border-[#c49a3a] shadow-md ring-1 ring-[#c49a3a]/30"
                      : "border-slate-200 shadow-sm hover:border-slate-300"
                  }`}
                >
                  {plan.featured && (
                    <span className="mb-3 inline-block self-start rounded-full bg-[#b08727] px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                      INSTITUTIONAL TIER • BEST VALUE
                    </span>
                  )}

                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0b1b3b] text-xs font-bold text-white">
                      {plan.code}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-snug text-slate-900">{plan.name}</h3>
                      <p className="text-[11px] text-slate-500">{plan.subtitle}</p>
                    </div>
                  </div>

                  <p className="mt-4 font-display text-2xl font-bold text-slate-900">
                    {formatINRCompact(plan.prices[cycle])}{" "}
                    <span className="text-xs font-normal text-slate-500">{meta.unit}</span>
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                      Validity: {meta.days} Days
                    </span>
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                      {plan.seatsLabel}
                    </span>
                  </div>

                  <ul className="mt-4 flex-1 space-y-2 border-t border-slate-100 pt-4 text-[11px] leading-relaxed text-slate-600">
                    {plan.features.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setSelectedId(plan.id)}
                    className={`mt-5 w-full rounded-full py-2.5 text-xs font-semibold transition ${
                      isSelected
                        ? "bg-[#0b1b3b] text-white"
                        : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    {isSelected ? "Active in Checkout" : "Select Plan →"}
                  </button>
                </article>
              );
            })}
          </div>

          {/* Sovereign Syndicate Bundles */}
          <section className="pt-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Sovereign Syndicate Bundles
                </h2>
                <p className="text-xs text-slate-500">
                  Consolidated access packages engineered for executive family offices and fund
                  principals.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setNotice("Bespoke Corporate Suite request sent to your relationship manager.")
                }
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Request Bespoke Corporate Suite ↗
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {OTT_BUNDLES.map((bundle) => (
                <article
                  key={bundle.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {bundle.saveBadge}
                    </span>
                    <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[10px] font-medium text-slate-600">
                      Single Tax Invoice
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">{bundle.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">{bundle.subtitle}</p>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-2xl font-bold text-slate-900">
                      {formatINRCompact(bundle.prices[cycle])}
                    </span>
                    <span className="text-xs text-slate-400 line-through">
                      {formatINRCompact(bundle.originalPrices[cycle])}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                    +10,000 Sovereign Points
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelectedId(bundle.id)}
                    className="mt-5 w-full rounded-full bg-[#0b1b3b] py-2.5 text-xs font-semibold text-white transition hover:bg-[#132957]"
                  >
                    {bundle.ctaLabel}
                  </button>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Right column: Custody Ledger Order Summary */}
        <aside className="lg:self-start">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <span>Settlement Voucher</span>
              <span>#SUB-8821-OTT</span>
            </div>
            <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">
              Custody Ledger Order Summary
            </h2>
            <p className="text-xs text-slate-500">
              Direct institutional execution via patron custody account.
            </p>

            {/* Selected Plan Box */}
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0b1b3b] text-xs font-bold text-white">
                    {selectedPlan.code}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{selectedPlan.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {meta.adj} Corporate License ({selectedPlan.seatsLabel.split(" ")[0]} Seats)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setChangeModalOpen(true)}
                  className="text-xs font-semibold text-[#9a7420] hover:underline"
                >
                  Change
                </button>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-slate-900">
                {formatINRCompact(baseSubtotal)}.00
              </p>
              <p className="mt-1 text-[11px] font-medium text-emerald-700">
                Duration: {meta.days} Days Direct Feed • Instant Provisioning
              </p>
            </div>

            {/* Bespoke Add-ons */}
            <p className="mt-5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Bespoke Add-ons
            </p>
            <div className="mt-2 space-y-2.5">
              <label className="flex cursor-pointer items-start justify-between gap-2 rounded-xl border border-slate-200 p-3">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={keycardAddon}
                    onChange={(e) => setKeycardAddon(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0b1b3b]"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Encrypted Multi-Token Keycard
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Hardware FIDO2 biometric security keys (Pack of 5).
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-bold text-slate-900">+ ₹8,500</span>
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-2 rounded-xl border border-slate-200 p-3">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={liaisonAddon}
                    onChange={(e) => setLiaisonAddon(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0b1b3b]"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Priority 24/7 Technical Liaison
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Dedicated desk for Patron Tier #8821 terminals.
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-emerald-700">
                  Complimentary
                </span>
              </label>
            </div>

            {/* Privilege Voucher */}
            <p className="mt-5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Privilege Voucher Applied
            </p>
            {voucherApplied ? (
              <div className="mt-2 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5">
                <div>
                  <p className="font-mono text-xs font-bold text-slate-900">PATRON_ELITE_10</p>
                  <p className="text-[10px] text-slate-600">-10% Institutional Rebate Active</p>
                </div>
                <button
                  type="button"
                  onClick={() => setVoucherApplied(false)}
                  className="text-xs font-semibold text-[#9a7420] hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setVoucherApplied(true)}
                className="mt-2 w-full rounded-xl border border-dashed border-amber-300 bg-amber-50/40 py-2 text-xs font-semibold text-[#9a7420] hover:bg-amber-50"
              >
                Apply PATRON_ELITE_10 (-10%)
              </button>
            )}

            {/* Totals */}
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Base Subscription Subtotal</span>
                <span className="font-semibold text-slate-900">
                  {formatINRCompact(baseSubtotal)}
                </span>
              </div>
              {keycardAddon && (
                <div className="flex justify-between text-slate-600">
                  <span>Multi-Token Hardware Keycards</span>
                  <span className="font-semibold text-slate-900">₹8,500</span>
                </div>
              )}
              {liaisonAddon && (
                <div className="flex justify-between text-slate-600">
                  <span>Priority Technical Liaison</span>
                  <span className="font-semibold text-emerald-700">Complimentary</span>
                </div>
              )}
              {voucherApplied && (
                <div className="flex justify-between text-emerald-700">
                  <span>Institutional Rebate (10%)</span>
                  <span className="font-semibold">-{formatINRCompact(rebate)}</span>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-4">
              <span className="text-sm font-bold text-slate-900">Grand Total</span>
              <span className="font-display text-2xl font-bold text-slate-900">
                {formatINRCompact(grandTotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="mt-4 w-full rounded-full bg-[#0b1b3b] py-3 text-xs font-semibold text-white transition hover:bg-[#132957]"
            >
              Review Subscription Order →
            </button>
          </div>
        </aside>
      </div>

      {/* Change Plan Modal */}
      {changeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Change plan</h3>
              <button
                type="button"
                onClick={() => setChangeModalOpen(false)}
                className="text-xs font-semibold text-[#9a7420] hover:underline"
              >
                Close
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              {allSelectable.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setChangeModalOpen(false);
                  }}
                  className={`flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                    selectedId === item.id
                      ? "border-[#0b1b3b] bg-slate-50 text-slate-900"
                      : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {selectedId === item.id && <Check size={14} className="text-emerald-600" />}
                  {item.name} • {formatINRCompact(item.price)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Review Order Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedPlan.name}</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {meta.adj} license, paid by ledger auto-debit
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-xs font-semibold text-[#9a7420] hover:underline"
              >
                Close
              </button>
            </div>

            <div className="mt-5 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Base Subscription Subtotal</span>
                <span className="font-semibold text-slate-900">
                  {formatINRCompact(baseSubtotal)}
                </span>
              </div>
              {keycardAddon && (
                <div className="flex justify-between text-slate-600">
                  <span>Multi-Token Hardware Keycards</span>
                  <span className="font-semibold text-slate-900">₹8,500</span>
                </div>
              )}
              {liaisonAddon && (
                <div className="flex justify-between text-slate-600">
                  <span>Priority Technical Liaison</span>
                  <span className="font-semibold text-emerald-700">Complimentary</span>
                </div>
              )}
              {voucherApplied && (
                <div className="flex justify-between text-emerald-700">
                  <span>Institutional Rebate (10%)</span>
                  <span className="font-semibold">-{formatINRCompact(rebate)}</span>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-4">
              <span className="text-sm font-bold text-slate-900">Grand Total</span>
              <span className="font-display text-2xl font-bold text-slate-900">
                {formatINRCompact(grandTotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleConfirmOrder}
              className="mt-5 w-full rounded-full bg-[#0b1b3b] py-3 text-xs font-semibold text-white transition hover:bg-[#132957]"
            >
              Confirm Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
