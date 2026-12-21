import { useState } from "react";
import { Check, Copy, Mail, MessageSquare, Send, Share2, UserPlus } from "lucide-react";

const CODE = "AURAVIP8821";

export default function InviteFriends() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(CODE);
    } catch {
      void 0;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2.5 shadow-sm min-[240px]:p-5 sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-base font-semibold [overflow-wrap:anywhere] min-[240px]:text-xl">
        <UserPlus className="h-5 w-5 shrink-0" /> Invite friends, earn ₹500
      </h2>
      <p className="mt-3 text-sm text-slate-600 [overflow-wrap:anywhere] min-[360px]:text-base">
        Gift your network exclusive access to Aura Luxe Reserve and earn ₹500 per approved client.
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 min-[240px]:p-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-slate-500">Your private code</p>
          <p className="break-all font-mono text-sm font-bold min-[240px]:text-lg">{CODE}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          className="flex shrink-0 items-center gap-1 rounded-lg bg-navy-900 px-3 py-2 text-sm font-semibold text-white"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" /> Copy
            </>
          )}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
        Share via:
        {[MessageSquare, Share2, Mail, Send].map((Icon, i) => (
          <button
            key={i}
            type="button"
            aria-label="Share"
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-ink hover:bg-slate-50"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    </section>
  );
}
