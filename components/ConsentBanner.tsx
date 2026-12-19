"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  clearStoredConsentChoice,
  deleteAnalyticsCookies,
  getStoredConsentChoice,
  OPEN_COOKIE_SETTINGS_EVENT,
  pushConsentUpdate,
  storeConsentChoice,
  type ConsentChoice,
} from "@/lib/analytics";
import { buttonClasses } from "@/lib/button-classes";

/**
 * Consent banner (Consent Mode v2, G12).
 *
 * - Defaults are DENIED, set by the inline stub in app/layout.tsx
 *   BEFORE the GTM script loads — nothing is granted before the
 *   visitor chooses.
 * - One clear Accept and one clear Decline, no dark patterns. Accept
 *   grants analytics_storage only; the advertising consent types stay
 *   denied either way because the site runs no advertising product.
 *   Decline leaves everything denied.
 * - The banner is a bottom bar: it never blocks the page content,
 *   and the page stays scrollable behind it.
 * - The choice is stored in localStorage (`mmd-consent`). Returning
 *   visitors get their stored choice re-applied on load (the stub's
 *   `wait_for_update: 500` gives this up to 500ms to land before
 *   tags fire). The footer's "Cookie settings" control clears the
 *   stored choice, pushes a denied update, and reopens this banner,
 *   so consent can be withdrawn as easily as it was given.
 * - Declining is not a punishment: analytics still works in
 *   consent-denied mode (cookieless pings / modelling only).
 */
export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  // Publish the banner height so other fixed bottom elements
  // (mobile check bar, share FAB, filter pill) sit above it, and
  // pad the page bottom so footer content stays reachable.
  useEffect(() => {
    if (!visible || !bannerRef.current) return;
    const el = bannerRef.current;
    const apply = () => {
      const h = `${el.offsetHeight}px`;
      document.documentElement.style.setProperty(
        "--consent-banner-height",
        h,
      );
      document.body.style.paddingBottom = h;
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty(
        "--consent-banner-height",
      );
      document.body.style.paddingBottom = "";
    };
  }, [visible]);

  useEffect(() => {
    const stored = getStoredConsentChoice();
    if (stored) {
      // Returning visitor — re-apply the stored choice, no banner.
      pushConsentUpdate(stored);
    } else {
      setVisible(true);
    }
    function reopen() {
      // Withdrawal path: forget the stored choice, delete any
      // analytics cookies already set, and fall back to denied
      // until the reader chooses again.
      clearStoredConsentChoice();
      deleteAnalyticsCookies();
      pushConsentUpdate("denied");
      setVisible(true);
    }
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    return () =>
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  function choose(choice: ConsentChoice) {
    storeConsentChoice(choice);
    // Declining after an earlier accept in this browser must also
    // remove the identifier cookies that accept set.
    if (choice === "denied") deleteAnalyticsCookies();
    pushConsentUpdate(choice);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      ref={bannerRef}
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-navy/20 bg-navy px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 text-ivory shadow-2xl sm:px-6"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm leading-relaxed text-ivory/90">
          We use Google Analytics to see how the site is used — page
          views, calculator usage and choices such as funding or
          lifestyle options, never exact figures, your name or
          email. Accepting
          allows analytics cookies only (we run no advertising), so
          events are tied to a cookie identifier. If you decline, no
          analytics cookies are set, though Google may still receive
          limited cookieless signals — and Vercel Analytics records page
          views either way. We remember your choice on this device
          until you change it via “Cookie settings” in the footer.
          Read the{" "}
          <Link
            href="/legal/privacy"
            className="font-semibold text-ivory underline underline-offset-2 hover:text-gold"
          >
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex w-full shrink-0 gap-3 sm:w-auto">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="min-h-11 flex-1 rounded-full border border-ivory/60 px-6 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:border-ivory sm:flex-none"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className={buttonClasses({ variant: "primary", size: "sm", className: "min-h-11 flex-1 sm:flex-none" })}
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
