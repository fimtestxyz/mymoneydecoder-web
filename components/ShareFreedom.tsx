"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import { trackShareFreedom, type ShareFreedomMethod } from "@/lib/analytics";
import { whatsappShareUrl, withUtmSource } from "@/lib/share";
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
 * (navigator.share); where it does not (desktop), the button opens
 * the WhatsApp share URL directly in a new tab. Every share
 * carries ?utm_source=share on the shared URL (withUtmSource in
 * lib/share.ts).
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

// The shared URL, tagged so shares are attributable.
const SHARE_URL = withUtmSource(SITE_URL);

const BODY =
  "Know someone who's thinking seriously about their money, wealth or next chapter in life? Send them MyMoneyDecoder. From building wealth to knowing your Freedom Number, from making your money work harder to deciding what \"enough\" looks like — MyMoneyDecoder helps turn financial questions into clearer decisions.";

const CLOSING =
  "Because when someone understands their money better, they can design their life with more freedom.";

export default function ShareFreedom() {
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

  const openWhatsApp = () => {
    window.open(
      whatsappShareUrl(SHARE_TEXT, SHARE_URL),
      "_blank",
      "noopener,noreferrer",
    );
    fire("whatsapp");
    showConfirmation("Opening WhatsApp…");
  };

  const handleShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: SHARE_TITLE,
          text: SHARE_TEXT,
          url: SHARE_URL,
        });
        fire("native_share");
        showConfirmation("Ready to share.");
      } catch (error) {
        // Cancelled native sheet (AbortError): show nothing and
        // fire no event. Any other failure opens WhatsApp directly
        // instead of leaving the visitor stuck.
        if (error instanceof Error && error.name === "AbortError") return;
        openWhatsApp();
      }
      return;
    }
    openWhatsApp();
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
