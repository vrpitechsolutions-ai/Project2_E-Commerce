import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

export default function EliteClubCard() {
  const [done, setDone] = useState(false);
  return (
    <section className="rounded-3xl bg-navy-900 p-6 text-white shadow-lg">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1 rounded-full border border-white/20 px-3 py-1"><Sparkles className="h-4 w-4" /> Aura Elite Club</span>
        <span className="font-semibold text-gold-300">Metal Sovereign</span>
      </div>
      <p className="mt-6 font-display text-2xl font-semibold">{done ? "0 Pts Available" : "34,850 Pts Available"}</p>
      <p className="mt-1 text-sm text-slate-300">Approximate cash redemption value:<br /><b className="text-white">{done ? "₹0.00" : "₹17,425.00"}</b></p>
      <p className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 text-sm"><span className="text-slate-400">Privilege Tier</span> &nbsp; <b>2.5% Unlimited Cashback</b></p>
      <button disabled={done} onClick={() => setDone(true)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-300 py-3 text-lg font-bold text-ink disabled:opacity-60">
        {done ? "Points redeemed" : <>Redeem Points <ArrowRight className="h-5 w-5" /></>}
      </button>
    </section>
  );
}
