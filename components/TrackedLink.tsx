"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  trackArticleClick,
  trackCtaClick,
  trackExploreAllArticlesClick,
  trackFeaturedArticleClick,
  trackFullFreedomScoreClick,
  trackPillarClick,
  trackRelatedArticleClick,
  trackWealthToolClick,
} from "@/lib/analytics";

/**
 * TrackedLink — a next/link that fires one or more §6.4 analytics
 * events on click (Website Enhancement spec §6.4). Server components
 * cannot attach onClick handlers, so the tracking lives in this
 * small client leaf instead of turning whole pages client-side.
 *
 * Every event here carries only slugs / titles / locations — no
 * financial inputs, no PII, ever. A link with an empty `events`
 * list behaves exactly like a plain Link.
 */
export type TrackedClickEvent =
  | { event: "pillar_click"; pillar: string; location: string }
  | { event: "wealth_tool_click"; tool: string; location: string }
  | {
      event: "article_click";
      article_slug: string;
      article_title?: string;
      location: string;
    }
  | { event: "full_freedom_score_click"; location: string }
  | {
      event: "cta_click";
      cta_id: string;
      cta_label: string;
      destination: string;
      location: string;
    }
  | {
      event: "featured_article_click";
      article_title: string;
      article_position: number;
      article_url: string;
    }
  | { event: "explore_all_articles_click" }
  | {
      event: "related_article_click";
      article_slug: string;
      article_title: string;
      related_article_slug: string;
      related_article_title: string;
      section: string;
    };

export default function TrackedLink({
  href,
  events,
  className,
  ariaLabel,
  onClick,
  children,
}: {
  href: string;
  events: TrackedClickEvent[];
  className?: string;
  ariaLabel?: string;
  /** Extra click work (e.g. writing a carry-forward payload on
   *  this device) — runs before navigation, never sends figures
   *  to analytics. */
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      aria-label={ariaLabel}
      onClick={() => {
        onClick?.();
        for (const tracked of events) {
          if (tracked.event === "pillar_click") {
            trackPillarClick({
              pillar: tracked.pillar,
              location: tracked.location,
            });
          } else if (tracked.event === "wealth_tool_click") {
            trackWealthToolClick({
              tool: tracked.tool,
              location: tracked.location,
            });
          } else if (tracked.event === "article_click") {
            trackArticleClick({
              article_slug: tracked.article_slug,
              article_title: tracked.article_title,
              location: tracked.location,
            });
          } else if (tracked.event === "featured_article_click") {
            trackFeaturedArticleClick({
              article_title: tracked.article_title,
              article_position: tracked.article_position,
              article_url: tracked.article_url,
            });
          } else if (tracked.event === "related_article_click") {
            trackRelatedArticleClick({
              article_slug: tracked.article_slug,
              article_title: tracked.article_title,
              related_article_slug: tracked.related_article_slug,
              related_article_title: tracked.related_article_title,
              section: tracked.section,
            });
          } else if (tracked.event === "explore_all_articles_click") {
            trackExploreAllArticlesClick();
          } else if (tracked.event === "cta_click") {
            trackCtaClick({
              cta_id: tracked.cta_id,
              cta_label: tracked.cta_label,
              destination: tracked.destination,
              location: tracked.location,
            });
          } else {
            trackFullFreedomScoreClick({ location: tracked.location });
          }
        }
      }}
    >
      {children}
    </Link>
  );
}
