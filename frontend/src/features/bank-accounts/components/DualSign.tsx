import { ShieldCheck } from "lucide-react";
export default function DualSign() {
  return (
              <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <h3 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck size={16} className="text-amber-700" /> Dual-Signature Clearance</h3>
                <p className="mt-2 border-b border-slate-100 pb-3 text-[11px] text-slate-500">Removing an active corporate rail requires secondary biometric sign-off from your designated Family Office Controller.</p>
                <p className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] font-semibold">Secondary Signer: Adv. Rajesh K.<span className="font-mono text-emerald-600">Active Standby</span></p>
              </div>
  );
}
