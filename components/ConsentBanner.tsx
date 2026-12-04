"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getStoredConsentChoice,
  pushConsentUpdate,
  storeConsentChoice,
  type ConsentChoice,
} from "@/lib/analytics";

/**
 * Consent banner (Consent Mode v2, G12).
 *
 * - Defaults are DENIED, set by the inline stub in app/layout.tsx
 *   BEFORE the GTM script loads — nothing is granted before the
 *   visitor chooses.
 * - One clear Accept and one clear Decline, no dark patterns. Accept
 *   grants analytics + ads (a single choice, by design — there is no
 *   separate marketing toggle); Decline leaves everything denied.
 * - The banner is a bottom bar: it never blocks the page content,
 *   and the page stays scrollable behind it.
 * - The choice is stored in localStorage (`mmd-consent`) and the
 *   banner never reappears after a choice. Returning visitors get
 *   their stored choice re-applied on load (the stub's
 *   `wait_for_update: 500` gives this up to 500ms to land before
 *   tags fire).
 * - Declining is not a punishment: analytics still works in
 *   consent-denied mode (cookieless pings / modelling only).
 */
export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = getStoredConsentChoice();
    if (stored) {
      // Returning visitor — re-apply the stored choice, no banner.
      pushConsentUpdate(stored);
      return;
    }
    setVisible(true);
  }, []);

  function choose(choice: ConsentChoice) {
    storeConsentChoice(choice);
    pushConsentUpdate(choice);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-navy/20 bg-navy px-4 py-4 text-ivory shadow-2xl sm:px-6"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm leading-relaxed text-ivory/90">
          We use cookies for anonymous analytics (Google Analytics) so we
          can see how the site is used. No advertising profiles, no sale
          of personal data. Read the{" "}
          <Link
            href="/legal/privacy"
            className="font-semibold text-ivory underline underline-offset-2 hover:text-gold"
          >
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="rounded-full border border-ivory/60 px-6 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:border-ivory"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="rounded-full bg-emerald px-6 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
