"use client";

import { useEffect, useRef } from "react";
import {
  trackArticleEngaged,
  trackArticleScroll50,
  trackArticleScroll75,
  trackArticleScroll90,
  trackArticleView,
} from "@/lib/analytics";

/**
 * Article analytics — mounted once, in the article page template
 * only, so no per-article edits are ever needed. The template mounts
 * it with key={slug}, so an article→article soft navigation remounts
 * it and every ref below resets — article_view and the scroll events
 * re-fire for the new article (G2).
 *
 * - article_view fires once per slug per page load, on mount.
 * - article_engaged fires once per slug, after 30s of cumulative
 *   VISIBLE time on the article (the timer only advances while the
 *   tab is visible — hidden tabs do not count).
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
  const engagedFired = useRef(false);
  const scroll50Fired = useRef(false);
  const scroll75Fired = useRef(false);
  const scroll90Fired = useRef(false);

  useEffect(() => {
    if (!viewFired.current) {
      viewFired.current = true;
      trackArticleView({
        article_slug: slug,
        article_title: title,
        article_category: category ?? "",
      });
    }
  }, [slug, title, category]);

  // article_engaged: 30s of cumulative VISIBLE time. The 1s tick
  // only advances the counter while the tab is visible, so a reader
  // who switches away mid-article does not count as engaged.
  useEffect(() => {
    let visibleMs = 0;
    let lastTick = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      if (document.visibilityState === "visible") {
        visibleMs += now - lastTick;
      }
      lastTick = now;
      if (!engagedFired.current && visibleMs >= 30_000) {
        engagedFired.current = true;
        trackArticleEngaged({
          article_slug: slug,
          article_title: title,
          article_category: category ?? "",
        });
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [slug, title, category]);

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
        trackArticleScroll75({
          article_slug: slug,
          article_title: title,
          article_category: category ?? "",
        });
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
