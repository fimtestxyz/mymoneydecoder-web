import ArticleCard from "./ArticleCard";
import { formatUpdatedDate } from "@/lib/top-articles";
import { getTopArticlesSection } from "@/lib/top-articles-server";

/**
 * Top 3 Wealth Insights — the three articles readers opened most in
 * the last 30 days, ranked by actual GA4 page views
 * (`scripts/fetch-top-articles.mjs` → `data/top-articles.json`,
 * refreshed on every build and daily by the Vercel Cron rebuild).
 *
 * The committed JSON is the source of truth and stays hand-editable: a
 * manual edit + deploy updates this section immediately (the fetch
 * script skips its overwrite when the file was hand-edited). When no
 * JSON exists, the section falls back to the three newest articles
 * with no counts shown.
 *
 * Server component: it reads the ranking file through the server-only
 * `lib/top-articles-server.ts` and passes plain data down to
 * `ArticleCard` — the card itself never imports any `fs`-bearing
 * module, so the articles index client bundle stays `fs`-free.
 */
export default function FeaturedArticles() {
  const { articles, fetchedAt } = getTopArticlesSection();

  return (
    <section aria-labelledby="featured-heading" className="bg-sage/40">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
              Most Read
            </p>
            <h2
              id="featured-heading"
              className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl"
            >
              Top 3 Wealth Insights
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate">
              The three articles readers opened most in the last 30 days.
            </p>
          </div>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {articles.map(({ article, pageViews }) => (
            <ArticleCard
              key={article.slug}
              article={article}
              pageViews={pageViews ?? undefined}
            />
          ))}
        </div>
        {fetchedAt ? (
          <p className="mt-8 text-xs text-slate/70">
            Page views from Google Analytics, last 30 days · Updated{" "}
            {formatUpdatedDate(fetchedAt)}
          </p>
        ) : null}
      </div>
    </section>
  );
}
