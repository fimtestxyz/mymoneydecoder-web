import type { ArticleMeta } from "@/lib/mdx";

/**
 * Homepage Top 3 Wealth Insights — ranking data.
 *
 * CLIENT-SAFE: this module is imported by client components
 * (`components/ArticleCard.tsx`, via `components/ArticlesIndex.tsx`),
 * so it must never import Node-only modules (`fs`, `path`) or value
 * imports from `@/lib/mdx` (which imports `fs`). Importing `fs` here
 * broke the build: Turbopack cannot resolve `fs` in the browser bundle
 * (PR #21 preview deployment dpl_6vJidSHB2GoAGs1C3i21v8 failed with
 * "Module not found: Can't resolve 'fs'" in this file and in
 * lib/mdx.ts). The file reading lives in `lib/top-articles-server.ts`,
 * which only server components import.
 *
 * Source of truth is the committed `data/top-articles.json`, written by
 * `scripts/fetch-top-articles.mjs` (GA4 Data API, `screenPageViews` by
 * `pagePath`, rolling 30 days ending yesterday) on every build, and by
 * the daily Vercel Cron rebuild. The file stays hand-editable: a manual
 * edit + deploy updates the Top 3 immediately (the fetch script skips
 * its overwrite when the file was hand-edited — see the script header).
 *
 * Displayed counts are TOTAL views. The GA4 Data API has no "unique
 * page views" metric, so the earlier specs' "unique page views" wording
 * is not literally implementable; total views is the settled metric.
 *
 * Anything that goes wrong with the file (missing, unparseable, wrong
 * shape, unknown slugs) falls back to the newest articles with no
 * counts — the homepage never renders a broken card or a false "0 views".
 */

export type TopArticleEntry = {
  slug: string;
  /** Total GA4 page views in the window; null = backfilled, no count. */
  pageViews: number | null;
};

export type TopArticlesData = {
  /** Date the JSON was last written, YYYY-MM-DD. */
  fetchedAt: string;
  windowStart: string | null;
  windowEnd: string | null;
  articles: TopArticleEntry[];
};

export type TopArticleCard = {
  article: ArticleMeta;
  pageViews: number | null;
};

export type TopArticlesSection = {
  articles: TopArticleCard[];
  /** Null when no JSON exists (fallback ranking, no counts, no footer). */
  fetchedAt: string | null;
};

export const TOP_ARTICLES_COUNT = 3;

/**
 * Pure ranking: take GA4-ranked entries in order, map them to article
 * metadata (unknown slugs — e.g. a removed article — are skipped, never
 * rendered as broken cards), then backfill from the newest articles
 * (`all` is newest-first) with no count until `count` is reached.
 */
export function rankTopArticles(
  ranked: TopArticleEntry[],
  all: ArticleMeta[],
  count = TOP_ARTICLES_COUNT,
): TopArticleCard[] {
  const bySlug = new Map(all.map((article) => [article.slug, article]));
  const picked: TopArticleCard[] = [];
  for (const entry of ranked) {
    if (picked.length >= count) break;
    const article = bySlug.get(entry.slug);
    if (!article) continue;
    if (picked.some((p) => p.article.slug === entry.slug)) continue;
    picked.push({ article, pageViews: entry.pageViews });
  }
  for (const article of all) {
    if (picked.length >= count) break;
    if (picked.some((p) => p.article.slug === article.slug)) continue;
    picked.push({ article, pageViews: null });
  }
  return picked.slice(0, count);
}

/** "12,408 views" (en-SG thousands separators; singular "1 view"). */
export function formatPageViews(views: number): string {
  if (views === 1) return "1 view";
  return `${views.toLocaleString("en-SG")} views`;
}

/** "6 Dec 2026" from a YYYY-MM-DD date (same pattern as ArticleCard). */
export function formatUpdatedDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00+08:00`).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}
