"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * Sticky mini-CTA — article pages only (Journey Phase 4).
 *
 * Mounted solely from app/(marketing)/articles/[slug]/page.tsx, so it
 * never renders on the homepage (and cannot overlap the homepage
 * bottom bar) or on tool/pillar pages.
 *
 * Destination choice: Step 1 of the journey, "See your number", via
 * the free Basic Freedom Score on the homepage
 * (/#basic-freedom-check) rather than the full Freedom Score at
 * /tools/freedom-calculator. Articles are top-of-journey reading;
 * the basic check is the lower-friction first step and matches the
 * calculator-first homepage spine. The full score remains the
 * Step 2 destination from the basic check's own result screen.
 *
 * Behaviour:
 * - Hidden on arrival; appears only after the reader has scrolled
 *   past the intro (the greater of 480px or 75% of the viewport).
 * - Dismissible. Dismissal is session-only (sessionStorage): it
 *   survives article-to-article navigation within the session and
 *   is forgotten when the tab/session ends. Nothing else is stored.
 * - Positioned bottom-left with room reserved on the right so it
 *   never covers the floating share button (bottom-right, z-40);
 *   bottom offset includes the device safe-area inset and the
 *   consent-banner height var, so on a first visit it sits above
 *   the banner (z-50) instead of entirely underneath it — the
 *   same offset MobileCheckBar / the articles pill / share FAB
 *   already use. The `article-sticky-cta` class is the marker
 *   globals.css uses to pad the footer end clear of this pill. It is a
 *   compact pill, not a full-width bar, so article text and the
 *   table of contents stay usable around it.
 * - Entrance is a short fade/rise under `motion-safe:` only;
 *   prefers-reduced-motion users get it instantly with no
 *   transition. Focus is never moved when it appears.
 * - Analytics: article_sticky_cta_click / _dismiss with slug,
 *   pillar and destination only. No financial inputs or figures
 *   are ever sent (there are none on an article page to send).
 */

const DISMISS_KEY = "mmd-article-sticky-cta-dismissed";
const DESTINATION = "/#basic-freedom-check";

export default function ArticleStickyCta({
  articleSlug,
  articleCategory,
}: {
  articleSlug: string;
  /** Pillar slug, e.g. "life-and-money" — carried on click events. */
  articleCategory?: string;
}) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  // Session-only dismissal check, after mount (sessionStorage is
  // unavailable during SSR; starting dismissed also avoids a flash
  // of the CTA before the scroll threshold is crossed).
  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      // Storage unavailable (private mode) — show the CTA; dismissal
      // then lasts for this page view only.
      setDismissed(false);
    }
  }, []);

  useEffect(() => {
    if (dismissed) return;
    const onScroll = () => {
      const threshold = Math.max(480, window.innerHeight * 0.75);
      setVisible(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [dismissed]);

  if (dismissed || !visible) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Storage unavailable — dismissal holds for this page view.
    }
    trackEvent("article_sticky_cta_dismiss", {
      article_slug: articleSlug,
      article_category: articleCategory ?? "",
      destination: "basic-freedom-check",
      location: "article-sticky-cta",
    });
  };

  return (
    <div
      role="region"
      aria-label="See your freedom number"
      className="article-sticky-cta fixed left-4 right-24 z-30 sm:left-6 sm:right-auto sm:max-w-md motion-safe:animate-[article-sticky-cta-in_300ms_ease-out] motion-reduce:transition-none"
      style={{
        bottom:
          "calc(1rem + env(safe-area-inset-bottom, 0px) + var(--consent-banner-height, 0px))",
      }}
    >
      <style>{`@keyframes article-sticky-cta-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } } @media (prefers-reduced-motion: reduce) { @keyframes article-sticky-cta-in { from { opacity: 1; transform: none; } to { opacity: 1; transform: none; } } }`}</style>
      <div className="flex items-center gap-3 rounded-full border border-gold/40 bg-navy py-2 pl-4 pr-2 shadow-xl">
        <p className="hidden min-w-0 flex-1 text-sm leading-snug text-ivory min-[420px]:block">
          <span className="block truncate font-bold">Step 1 · See your number</span>
          <span className="hidden truncate text-ivory/75 min-[420px]:block">
            Your Freedom Number — quick check
          </span>
        </p>
        <Link
          href={DESTINATION}
          aria-label="See my Freedom Number with the free quick check"
          onClick={() =>
            trackEvent("article_sticky_cta_click", {
              article_slug: articleSlug,
              article_category: articleCategory ?? "",
              destination: "basic-freedom-check",
              location: "article-sticky-cta",
            })
          }
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-gold px-3 text-sm min-[420px]:flex-none sm:px-4 font-bold text-navy hover:bg-gold/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
        >
          See my Freedom Number
        </Link>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss the See your number prompt"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg leading-none text-ivory/75 hover:bg-ivory/10 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
  );
}
