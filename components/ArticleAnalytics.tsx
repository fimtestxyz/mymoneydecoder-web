"use client";

import { useEffect, useRef } from "react";
import { trackArticleScroll75, trackArticleView } from "@/lib/analytics";

/**
 * Article analytics — mounted once, in the article page template
 * only, so no per-article edits are ever needed.
 *
 * - article_view fires once per slug per page load, on mount.
 * - scroll_75 fires once per page load when the reader has passed
 *   75% of the article body. Progress is measured against the
 *   <article> element itself (how much of it has passed the bottom
 *   of the viewport), not against the page or the floating share
 *   button. An article shorter than the viewport counts once it has
 *   been fully shown.
 */
export default function ArticleAnalytics({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const viewFired = useRef(false);
  const scrollFired = useRef(false);

  useEffect(() => {
    if (!viewFired.current) {
      viewFired.current = true;
      trackArticleView({ article_slug: slug, article_title: title });
    }
  }, [slug, title]);

  useEffect(() => {
    const checkScroll = () => {
      if (scrollFired.current) return;
      const article = document.querySelector("article");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      if (rect.height <= 0) return;
      const progress =
        (window.innerHeight - rect.top) / rect.height;
      const fullyVisible =
        rect.height <= window.innerHeight &&
        rect.bottom <= window.innerHeight;
      if (progress >= 0.75 || fullyVisible) {
        scrollFired.current = true;
        trackArticleScroll75({ article_slug: slug, article_title: title });
        window.removeEventListener("scroll", checkScroll);
      }
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, [slug, title]);

  return null;
}
