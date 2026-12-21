import type {
  TransactionItem,
  TransactionStatus,
  TransactionTone,
} from "../types/transaction.types";

const ICON_TONE_CLASSES: Record<TransactionTone, string> = {
  neutral: "border-slate-200/80 bg-[#f7f8fc] text-slate-600",
  gold: "border-gold-400/35 bg-gold-300/20 text-gold-700",
};

const STATUS_BADGE_CLASSES: Record<TransactionStatus, string> = {
  Completed: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
  Credited: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
  Processing: "border-gold-400/40 bg-gold-300/25 text-gold-700",
};

interface TransactionRowProps {
  transaction: TransactionItem;
}

export default function TransactionRow({ transaction }: TransactionRowProps) {
  const { title, subtitle, amount, isCredit, account, status, tone, icon: Icon } = transaction;

  return (
    <li className="flex min-w-0 flex-col gap-3 overflow-hidden py-4 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-center gap-3.5">
        <div
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border min-[360px]:h-11 min-[360px]:w-11 ${ICON_TONE_CLASSES[tone]}`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.85} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink sm:text-base">{title}</p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 min-[420px]:pl-[58px] sm:shrink-0 sm:flex-nowrap sm:justify-end sm:gap-4 sm:pl-0">
        <div className="min-w-0 text-left sm:text-right">
          <p
            className={`whitespace-nowrap text-sm font-semibold tabular-nums sm:text-base ${
              isCredit ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {amount}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{account}</p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center justify-center rounded-full border px-2.5 py-1 text-xs font-semibold min-[360px]:min-w-[88px] min-[360px]:px-3 ${STATUS_BADGE_CLASSES[status]}`}
        >
          {status}
        </span>
      </div>
    </li>
  );
}
