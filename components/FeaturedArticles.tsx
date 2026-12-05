import ArticleCard from "./ArticleCard";
import TrackedCtaLink from "./TrackedCtaLink";
import { getAllArticleMeta } from "@/lib/mdx";

export default function FeaturedArticles() {
  const articles = getAllArticleMeta().slice(0, 3);

  return (
    <section
      id="featured-insights"
      aria-labelledby="featured-heading"
      className="scroll-mt-20 bg-sage/40"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex items-end justify-between gap-6">
          <h2
            id="featured-heading"
            className="font-display text-3xl font-extrabold text-navy sm:text-4xl"
          >
            Featured Wealth Intelligence.
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
        <p className="mt-10 text-center">
          <TrackedCtaLink
            href="/articles"
            ctaId="featured-explore-all-insights"
            ctaLabel="Explore All Insights"
            location="homepage-featured-insights"
            className="text-sm font-semibold text-emerald hover:text-navy"
          >
            Explore All Insights →
          </TrackedCtaLink>
        </p>
      </div>
    </section>
  );
}
