import { useState } from "react";
import {
  ArrowLeftRight,
  Award,
  Check,
  CheckCircle2,
  Download,
  Landmark,
  Lock,
  QrCode,
  Share2,
  ShieldCheck,
  Tag,
} from "lucide-react";
import {
  FREQUENT_BENEFICIARIES,
  TRANSFER_MODES,
} from "../data/obligationsData";
import type { ClearanceProtocol, TransferMode } from "../types/obligation.types";

interface PaymentsTransfersViewProps {
  onAction: (message: string) => void;
}

const MODE_ICONS: Record<TransferMode, React.ElementType> = {
  "To Bank / RTGS": Landmark,
  "To UPI / VPA": QrCode,
  "To Contact / Escrow": Tag,
  "Self Transfer / Sweep": ArrowLeftRight,
};

export default function PaymentsTransfersView({
  onAction,
}: PaymentsTransfersViewProps) {
  const [transferMode, setTransferMode] =
    useState<TransferMode>("To Bank / RTGS");
  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState<string>(
    FREQUENT_BENEFICIARIES[0].id
  );
  const [protocol, setProtocol] = useState<ClearanceProtocol>("RTGS");
  const [amountValue, setAmountValue] = useState<number>(1500000);
  const [purposeCode, setPurposeCode] = useState(
    "Dividend / Inter-Corporate Deposit (ICD)"
  );
  const [memo, setMemo] = useState("Q3 Advisory Retainer & Escrow transfer");
  const [dualCustody, setDualCustody] = useState(true);

  const beneficiary =
    FREQUENT_BENEFICIARIES.find((b) => b.id === selectedBeneficiaryId) ??
    FREQUENT_BENEFICIARIES[0];

  const formattedAmount = amountValue.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const milesEarned = (amountValue * 0.002).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="space-y-5">
      {/* Sub-mode selector bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm">
        {TRANSFER_MODES.map((mode) => {
          const Icon = MODE_ICONS[mode];
          const active = transferMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setTransferMode(mode)}
              className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                active
                  ? "bg-[#0e1e38] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon size={14} />
              {mode}
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_350px]">
        {/* Left Column */}
        <div className="min-w-0 space-y-4">
          {/* Recent & Frequent Beneficiaries */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#fbf1d4] text-[#9a7322]">
                  <Check size={12} />
                </span>
                Recent &amp; Frequent Beneficiaries
              </h2>
              <button
                type="button"
                onClick={() => onAction("Viewing all 42 verified beneficiaries.")}
                className="text-xs font-bold text-[#9a7322] hover:underline"
              >
                View All (42) →
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {FREQUENT_BENEFICIARIES.map((person) => {
                const isSelected = person.id === beneficiary.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedBeneficiaryId(person.id)}
                    className={`flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                      isSelected
                        ? "border-[#e3be61] bg-[#fffdf7] shadow-sm"
                        : "border-slate-200/80 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={person.avatarUrl}
                        alt={person.name}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                      {isSelected && (
                        <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d7b65d] text-[#102343]">
                          <Check size={10} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 truncate text-xs font-bold text-slate-900">
                      {person.name}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-slate-400">
                      {person.org}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Verified Counterparty Record + Protocol */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  VERIFIED COUNTERPARTY RECORD
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {beneficiary.entityName}
                  </h3>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                    • NPCI Match 100%
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAction("Select another verified recipient.")}
                className="text-xs font-bold text-[#9a7322] hover:underline"
              >
                Change Recipient
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-[#f6f8fc] p-3.5 sm:grid-cols-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  RECEIVING INSTITUTION
                </p>
                <p className="mt-1 text-xs font-bold text-slate-900">
                  {beneficiary.bankName}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {beneficiary.branch}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  BENEFICIARY IFSC
                </p>
                <p className="mt-1 font-mono text-xs font-bold text-slate-900">
                  {beneficiary.ifsc}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-emerald-700">
                  Valid RTGS / NEFT Branch
                </p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  ESCROW ACCOUNT
                </p>
                <p className="mt-1 font-mono text-xs font-bold text-slate-900">
                  {beneficiary.accountMask}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Sovereign Tier Client
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold text-slate-800">
                Select Institutional Clearance Protocol
              </p>

              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(
                  [
                    {
                      id: "RTGS",
                      title: "RTGS",
                      desc: "Instant Sovereign Clearance",
                      note: "Recommended for > ₹ 2,00,000",
                      noteClass: "text-[#9a7322] font-semibold",
                    },
                    {
                      id: "NEFT",
                      title: "NEFT",
                      desc: "Scheduled Half-Hourly Batch",
                      note: "Standard Liquidity Cycle",
                      noteClass: "text-slate-400",
                    },
                    {
                      id: "IMPS 24×7",
                      title: "IMPS 24×7",
                      desc: "Instant Direct Switch",
                      note: "Ceiling ₹ 5,00,000 / tranche",
                      noteClass: "text-slate-400",
                    },
                  ] as const
                ).map((item) => {
                  const active = protocol === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setProtocol(item.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-[#0e1e38] bg-[#f4f7fc]"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          {item.title}
                        </span>
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                            active
                              ? "border-[#0e1e38]"
                              : "border-slate-300"
                          }`}
                        >
                          {active && (
                            <span className="h-2 w-2 rounded-full bg-[#0e1e38]" />
                          )}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {item.desc}
                      </p>
                      <p className={`mt-2 text-[9.5px] ${item.noteClass}`}>
                        {item.note}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Transfer Capital Amount */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-900">
                Transfer Capital Amount
              </h3>
              <span className="text-[11px] text-slate-400">
                RBI Mandated Daily Limit: ₹ 25,00,00,000
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f8f9fc] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-[#9a7322]">₹</span>
                <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                  {formattedAmount}
                </span>
              </div>
              <span className="rounded-md bg-[#fbf1d4] px-2.5 py-1 text-[10px] font-bold text-[#8d6b20]">
                INR
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-600">
                Rupees Fifteen Lakh Only
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                Zero Liquidity Fee Applied
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {[100000, 500000, 1000000].map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => setAmountValue((prev) => prev + inc)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    + ₹ {inc.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAmountValue(18420400)}
                className="rounded-full border border-[#e3be61] bg-[#fffaf0] px-3.5 py-1 text-[11px] font-bold text-[#8d6b20] hover:bg-[#fbf1d4]"
              >
                Max Treasury Balance
              </button>
            </div>
          </section>

          {/* Debit Source Account */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <h3 className="text-xs font-bold text-slate-900">
              Debit Source Account
            </h3>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f6f8fc] p-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0e1e38] text-[#e7c66e]">
                  <Landmark size={16} />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      HDFC Infinia Corporate Custody
                    </p>
                    <span className="rounded bg-[#0e1e38] px-2 py-0.5 text-[9px] font-bold text-white">
                      Default Active
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    A/C •••• 9410 — Liquidity Available:{" "}
                    <span className="font-bold text-emerald-700">
                      ₹ 1,84,20,400.00
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAction("Switching debit source account.")}
                className="text-xs font-bold text-[#9a7322] hover:underline"
              >
                Switch
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[10px] font-semibold text-slate-500">
                  Statutory Purpose Code
                </span>
                <input
                  type="text"
                  value={purposeCode}
                  onChange={(e) => setPurposeCode(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-[#f8f9fc] px-3 text-xs font-medium text-slate-800 outline-none"
                />
              </label>

              <label className="block">
                <span className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
                  <span>Remittance Memo</span>
                  <span>{memo.length}/80</span>
                </span>
                <input
                  type="text"
                  maxLength={80}
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-[#f8f9fc] px-3 text-xs font-medium text-slate-800 outline-none"
                />
              </label>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-blue-100 bg-[#f0f5ff] p-3">
              <input
                type="checkbox"
                checked={dualCustody}
                onChange={(e) => setDualCustody(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#0e1e38]"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Multi-Signature Dual Custody Verification
                </p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-slate-600">
                  Auto-approved for Managing Patron (Master Token #PATRON-01
                  active). Cryptographic AA record will be logged to sovereign
                  ledger.
                </p>
              </div>
            </label>
          </section>
        </div>

        {/* Right Column */}
        <aside className="space-y-4">
          {/* Institutional Clearance Summary */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Lock size={14} className="text-[#9a7322]" />
                Institutional Clearance Summary
              </h2>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-600">
                T+0 SEC
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Remittance Principal</span>
                <span className="font-bold text-slate-900">
                  ₹ {formattedAmount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Clearing Protocol</span>
                <span className="font-semibold text-emerald-700">
                  • {protocol} Priority Sovereign Rail
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">
                  Interchange &amp; Statutory GST
                </span>
                <span className="font-semibold text-emerald-700">
                  ₹ 0.00{" "}
                  <span className="text-[10px] font-normal text-slate-400">
                    (Patron Exemption)
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Settlement Horizon</span>
                <span className="font-bold text-slate-900">
                  Immediate (Live Direct Liquidity)
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#f0d999] bg-[#fffaf0] px-3 py-2.5 text-[11px]">
              <span className="flex items-center gap-1.5 font-semibold text-[#8d6b20]">
                <Award size={14} />
                Sovereign Mile Accrual (0.2%)
              </span>
              <span className="font-bold text-[#8d6b20]">
                + ₹ {milesEarned} Miles
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Total Net Debit
                </p>
                <p className="text-[10px] text-slate-400">
                  From HDFC Infinia Corp (•••9410)
                </p>
              </div>
              <p className="text-lg font-extrabold text-slate-900">
                ₹ {formattedAmount}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onAction(
                  `Transfer of ₹ ${formattedAmount} sent securely via ${protocol}.`
                )
              }
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#e2c268] to-[#cca43d] px-4 py-2.5 text-xs font-bold text-[#102343] shadow-sm transition hover:from-[#d7b65d] hover:to-[#be9633]"
            >
              <ShieldCheck size={14} />
              Send Securely • ₹ {formattedAmount}
            </button>

            <button
              type="button"
              onClick={() => onAction("Schedule transfer date picker opened.")}
              className="mt-2.5 w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Schedule for Future Date
            </button>

            <p className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-400">
              <ShieldCheck size={13} className="shrink-0 text-emerald-600" />
              Secured via Hardware Security Module (HSM) Level 4
            </p>
          </section>

          {/* Sovereign Proof of Transfer */}
          <section className="rounded-2xl border border-[#e6d090] bg-[#fffdf8] p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9a7322]">
                SOVEREIGN PROOF OF TRANSFER
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[9px] font-bold text-emerald-700">
                • RECONCILED
              </span>
            </div>

            <div className="mt-4 flex flex-col items-center text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#d7b65d] bg-[#fff8e6] text-[#9a7322]">
                <CheckCircle2 size={20} />
              </span>
              <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                Transfer Cleared &amp; Verified
              </h3>
              <p className="mt-1 text-[10px] text-slate-400">
                28 Oct 2025 • 14:32:08 IST • RTGS Node #HYD-09
              </p>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-slate-200/80 bg-white p-3 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase text-slate-400">
                  REFERENCE (UTR)
                </span>
                <span className="font-mono font-bold text-slate-900">
                  UTIB000088921849182
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase text-slate-400">
                  NPCI RR NUMBER
                </span>
                <span className="font-mono font-bold text-slate-900">
                  530291048291
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase text-slate-400">
                  BENEFICIARY ENTITY
                </span>
                <span className="font-bold text-slate-900">
                  {beneficiary.entityName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase text-slate-400">
                  SETTLED AMOUNT
                </span>
                <span className="font-bold text-emerald-700">
                  ₹ {formattedAmount}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onAction("Downloading Transfer Proof PDF...")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download size={12} />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => onAction("Sharing Transfer Advice...")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Share2 size={12} />
                Share Advice
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAmountValue(1500000)}
              className="mt-3 w-full text-center text-[11px] font-bold text-[#9a7322] hover:underline"
            >
              Initiate Another Transfer →
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
