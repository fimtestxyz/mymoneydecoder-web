"use client";

import { useEffect, useState } from "react";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import { buttonClasses } from "@/lib/button-classes";

/** Fired by BasicFreedomCheck when a result first renders. */
export const BASIC_FREEDOM_RESULT_EVENT = "mmd:basic-freedom-result";

/**
 * MobileCheckBar — sticky bottom bar, homepage only (homepage
 * redesign, 2026-12-11). The sticky nav CTA is desktop-only, so
 * phones get their own persistent way back to the Basic Freedom
 * Check. It appears only after the visitor scrolls past the hero
 * (~600px) so it never duplicates the hero CTA in the first
 * viewport, and it is dismissible for the session (useState only
 * — no storage). The `mobile-check-bar` class is the marker
 * globals.css uses to pad the footer end clear of the bar while
 * it is on screen (a spacer inside the page sits before the
 * footer, so it cannot protect the footer's last lines). Once a
 * Basic Freedom Check result exists the bar hides for good
 * (mobile audit finding 11): the result's own next-step CTA takes
 * over, and "See my Freedom Number" would only compete with it.
 */
export default function MobileCheckBar() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [resultExists, setResultExists] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Cover both orders: a result already in the DOM when this
    // mounts, and one rendered later (the normal path).
    if (document.getElementById("basic-freedom-results")) {
      setResultExists(true);
    }
    const onResult = () => setResultExists(true);
    window.addEventListener(BASIC_FREEDOM_RESULT_EVENT, onResult);
    return () =>
      window.removeEventListener(BASIC_FREEDOM_RESULT_EVENT, onResult);
  }, []);

  if (dismissed || resultExists || !visible) return null;

  return (
    <div className="mobile-check-bar fixed inset-x-0 bottom-[var(--consent-banner-height,0px)] z-50 md:hidden">
      <div className="flex items-center gap-3 border-t border-ivory/15 bg-navy px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(16,35,62,0.35)]">
        <TrackedCtaLink
          href="#basic-freedom-check"
          ctaId="mobile_check_bar"
          ctaLabel="See my Freedom Number"
          location="mobile-bar"
          className={buttonClasses({ variant: "premium", size: "md", className: "min-h-[48px] flex-1" })}
        >
          See my Freedom Number · 2 min
        </TrackedCtaLink>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm text-2xl leading-none text-ivory/70 transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          ×
        </button>
      </div>
    </div>
  );
}
