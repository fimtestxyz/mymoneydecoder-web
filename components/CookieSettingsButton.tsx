"use client";

import { OPEN_COOKIE_SETTINGS_EVENT } from "@/lib/analytics";

/**
 * Footer "Cookie settings" — the persistent withdrawal path for
 * analytics consent. Clicking clears the stored choice, pushes a
 * denied Consent Mode update, and reopens the consent banner (the
 * listener lives in components/ConsentBanner.tsx).
 */
export default function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))
      }
      className="inline-flex min-h-11 items-center py-2 font-medium text-ivory/80 underline underline-offset-2 transition-colors hover:text-ivory"
    >
      Cookie settings
    </button>
  );
}
