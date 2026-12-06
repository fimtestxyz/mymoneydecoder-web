import fs from "fs";
import path from "path";
import { getAllArticleMeta } from "@/lib/mdx";
import {
  TOP_ARTICLES_COUNT,
  rankTopArticles,
  type TopArticlesData,
  type TopArticlesSection,
  type TopArticleEntry,
} from "./top-articles";

/**
 * Homepage Top 3 Wealth Insights — server-side reading.
 *
 * SERVER-ONLY: this module imports Node `fs`/`path` and `@/lib/mdx`
 * (which also imports `fs`). It must only ever be imported by server
 * components (`components/FeaturedArticles.tsx`). Never import it — or
 * anything that imports it — from a client component: Turbopack cannot
 * resolve `fs` in the browser bundle, and doing so failed the PR #21
 * preview build (deployment dpl_6vJidSHB2GoAGs1C3i21v8, "Module not
 * found: Can't resolve 'fs'"). Pure ranking/formatting lives in the
 * client-safe `lib/top-articles.ts` instead.
 *
 * Source of truth is the committed `data/top-articles.json`, written by
 * `scripts/fetch-top-articles.mjs` (GA4 Data API, `screenPageViews` by
 * `pagePath`, rolling 30 days ending yesterday) on every build, and by
 * the daily Vercel Cron rebuild. The file stays hand-editable: a manual
 * edit + deploy updates the Top 3 immediately (the fetch script skips
 * its overwrite when the file was hand-edited — see the script header).
 */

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
