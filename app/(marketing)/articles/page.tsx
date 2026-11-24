import ArticleCard from "@/components/ArticleCard";
import { getAllArticleMeta } from "@/lib/mdx";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Resources — All Articles",
  description:
    "Every article from MyMoneyDecoder — wealth intelligence, FIRE and freedom, wealth optimisation and wealth preservation.",
  path: "/articles",
});

export default function ArticlesIndexPage() {
  const articles = getAllArticleMeta();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          Resources
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          All Articles
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate">
          Wealth intelligence, financial independence, optimisation and
          preservation — explained clearly, with sources, for readers in
          Singapore.
        </p>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>
    </div>
  );
}
