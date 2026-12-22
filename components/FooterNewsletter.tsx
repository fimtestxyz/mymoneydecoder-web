"use client";

import { usePathname } from "next/navigation";
import Newsletter from "./Newsletter";
import { EMAIL_SIGNUP_ENABLED } from "@/config/site";

/**
 * The footer's compact newsletter — on every page EXCEPT the
 * homepage (contextual Newsletter ask above the footer), the
 * About page (early in-page ask with the sample issue, Journey
 * Phase 3B), the Freedom Footprint page (its own notify-me
 * form) and the Full Freedom Score page (contextual form under
 * the result). End state: exactly one signup form per page.
 * The footer ask itself stays a one-liner (compact variant).
 *
 * A client component because usePathname is client-only (see
 * node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-pathname.md);
 * Footer itself stays a server component. The wrapper (border +
 * spacing) lives here too, so the homepage renders nothing at all
 * — no stray hairline or gap. No hydration risk: every page of
 * this app is served at its own route path (the vercel.json
 * rewrites only proxy /tools/* and static assets to the legacy
 * calculators app, which serves no page of this app), so the
 * prerendered pathname and the browser pathname always agree.
 */
export default function FooterNewsletter() {
  const pathname = usePathname();
  if (!EMAIL_SIGNUP_ENABLED) return null;
  if (
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/tools/freedom-blueprint" ||
    pathname === "/tools/freedom-calculator"
  )
    return null;
  return (
    <div className="mt-12 border-t border-ivory/15 pt-10">
      <Newsletter source="footer" variant="compact" />
    </div>
  );
}
