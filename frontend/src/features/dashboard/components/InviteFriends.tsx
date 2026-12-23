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
import { Check, Copy, Mail, MessageSquare, Send, Share2, UserPlus } from "lucide-react";

const CODE = "AURAVIP8821";
// TODO: Replace with the real invite URL once it is available from the backend.
const REFERRAL_URL = `https://auraluxereserve.com/invite/${CODE}`;
const SHARE_TITLE = "Aura Luxe Reserve Invite";
const SHARE_TEXT = `Join me on Aura Luxe Reserve! Use my private invite code ${CODE} for exclusive access: ${REFERRAL_URL}`;

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers without clipboard access (e.g. non-HTTPS pages).
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textArea);
    return copied;
  }
}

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
    {
      name: "WhatsApp",
      icon: MessageSquare,
      action: () => openInNewTab(`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`),
    },
    { name: "More share options", icon: Share2, action: shareNatively },
    {
      name: "Email",
      icon: Mail,
      action: () => {
        const subject = encodeURIComponent("Exclusive invite to Aura Luxe Reserve");
        const body = encodeURIComponent(SHARE_TEXT);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
      },
    },
    {
      name: "Telegram",
      icon: Send,
      action: () =>
        openInNewTab(
          `https://t.me/share/url?url=${encodeURIComponent(REFERRAL_URL)}&text=${encodeURIComponent(SHARE_TEXT)}`,
        ),
    },
  ];

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2.5 shadow-sm min-[240px]:p-5 sm:p-6">
      <h2 className="font-display text-base font-semibold [overflow-wrap:anywhere] min-[240px]:text-xl">
        <Link to={ROUTES.referrals} className="flex items-center gap-2 hover:underline">
          <UserPlus className="h-5 w-5 shrink-0" /> Invite friends, earn ₹500
        </Link>
      <h2 className="flex items-center gap-2 font-display text-base font-semibold [overflow-wrap:anywhere] min-[240px]:text-xl">
        <UserPlus className="h-5 w-5 shrink-0" /> Invite friends, earn ₹500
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
          <p className="break-all font-mono text-sm font-bold min-[240px]:text-lg">{CODE}</p>
        </div>
        <button
          type="button"
          onClick={() => copy(CODE)}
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
    </section>
  );
}
