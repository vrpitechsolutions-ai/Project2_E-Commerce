import { useState } from "react";
import { ArrowRight, Check, Copy, Mail, MessageSquare, Send, Share2, Sparkles, UserPlus } from "lucide-react";

export function PointsCard() {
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

const CODE = "AURAVIP8821";

export function InviteCard() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try { await navigator.clipboard.writeText(CODE); } catch { /* clipboard blocked */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold"><UserPlus className="h-5 w-5" /> Invite friends, earn ₹500</h2>
      <p className="mt-3 text-slate-600">Gift your network exclusive access to Aura Luxe Reserve and earn ₹500 per approved client.</p>
      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 p-4">
        <div><p className="text-xs uppercase tracking-wider text-slate-500">Your private code</p><p className="font-mono text-lg font-bold">{CODE}</p></div>
        <button onClick={copy} className="flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-2 text-sm font-semibold text-white">
          {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy</>}
        </button>
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm text-slate-500">
        Share via:
        {[MessageSquare, Share2, Mail, Send].map((Icon, i) => (
          <button key={i} aria-label="Share" className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-ink hover:bg-slate-50"><Icon className="h-4 w-4" /></button>
        ))}
      </div>
    </section>
  );
}
