"use client";

import { useEffect, useRef } from "react";
import { trackFeaturedSectionView } from "@/lib/analytics";

/**
 * Featured Editorial section impression — fires
 * `featured_section_view` once, when the section enters the viewport
 * (Homepage Featured Articles Enhancement v1.0 §9).
 *
 * Modelled on the proven pattern in
 * components/FreedomScoreSection.tsx (useRef + IntersectionObserver,
 * threshold 0.25, fires once, disconnects, SSR-guarded). FeaturedArticles
 * is a server component, so the tracking lives in this small client
 * leaf: it renders an empty, invisible sentinel as the section's first
 * child and observes the section element itself (found via
 * `closest("section")`), so no wrapper element and no layout change.
 * The section keeps rendering when the observer is unavailable — the
 * event simply does not fire.
 */
export default function FeaturedSectionViewTracker() {
  const sentinelRef = useRef<HTMLSpanElement | null>(null);
  const viewTracked = useRef(false);

  useEffect(() => {
    const el = sentinelRef.current?.closest("section") ?? null;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !viewTracked.current) {
          viewTracked.current = true;
          trackFeaturedSectionView();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <span ref={sentinelRef} aria-hidden="true" />;
}
