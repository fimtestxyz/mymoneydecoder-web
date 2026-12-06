import ArticleCard from "./ArticleCard";
import { getAllArticleMeta } from "@/lib/mdx";

/**
 * Featured Wealth Insights — manually selected for now (Website
 * Enhancement spec §3.6). The automatic ranking by actual page
 * views (rolling 30-day, daily refresh) is a later PR in the same
 * release: it needs a server-side analytics fetch, which the static
 * site does not have yet. Rankings are not hardcoded and not faked
 * as dynamic — these are the first three published articles.
 */
export default function FeaturedArticles() {
  const articles = getAllArticleMeta().slice(0, 3);

  return (
    <section aria-labelledby="featured-heading" className="bg-sage/40">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
              Featured Wealth Insights
            </p>
            <h2
              id="featured-heading"
              className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl"
            >
              Wealth Insights
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate">
              Practical perspectives to help you make smarter financial
              decisions.
            </p>
          </div>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      </div>
    </section>
  );
}
