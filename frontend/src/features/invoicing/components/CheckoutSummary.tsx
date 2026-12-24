import {
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  Shield,
  ShieldCheck,
  Wallet,
  Zap,
} from "lucide-react";
import { formatINR } from "../../../utils/formatters";
import {
  REBATE_DISCOUNT_AMOUNT,
  SETTLEMENT_SOURCES,
  type TariffPlan,
} from "../data/invoicingData";

interface CheckoutSummaryProps {
  targetLine: string;
  shortOperator: string;
  selectedPlan: TariffPlan;
  rebateCode: string;
  rebateApplied: boolean;
  selectedSourceId: string;
  onRebateCodeChange: (value: string) => void;
  onToggleRebate: () => void;
  onSelectSource: (sourceId: string) => void;
  onPay: (netAmount: number) => void;
}

const SOURCE_ICONS = {
  vault: Wallet,
  card: CreditCard,
  bank: Landmark,
};

export default function CheckoutSummary({
  targetLine,
  shortOperator,
  selectedPlan,
  rebateCode,
  rebateApplied,
  selectedSourceId,
  onRebateCodeChange,
  onToggleRebate,
  onSelectSource,
  onPay,
}: CheckoutSummaryProps) {
  const discount = rebateApplied ? Math.min(REBATE_DISCOUNT_AMOUNT, selectedPlan.price) : 0;
  const netPayable = Math.max(0, selectedPlan.price - discount);
  const cashback = selectedPlan.cashbackAmount ?? Number((selectedPlan.price * 0.05).toFixed(2));

  return (
    <aside className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm min-[240px]:p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Shield size={18} className="shrink-0 text-navy-900" />
          <h2 className="font-display text-base font-semibold tracking-tight text-ink sm:text-lg">
            Checkout Summary
          </h2>
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          AUTH #994-AU
        </span>
      </div>

      <div className="mt-4 space-y-2 rounded-2xl border border-slate-200/80 bg-[#f8f9fc] p-3 text-xs min-[240px]:p-3.5">
        <div className="flex flex-col gap-0.5 min-[260px]:flex-row min-[260px]:items-center min-[260px]:justify-between min-[260px]:gap-3">
          <span className="text-slate-500">Target Line:</span>
          <span className="truncate font-semibold text-ink">{targetLine}</span>
        </div>
        <div className="flex flex-col gap-0.5 min-[260px]:flex-row min-[260px]:items-center min-[260px]:justify-between min-[260px]:gap-3">
          <span className="text-slate-500">Operator / Circle:</span>
          <span className="truncate font-semibold text-ink">{shortOperator}</span>
        </div>
        <div className="flex flex-col gap-0.5 min-[260px]:flex-row min-[260px]:items-center min-[260px]:justify-between min-[260px]:gap-3">
          <span className="text-slate-500">Selected Tariff:</span>
          <span className="truncate font-semibold text-ink">
            ₹ {selectedPlan.price.toLocaleString("en-IN")} (
            {selectedPlan.validityDays > 0 ? `${selectedPlan.validityDays} Days` : "No Expiry"})
          </span>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-emerald-200/80 bg-[#f3fbf8] p-3 min-[240px]:p-3.5">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-emerald-800">
          <Zap size={15} className="mt-0.5 shrink-0 text-emerald-600" />
          <span>
            5% Instant Sovereign Cashback ({formatINR(cashback)}) will be
            auto-credited to your Aureus Vault upon immediate clearing.
          </span>
        </p>
      </div>

      <div className="mt-4">
        <label
          htmlFor="privilege-rebate-code"
          className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
        >
          Privilege Rebate Code
        </label>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[120px] flex-1">
            <input
              id="privilege-rebate-code"
              type="text"
              value={rebateCode}
              onChange={(e) => onRebateCodeChange(e.target.value)}
              readOnly={rebateApplied}
              placeholder="Enter promo code"
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f8f9fc] pl-3 pr-8 text-xs font-semibold uppercase text-ink outline-none focus:border-gold-500 focus:bg-white"
            />
            {rebateApplied && (
              <CheckCircle2
                size={15}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-600"
              />
            )}
          </div>

          <button
            type="button"
            onClick={onToggleRebate}
            className="h-10 w-full shrink-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-ink shadow-sm transition hover:bg-slate-50 min-[240px]:w-auto"
          >
            {rebateApplied ? "Remove" : "Apply"}
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-slate-500">Base Plan Amount</span>
          <span className="font-semibold text-ink">{formatINR(selectedPlan.price)}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-slate-500">Convenience &amp; Network Access</span>
          <span className="font-semibold text-emerald-700">FREE (₹0.00)</span>
        </div>
        {rebateApplied && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-500">Privilege Rebate Voucher</span>
            <span className="font-semibold text-emerald-700">- {formatINR(discount)}</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-t border-slate-200 pt-3">
        <span className="text-sm font-semibold text-ink">
          Net Payable Settlement
        </span>
        <span className="font-display text-xl font-bold tracking-tight text-ink min-[260px]:text-2xl">
          {formatINR(netPayable)}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Settlement Source
        </p>

        <div className="mt-2.5 space-y-2.5">
          {SETTLEMENT_SOURCES.map((source) => {
            const Icon = SOURCE_ICONS[source.icon];
            const isSelected = source.id === selectedSourceId;

            return (
              <button
                key={source.id}
                type="button"
                onClick={() => onSelectSource(source.id)}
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
                      ? "bg-navy-950 text-gold-300"
                      : "bg-[#f4f6fc] text-slate-600"
                  }`}
                >
                  <Icon size={15} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-ink">
                    {source.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">
                    {source.subtitle}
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
      </div>

      <button
        type="button"
        onClick={() => onPay(netPayable)}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-3 py-2.5 text-center text-xs font-bold text-ink shadow-sm transition hover:bg-gold-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 min-[260px]:px-4 min-[260px]:py-3 min-[260px]:text-sm"
      >
        <Lock size={14} className="shrink-0" />
        <span>Pay {formatINR(netPayable)} • Instant Recharge</span>
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
        <ShieldCheck size={14} className="shrink-0 text-emerald-600" />
        <span>Instant Operator API Handshake • 256-bit SSL</span>
      </p>
    </aside>
  );
}
