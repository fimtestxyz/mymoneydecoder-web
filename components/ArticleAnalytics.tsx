"use client";

import { useEffect, useRef } from "react";
import {
  trackArticleScroll50,
  trackArticleScroll75,
  trackArticleScroll90,
  trackArticleView,
} from "@/lib/analytics";

/**
 * Article analytics — mounted once, in the article page template
 * only, so no per-article edits are ever needed.
 *
 * - article_view fires once per slug per page load, on mount.
 * - scroll_50 / scroll_75 / scroll_90 fire once per page load each
 *   when the reader has passed that share of the article body.
 *   Progress is measured against the <article> element itself (how
 *   much of it has passed the bottom of the viewport), not against
 *   the page or the floating share button. An article shorter than
 *   the viewport counts once it has been fully shown.
 */
export default function ArticleAnalytics({
  slug,
  title,
  category,
}: {
  slug: string;
  title: string;
  /** Pillar slug, e.g. "life-and-money" — carried on scroll events. */
  category?: string;
}) {
  const viewFired = useRef(false);
  const scroll50Fired = useRef(false);
  const scroll75Fired = useRef(false);
  const scroll90Fired = useRef(false);

  useEffect(() => {
    if (!viewFired.current) {
      viewFired.current = true;
      trackArticleView({ article_slug: slug, article_title: title });
    }
  }, [slug, title]);

  useEffect(() => {
    const checkScroll = () => {
      const article = document.querySelector("article");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      if (rect.height <= 0) return;
      const progress = (window.innerHeight - rect.top) / rect.height;
      const fullyVisible =
        rect.height <= window.innerHeight &&
        rect.bottom <= window.innerHeight;
      const params = {
        article_slug: slug,
        article_title: title,
        article_category: category ?? "",
      };
      if (!scroll50Fired.current && (progress >= 0.5 || fullyVisible)) {
        scroll50Fired.current = true;
        trackArticleScroll50(params);
      }
      if (!scroll75Fired.current && (progress >= 0.75 || fullyVisible)) {
        scroll75Fired.current = true;
        trackArticleScroll75({ article_slug: slug, article_title: title });
      }
      if (!scroll90Fired.current && (progress >= 0.9 || fullyVisible)) {
        scroll90Fired.current = true;
        trackArticleScroll90(params);
      }
      if (
        scroll50Fired.current &&
        scroll75Fired.current &&
        scroll90Fired.current
      ) {
        window.removeEventListener("scroll", checkScroll);
      }
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, [slug, title, category]);

  return null;
}
