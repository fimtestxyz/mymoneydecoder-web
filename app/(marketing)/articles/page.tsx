import ArticleCard from "@/components/ArticleCard";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import ArticlesIndex from "@/components/ArticlesIndex";
import TrackedLink from "@/components/TrackedLink";
import { getAllArticleMeta, type ArticleMeta } from "@/lib/mdx";
import { pageMetadata } from "@/lib/seo";
import { Eyebrow } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Singapore Financial Freedom Articles",
  description:
    "Every MyMoneyDecoder article for Singapore readers — wealth foundations, building, FIRE and freedom, optimisation, preservation, and life and money.",
  path: "/articles",
});

/**
 * Start here: three editorial picks, most useful first. Slugs that
 * stop resolving are skipped rather than rendered as dead links.
 */
const START_HERE_SLUGS = [
  "how-to-optimise-500k-cash-singapore",
  "passive-income-singapore-2027",
  "rich-richer-richest-singapore-2027",
];

export default function ArticlesIndexPage() {
  const articles = getAllArticleMeta();
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const startHere = START_HERE_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (a): a is ArticleMeta => Boolean(a),
  );

  return (
    <div className="mx-auto max-w-container-standard px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      <BreadcrumbJsonLd trail={[{ name: "Articles", path: "/articles" }]} />

      {/* Compact hero: one promise, one line, one exit to the tools. */}
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <Eyebrow>Articles · {articles.length} guides</Eyebrow>
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
            Money decoded, in plain words.
          </h1>
          <p className="mt-2 text-base text-slate sm:text-lg">
            Singapore maths. No product commissions or affiliate links.
          </p>
        </div>
        <TrackedLink
          href="/tools/freedom-calculator"
          events={[
            { event: "full_freedom_score_click", location: "articles-index" },
          ]}
          className="inline-flex min-h-11 items-center rounded-full border border-navy/15 bg-white px-4 py-2 text-sm font-bold text-navy shadow-sm transition-colors hover:border-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
        >
          Here for a number? Freedom Score · 2 min →
        </TrackedLink>
      </header>

      {startHere.length > 0 && (
        <section aria-labelledby="start-here-heading" className="mt-8 sm:mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2
              id="start-here-heading"
              className="font-display text-2xl font-extrabold text-navy sm:text-3xl"
            >
              Start here
            </h2>
            <a
              href="#library"
              className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-dark underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
            >
              Browse all {articles.length} ↓
            </a>
          </div>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {startHere.map((article) => (
              <ArticleCard key={article.slug} article={article} variant="compact" />
            ))}
          </div>
        </section>
      )}

      <section
        id="library"
        aria-labelledby="library-heading"
        className="mt-12 scroll-mt-32 sm:mt-16"
      >
        <h2
          id="library-heading"
          className="font-display text-2xl font-extrabold text-navy sm:text-3xl"
        >
          Find an article
        </h2>
        <p className="mt-2 text-base text-slate">
          Pick a topic, search a word, or sort by newest and quickest reads.
        </p>
        <div className="mt-5">
          <ArticlesIndex articles={articles} />
        </div>
      </section>
    </div>
  );
}
