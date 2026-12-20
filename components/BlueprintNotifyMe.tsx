/**
 * BlueprintNotifyMe — notify-me capture for the future Footprint Report.
 *
 * A thin client wrapper around the shared Newsletter form (Kit via
 * /api/newsletter): the Footprint page is a server component, so it
 * cannot pass the interest-click callback itself. Submitting the form
 * fires `blueprint_interest_click` — interest in the future report,
 * never a purchase yet: planned S$29–S$49, no checkout and no paid
 * product. No new API route; the signup lands on the same Kit form as
 * the newsletter (see the `source: "blueprint"` note in
 * components/Newsletter.tsx).
 */
"use client";

import Newsletter from "@/components/Newsletter";
import { trackBlueprintInterestClick } from "@/lib/analytics";

export default function BlueprintNotifyMe() {
  return (
    <Newsletter
      variant="blueprint"
      source="blueprint"
      onSubmitClick={trackBlueprintInterestClick}
    />
  );
}
