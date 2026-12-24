import { useState } from "react";
import { formatINR } from "../../../utils/formatters";
import { cycles, priceFor, type Cycle, type Product } from "../data";

const KEYCARD_PRICE = 8500;

interface Props {
  product: Product;
  cycle: Cycle;
  onConfirm: (total: number) => void;
}

export default function OrderSummary({ product, cycle, onConfirm }: Props) {
  const [keycard, setKeycard] = useState(true);
  const [liaison, setLiaison] = useState(true);
  const [voucher, setVoucher] = useState(true);

  const base = priceFor(product.price, cycle);
  const addOn = keycard ? KEYCARD_PRICE : 0;
  const rebate = voucher ? Math.round(base * 0.1) : 0;
  const total = base + addOn - rebate;

  const addOns = [
    { title: "Encrypted multi-token keycard", note: "FIDO2 biometric keys, pack of 5", price: "+ ₹8,500", on: keycard, set: setKeycard },
    { title: "Priority 24/7 technical liaison", note: "Dedicated desk for your terminals", price: "Free", on: liaison, set: setLiaison },
  ];

  return (
    <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-24">
      <div className="border-b border-slate-200 bg-slate-50 p-5">
        <h2 className="font-display text-lg font-bold">Order summary</h2>
        <p className="text-sm text-slate-600">Voucher #SUB-8821-OTT</p>
      </div>
      <div className="space-y-4 p-5 text-sm">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <p className="font-semibold">{product.name}</p>
          <p className="text-slate-600">{cycles[cycle].label} license, {cycles[cycle].days} days</p>
          <p className="mt-1 text-lg font-bold">{formatINR(base)}</p>
        </div>

        {addOns.map((a) => (
          <label key={a.title} className="flex cursor-pointer gap-3 rounded-xl border border-slate-200 p-3">
            <input type="checkbox" checked={a.on} onChange={(e) => a.set(e.target.checked)} className="mt-1 accent-navy-900" />
            <span className="flex-1">
              <span className="block font-semibold">{a.title}</span>
              <span className="block text-slate-600">{a.note}</span>
            </span>
            <span className="whitespace-nowrap font-semibold">{a.price}</span>
          </label>
        ))}

        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <span>
            <span className="block font-mono font-bold">PATRON_ELITE_10</span>
            <span className="text-gold-700">{voucher ? "10% rebate applied" : "Not applied"}</span>
          </span>
          <button type="button" onClick={() => setVoucher(!voucher)} className="font-semibold underline">
            {voucher ? "Remove" : "Apply"}
          </button>
        </div>

        <dl className="space-y-2 border-t border-slate-200 pt-4 [&>div]:flex [&>div]:justify-between [&>div]:gap-3">
          <div><dt>Subscription</dt><dd>{formatINR(base)}</dd></div>
          {keycard && <div><dt>Hardware keycards</dt><dd>{formatINR(addOn)}</dd></div>}
          {voucher && <div className="text-gold-700"><dt>Patron rebate (10%)</dt><dd>-{formatINR(rebate)}</dd></div>}
          <div className="text-base font-bold"><dt>Total</dt><dd>{formatINR(total)}</dd></div>
        </dl>

        <button type="button" onClick={() => onConfirm(total)} className="w-full rounded-full bg-ink py-3 font-semibold text-white hover:bg-navy-700">
          Pay from ledger
        </button>
      </div>
    </aside>
  );
}
