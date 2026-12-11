"use client";

import { useEffect, useState } from "react";
import TrackedCtaLink from "@/components/TrackedCtaLink";

/**
 * MobileCheckBar — sticky bottom bar, homepage only (homepage
 * redesign, 2026-12-11). The sticky nav CTA is desktop-only, so
 * phones get their own persistent way back to the Basic Freedom
 * Check. It appears only after the visitor scrolls past the hero
 * (~600px) so it never duplicates the hero CTA in the first
 * viewport, and it is dismissible for the session (useState only
 * — no storage). The homepage renders a spacer of the same height
 * below it so the bar never covers footer content.
 */
export default function MobileCheckBar() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (dismissed || !visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 md:hidden">
      <div className="flex items-center gap-3 border-t border-ivory/15 bg-navy px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(16,35,62,0.35)]">
        <TrackedCtaLink
          href="#basic-freedom-check"
          ctaId="mobile_check_bar"
          ctaLabel="See my Basic Freedom Score"
          location="mobile-bar"
          className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-sm bg-ivory px-4 py-3 font-display text-base font-semibold text-navy transition-colors hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          See my Basic Freedom Score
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
