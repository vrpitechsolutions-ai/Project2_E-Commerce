import { useEffect, useState } from "react";
import { Check, Copy, Link2, Mail, MessageCircle, MessageSquare } from "lucide-react";
import {
  copyToClipboard,
  EMAIL_URL,
  INVITE_CODE,
  REFERRAL_URL,
  SMS_URL,
  WHATSAPP_URL,
} from "../../../utils/invite";

type CopiedItem = "code" | "link" | null;

const pill =
  "flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10";

export default function InviteHero() {
  const [copied, setCopied] = useState<CopiedItem>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy(item: Exclude<CopiedItem, null>, text: string) {
    if (await copyToClipboard(text)) setCopied(item);
  }

  return (
    <section className="grid gap-6 rounded-3xl bg-navy-900 p-5 text-white shadow-lg sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-300">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-300" /> Private citadel invitation
        </span>
        <h2 className="mt-3.5 max-w-md font-display text-2xl font-semibold leading-tight sm:text-3xl">
          Share Private Tier Privilege
        </h2>
        <p className="mt-2.5 max-w-md text-xs leading-relaxed text-slate-300 sm:text-sm">
          Bestow direct fast-track sovereign membership accession upon institutional peers, board partners, and fellow
          founders. Receive ₹500.00 vault liquidity per verified accession.
        </p>

        <p className="mt-5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Your dedicated access passcode
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-4 rounded-xl border border-white/20 px-4 py-2">
            <span className="font-mono text-base font-bold text-gold-300">{INVITE_CODE}</span>
            <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400">TIER-I CODE</span>
          </div>
          <button
            type="button"
            onClick={() => copy("code", INVITE_CODE)}
            className="flex items-center gap-1.5 rounded-xl bg-gold-300 px-4 py-2 text-xs font-bold text-ink shadow"
          >
            {copied === "code" ? (
              <>
                <Check className="h-4 w-4" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" /> Copy Code
              </>
            )}
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="text-sm text-slate-400">Direct Dispatch:</span>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={pill}>
            <MessageSquare className="h-4 w-4" /> WhatsApp
          </a>
          <a href={SMS_URL} className={pill}>
            <MessageCircle className="h-4 w-4" /> iMessage / SMS
          </a>
          <a href={EMAIL_URL} className={pill}>
            <Mail className="h-4 w-4" /> Email Invitation
          </a>
          <button type="button" onClick={() => copy("link", REFERRAL_URL)} className={pill}>
            {copied === "link" ? (
              <>
                <Check className="h-4 w-4" /> Link copied
              </>
            ) : (
              <>
                <Link2 className="h-4 w-4" /> Copy Direct Link
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[260px] rounded-2xl bg-white p-6 text-center text-ink shadow-lg">
        {/* TODO: Replace with a real QR code that encodes REFERRAL_URL (e.g. qrcode.react). */}
        <div aria-hidden="true" className="relative mx-auto aspect-square w-36 rounded-xl border border-slate-200 bg-slate-50">
          {["left-4 top-4", "right-4 top-4", "bottom-4 left-4"].map((position) => (
            <span key={position} className={`absolute ${position} h-8 w-8 rounded-md border-[5px] border-ink`} />
          ))}
        </div>
        <p className="mt-4 font-semibold">VIP Fast-Track Pass</p>
        <p className="mt-1 text-sm text-slate-500">Scan with camera for instant onboarding</p>
      </div>
    </section>
  );
}