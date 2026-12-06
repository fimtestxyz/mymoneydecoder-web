import fs from "fs";
import path from "path";
import { getAllArticleMeta, type ArticleMeta } from "@/lib/mdx";

/**
 * Homepage Top 3 Wealth Insights — ranking data.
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

const TOP_ARTICLES_PATH = path.join(process.cwd(), "data", "top-articles.json");

/** Read and validate the committed ranking file; null on any problem. */
export function readTopArticlesData(): TopArticlesData | null {
  let raw: string;
  try {
    raw = fs.readFileSync(TOP_ARTICLES_PATH, "utf8");
  } catch {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const data = parsed as Partial<TopArticlesData>;
  if (typeof data.fetchedAt !== "string" || !Array.isArray(data.articles)) {
    return null;
  }
  const articles: TopArticleEntry[] = [];
  for (const entry of data.articles) {
    if (!entry || typeof entry !== "object") continue;
    const slug = (entry as { slug?: unknown }).slug;
    const pageViews = (entry as { pageViews?: unknown }).pageViews;
    if (typeof slug !== "string") continue;
    if (
      pageViews !== null &&
      (typeof pageViews !== "number" || !Number.isFinite(pageViews))
    ) {
      continue;
    }
    articles.push({ slug, pageViews });
  }
  return {
    fetchedAt: data.fetchedAt,
    windowStart: typeof data.windowStart === "string" ? data.windowStart : null,
    windowEnd: typeof data.windowEnd === "string" ? data.windowEnd : null,
    articles,
  };
}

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

/** The homepage section data: ranked articles + the file's fetch date. */
export function getTopArticlesSection(): TopArticlesSection {
  const all = getAllArticleMeta();
  const data = readTopArticlesData();
  if (!data) {
    return {
      articles: all
        .slice(0, TOP_ARTICLES_COUNT)
        .map((article) => ({ article, pageViews: null })),
      fetchedAt: null,
    };
  }
  return {
    articles: rankTopArticles(data.articles, all),
    fetchedAt: data.fetchedAt,
  };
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
