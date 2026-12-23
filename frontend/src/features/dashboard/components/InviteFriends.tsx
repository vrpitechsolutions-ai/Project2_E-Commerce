import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, Mail, MessageSquare, Send, Share2, UserPlus } from "lucide-react";
import { ROUTES } from "../../../utils/constants";
import {
  copyToClipboard,
  EMAIL_URL,
  INVITE_CODE,
  REFERRAL_URL,
  SHARE_TEXT,
  SHARE_TITLE,
  TELEGRAM_URL,
  WHATSAPP_URL,
} from "../../../utils/invite";

function openInNewTab(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export default function InviteFriends() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy(text: string) {
    if (await copyToClipboard(text)) setCopied(true);
  }

  async function shareNatively() {
    if (!navigator.share) {
      await copy(SHARE_TEXT);
      return;
    }
    try {
      await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: REFERRAL_URL });
    } catch {
      // The user closed the share sheet.
    }
  }

  const shareOptions = [
    { name: "WhatsApp", icon: MessageSquare, action: () => openInNewTab(WHATSAPP_URL) },
    { name: "More share options", icon: Share2, action: shareNatively },
    { name: "Email", icon: Mail, action: () => (window.location.href = EMAIL_URL) },
    { name: "Telegram", icon: Send, action: () => openInNewTab(TELEGRAM_URL) },
  ];

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2.5 shadow-sm min-[240px]:p-5 sm:p-6">
      <h2 className="font-display text-base font-semibold [overflow-wrap:anywhere] min-[240px]:text-xl">
        <Link to={ROUTES.referrals} className="flex items-center gap-2 hover:underline">
          <UserPlus className="h-5 w-5 shrink-0" /> Invite friends, earn ₹500
        </Link>
      </h2>
      <p className="mt-3 text-sm text-slate-600 [overflow-wrap:anywhere] min-[360px]:text-base">
        Gift your network exclusive access to Aura Luxe Reserve and earn ₹500 per approved client.
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 min-[240px]:p-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-slate-500">Your private code</p>
          <p className="break-all font-mono text-sm font-bold min-[240px]:text-lg">{INVITE_CODE}</p>
        </div>
        <button
          type="button"
          onClick={() => copy(INVITE_CODE)}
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
        {shareOptions.map(({ name, icon: Icon, action }) => (
          <button
            key={name}
            type="button"
            onClick={action}
            aria-label={`Share via ${name}`}
            title={name}
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-ink hover:bg-slate-50"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>

      <Link
        to={ROUTES.referrals}
        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-gold-700 hover:underline"
      >
        View referral program <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}