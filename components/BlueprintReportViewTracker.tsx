"use client";

import { useEffect, useRef } from "react";
import { trackBlueprintReportView } from "@/lib/analytics";

/**
 * Fires blueprint_report_view once per mount on the sales page.
 * Enum-only payload (location); no figures, no PII. The event
 * needs one GTM tag before it lands in GA4 — see
 * trackBlueprintReportView in lib/analytics.ts.
 */
export default function BlueprintReportViewTracker() {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackBlueprintReportView();
  }, []);
  return null;
}
