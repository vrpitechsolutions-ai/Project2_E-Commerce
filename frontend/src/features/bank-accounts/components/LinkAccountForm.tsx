import { useState, type ReactNode } from "react";
import { Building2, CircleCheck, Lock, X } from "lucide-react";
import { gold } from "../data";
 
const input = "w-full rounded-lg border border-slate-200 px-3 py-2.5 font-mono text-xs outline-none focus:border-[#c9a14a]";
 
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
<label className="block text-[11px] font-semibold text-slate-800">
<span className="mb-1.5 block">{label}</span>
      {children}
</label>
  );
}
 
type Props = {
  blank: boolean;
  onClose: () => void;
  onLink: (accNo: string, ifsc: string, kind: string, makePrimary: boolean) => void;
};
 
export default function LinkAccountForm({ blank, onClose, onLink }: Props) {
  const [accNo, setAccNo] = useState(blank ? "" : "006010200034120");
  const [confirmNo, setConfirmNo] = useState(blank ? "" : "006010200034120");
  const [kind, setKind] = useState("Current");
  const [ifsc, setIfsc] = useState(blank ? "" : "HDFC0000060");
  const [upi, setUpi] = useState(blank ? "" : "vikramaditya@okhdfcbank");
  const [makePrimary, setMakePrimary] = useState(!blank);
  const match = /^\d{9,18}$/.test(accNo) && accNo === confirmNo;
  const ifscOk = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);
  const upiOk = upi === "" || /^[\w.-]+@\w+$/.test(upi);
 
  const submit = () => {
    if (match && ifscOk && upiOk) onLink(accNo, ifsc, kind, makePrimary);
  };
 
  return (
<form id="link-form" onSubmit={(e) => { e.preventDefault(); submit(); }} className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-lg">
<div className="flex items-center gap-3 border-b border-slate-100 bg-blue-50/50 p-4">
<Building2 size={20} className="shrink-0 text-amber-700" />
<div className="flex-1">
<h3 className="text-sm font-bold">Link Institutional Bank Account</h3>
<p className="text-[11px] text-slate-500">Direct clearing integration via sovereign RTGS/NEFT rails</p>
</div>
<span className="hidden items-center gap-1 rounded-full bg-blue-100 px-3 py-1 font-mono text-[10px] sm:flex"><Lock size={10} /> RBI 256-Bit Encrypted</span>
<button type="button" aria-label="Close" onClick={onClose}><X size={16} /></button>
</div>
<div className="space-y-4 p-4">
<Field label="Account Holder Name"><input className={`${input} bg-slate-50`} value="Vikramaditya Singhania" readOnly /></Field>
<div className="grid gap-3 sm:grid-cols-2">
<Field label="Account Number"><input className={input} value={accNo} onChange={(e) => setAccNo(e.target.value)} /></Field>
<Field label="Confirm Account Number">
<div className="relative">
<input className={`${input} ${match ? "border-emerald-600" : "border-red-400"}`} value={confirmNo} onChange={(e) => setConfirmNo(e.target.value)} />
                        {match && <CircleCheck size={15} className="absolute right-3 top-2.5 text-emerald-600" />}
</div>
</Field>
</div>
<Field label="IFSC Code"><input className={input} value={ifsc} maxLength={11} onChange={(e) => setIfsc(e.target.value.toUpperCase())} /></Field>
<div className="flex flex-wrap justify-between gap-2 rounded-lg bg-blue-50 p-3 text-[11px]">
                    {ifsc === "HDFC0000060" ? "HDFC Bank — Fort Branch, Mumbai" : ifsc || "IFSC code likho"} <b className={ifscOk ? "text-emerald-700" : "text-red-600"}>{ifscOk ? "Valid format" : "Invalid IFSC"}</b>
</div>
<div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {["Current", "Savings", "Escrow Custody"].map((k) => (
<button type="button" key={k} onClick={() => setKind(k)} className={`cursor-pointer rounded-lg border py-2 text-xs ${kind === k ? "border-slate-900 bg-blue-50 font-bold" : "border-slate-400 text-slate-900 hover:border-slate-900 hover:bg-slate-50"}`}>
                        {kind === k ? "◉" : "○"} {k}
</button>
                    ))}
</div>
<Field label="VPA / Institutional UPI Rail (Optional)"><input className={input} value={upi} onChange={(e) => setUpi(e.target.value)} /></Field>
<label className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px]">
<input type="checkbox" checked={makePrimary} onChange={(e) => setMakePrimary(e.target.checked)} className="mt-0.5 accent-[#14234a]" />
<span><b className="block">Set as Primary Settlement Rail</b><span className="text-slate-500">All incoming escrow tranches, liquidity sweeps, and private equity distributions will route here automatically.</span></span>
</label>
<div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
<button type="button" onClick={onClose} className="rounded-full border border-slate-200 px-5 py-2 text-xs font-bold">Cancel</button>
<button disabled={!match || !ifscOk || !upiOk} className={`rounded-full px-5 py-2 text-xs font-bold disabled:opacity-50 ${gold}`}>Link & Verify Account</button>
</div>
</div>
</form>
  );
}