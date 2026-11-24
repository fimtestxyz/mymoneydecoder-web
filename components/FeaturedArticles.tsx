import ArticleCard from "./ArticleCard";
import { getAllArticleMeta } from "@/lib/mdx";

export default function FeaturedArticles() {
  const articles = getAllArticleMeta().slice(0, 3);

  return (
    <section aria-labelledby="featured-heading" className="bg-sage/40">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex items-end justify-between gap-6">
          <h2
            id="featured-heading"
            className="font-display text-3xl font-extrabold text-navy sm:text-4xl"
          >
            Featured Wealth Intelligence
          </h2>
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
