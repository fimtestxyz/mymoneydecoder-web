"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import { CopyIcon } from "@/components/icons";
import { LinkedInIcon, WhatsAppIcon } from "@/components/SocialIcons";
import { trackShareFreedom, type ShareFreedomMethod } from "@/lib/analytics";
import {
  copyTextToClipboard,
  linkedinShareUrl,
  whatsappShareUrl,
} from "@/lib/share";
import { SITE_URL } from "@/content/site";

/**
 * "Share the Freedom" — the homepage word-of-mouth section.
 *
 * Editorial, not referral: the framing is "share something useful
 * with someone who may need it". No "refer a friend", no discount
 * or reward language, no gamified counters, no excessive icons.
 *
 * Design: a calm sage moment between the pale-sage Featured
 * Articles above (bg-sage/40) and the navy Founder section below —
 * a tonal step down (sage/40 → sage → navy) with gold hairlines
 * top and bottom, so it reads as its own pause rather than a
 * continuation of either neighbour. Token classes only.
 *
 * CTA: the native share sheet where the device offers one
 * (navigator.share); otherwise a quiet inline fallback row —
 * Copy link, LinkedIn, WhatsApp, Email — no pop-ups. LinkedIn
 * sharing uses the share-offsite endpoint only; no LinkedIn
 * profile URL exists and none is invented (content/socials.json:
 * linkedin is null).
 *
 * Tracking: every interaction fires share_mymoneydecoder_click
 * exactly once, with NO once-per-platform guard (see
 * trackShareFreedom in lib/analytics.ts) — this section has a
 * single CTA, so repeat shares are real distribution. A cancelled
 * native sheet fires nothing and shows nothing.
 */

const SHARE_TITLE = "MyMoneyDecoder — Decode Money. Design Freedom.";
const SHARE_TEXT =
  "I found MyMoneyDecoder useful for thinking about money, wealth and financial freedom. You might find it useful too.";

const BODY =
  "Know someone who's thinking seriously about their money, wealth or next chapter in life? Send them MyMoneyDecoder. From building wealth to knowing your Freedom Number, from making your money work harder to deciding what \"enough\" looks like — MyMoneyDecoder helps turn financial questions into clearer decisions.";

const CLOSING =
  "Because when someone understands their money better, they can design their life with more freedom.";

// Email share: subject is the share title, body is the share message,
// a blank line, then the URL — all URL-encoded.
const EMAIL_HREF = `mailto:?subject=${encodeURIComponent(SHARE_TITLE)}&body=${encodeURIComponent(`${SHARE_TEXT}\n\n${SITE_URL}`)}`;

// Envelope — the one fallback icon with no house equivalent (the
// icons.tsx set has no mail icon). currentColor, decorative.
function MailIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
      <polyline points="22 6 12 13 2 6" />
    </svg>
  );
}

const FALLBACK_BUTTON_CLASS =
  "inline-flex items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald";

export default function ShareFreedom() {
  const [showFallback, setShowFallback] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const fire = (share_method: ShareFreedomMethod) => {
    trackShareFreedom({
      share_method,
      page_location: window.location.pathname,
      page_section: "share_freedom",
    });
  };

  const showConfirmation = (message: string) => {
    setConfirmation(message);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setConfirmation(null), 3000);
  };

  const handleShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: SHARE_TITLE,
          text: SHARE_TEXT,
          url: SITE_URL,
        });
        fire("native_share");
        showConfirmation("Ready to share.");
      } catch (error) {
        // Cancelled native sheet (AbortError): show nothing and
        // fire no event. Any other failure reveals the quiet
        // fallback row instead of leaving the visitor stuck.
        if (error instanceof Error && error.name === "AbortError") return;
        setShowFallback(true);
        fire("fallback");
      }
      return;
    }
    setShowFallback(true);
    fire("fallback");
  };

  const copyLink = async () => {
    const ok = await copyTextToClipboard(SITE_URL);
    if (!ok) return;
    fire("copy_link");
    showConfirmation("Link copied — share the freedom.");
  };

  return (
    <section
      id="share-freedom"
      aria-labelledby="share-freedom-heading"
      className="border-y border-gold/50 bg-sage"
    >
      <Reveal>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-navy">
            Share the Freedom
          </p>
          <h2
            id="share-freedom-heading"
            className="mt-4 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl"
          >
            Money is personal. Freedom is worth sharing.
          </h2>
          <p className="mt-6 text-base leading-relaxed text-slate sm:text-lg">
            {BODY}
          </p>
          <p className="mt-6 font-display text-lg leading-relaxed text-navy">
            {CLOSING}
          </p>
          <div className="mt-10">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex w-full items-center justify-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85 sm:w-auto"
            >
              Share MyMoneyDecoder →
            </button>
          </div>
          <p className="mt-5 font-display text-base font-bold text-navy">
            Decode Money. Design Freedom.
          </p>
          {showFallback && (
            <div
              className="mt-8 flex flex-wrap items-center justify-center gap-2"
              role="group"
              aria-label="Share MyMoneyDecoder"
            >
              <button
                type="button"
                onClick={copyLink}
                className={FALLBACK_BUTTON_CLASS}
                aria-label="Copy link to MyMoneyDecoder"
                title="Copy link"
              >
                <CopyIcon className="h-4 w-4 shrink-0" />
                Copy link
              </button>
              <a
                href={linkedinShareUrl(SITE_URL)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => fire("linkedin")}
                className={FALLBACK_BUTTON_CLASS}
                aria-label="Share MyMoneyDecoder on LinkedIn"
                title="Share on LinkedIn"
              >
                <LinkedInIcon className="h-4 w-4 shrink-0" />
                LinkedIn
              </a>
              <a
                href={whatsappShareUrl(SHARE_TEXT, SITE_URL)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => fire("whatsapp")}
                className={FALLBACK_BUTTON_CLASS}
                aria-label="Share MyMoneyDecoder on WhatsApp"
                title="Share on WhatsApp"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                WhatsApp
              </a>
              <a
                href={EMAIL_HREF}
                onClick={() => fire("email")}
                className={FALLBACK_BUTTON_CLASS}
                aria-label="Share MyMoneyDecoder by email"
                title="Share by email"
              >
                <MailIcon className="h-4 w-4 shrink-0" />
                Email
              </a>
            </div>
          )}
          <p
            aria-live="polite"
            className="mt-4 min-h-6 text-sm font-semibold text-emerald"
          >
            {confirmation ?? ""}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
