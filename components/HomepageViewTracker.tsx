"use client";

import { useEffect, useRef } from "react";
import { trackHomepageView } from "@/lib/analytics";

/**
 * HomepageViewTracker — fires `homepage_view` once per homepage
 * mount (Website Enhancement spec §6.4). The funnel denominator for
 * the homepage → Basic Freedom Check start rate. Distinct from the
 * GTM Google tag's initial-load `page_view` and the code-side
 * soft-nav `page_view`, so it does not double-count with Enhanced
 * Measurement's page_view. Renders nothing.
 */
export default function HomepageViewTracker() {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackHomepageView();
  }, []);
  return null;
}
