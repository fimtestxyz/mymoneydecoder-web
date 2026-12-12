import ArticleCard from "@/components/ArticleCard";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import ArticleHeroImage from "@/components/ArticleHeroImage";
import ArticlesIndex from "@/components/ArticlesIndex";
import TrackedLink from "@/components/TrackedLink";
import { getAllArticleMeta, type ArticleMeta } from "@/lib/mdx";
import { pageMetadata } from "@/lib/seo";
import { buttonClasses } from "@/lib/button-classes";
import { Eyebrow } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Singapore Wealth & Financial Freedom Articles",
  description:
    "Every MyMoneyDecoder article for Singapore readers — wealth foundations, building, FIRE and freedom, optimisation, preservation, and life and money.",
  path: "/articles",
});

const FEATURED_SLUG = "how-to-optimise-500k-cash-singapore";
const PICK_SLUGS = [
  "do-you-really-need-3-million-to-retire-singapore",
  "srs-singapore-2026",
  "wealth-foundations-five-numbers",
];

/**
 * Curated reading paths by reader intent. Every link is a real
 * published article; slugs that stop resolving are skipped rather
 * than rendered as dead links.
 */
const READING_PATHS: {
  title: string;
  outcome: string;
  slugs: string[];
}[] = [
  {
    title: "Start with the foundations",
    outcome: "Know your five numbers and how much cash must stay reachable.",
    slugs: [
      "wealth-foundations-five-numbers",
      "emergency-fund-size-singapore",
      "diversified-portfolio-long-term-wealth",
    ],
  },
  {
    title: "How much is enough?",
    outcome: "Turn a headline number into a monthly gap you can plan around.",
    slugs: [
      "how-much-wealth-retire-singapore",
      "is-one-million-enough-early-retirement-singapore",
      "problem-with-chasing-a-number-financial-freedom",
    ],
  },
  {
    title: "Optimise cash, tax and portfolios",
    outcome: "Make each dollar do a defined job — access, tax or growth.",
    slugs: [
      "multi-asset-portfolio-construction",
      "fat-fire-vs-lean-fire",
      "when-you-have-enough-money-what-are-you-optimising-for",
    ],
  },
  {
    title: "Life after enough",
    outcome: "Decide what the money is for: work, lifestyle and legacy.",
    slugs: [
      "continue-working-after-financial-independence",
      "lifestyle-and-legacy-planning",
      "warren-buffett-greatest-legacy",
    ],
  },
];

function articleClick(article: ArticleMeta, location: string) {
  return [
    {
      event: "article_click" as const,
      article_slug: article.slug,
      article_title: article.cardTitle,
      location,
    },
  ];
}

export default function ArticlesIndexPage() {
  const articles = getAllArticleMeta();
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const featured = bySlug.get(FEATURED_SLUG) ?? articles[0];
  const picks = PICK_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (a): a is ArticleMeta => Boolean(a),
  );
  const minRead = Math.min(...articles.map((a) => a.readingTimeMinutes));
  const maxRead = Math.max(...articles.map((a) => a.readingTimeMinutes));

  return (
    <div className="mx-auto max-w-container-standard px-4 pb-16 pt-6 sm:px-6 sm:pt-14">
      <BreadcrumbJsonLd trail={[{ name: "Articles", path: "/articles" }]} />
      <header className="max-w-container-reading">
        <Eyebrow>Resources · All Articles</Eyebrow>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
          Money, decoded for the life you want.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate sm:mt-4 sm:text-lg">
          Singapore benchmarks, clear trade-offs and one useful next step in
          every article — foundations, financial independence, optimisation
          and life after enough.
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 sm:mt-4 gap-y-1 text-[13px] font-semibold text-slate">
          <span>{articles.length} articles</span>
          <span aria-hidden="true" className="text-gold">●</span>
          <span>
            {minRead}–{maxRead} min reads
          </span>
          <span aria-hidden="true" className="text-gold">●</span>
          <a
            href="#library"
            className="inline-flex min-h-11 items-center text-emerald-dark underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
          >
            Browse the full library ↓
          </a>
        </p>
        <p className="mt-4 text-base text-slate">
          Here for a number, not an article?{" "}
          <TrackedLink
            href="/tools/freedom-calculator"
            events={[
              { event: "full_freedom_score_click", location: "articles-index" },
            ]}
            className="font-semibold text-emerald-dark underline-offset-4 hover:underline"
          >
            Take the Full Freedom Score — about 2 minutes →
          </TrackedLink>
        </p>
      </header>

      {featured && (
        <section aria-labelledby="featured-heading" className="mt-5 sm:mt-10">
          <div className="grid overflow-hidden rounded-[2rem] bg-navy shadow-xl lg:grid-cols-2">
            <div className="flex flex-col justify-center p-6 sm:p-10">
              <p className="text-[13px] font-bold uppercase tracking-eyebrow text-gold">
                Lead story · Rates as at 10 Dec 2026
              </p>
              <h2
                id="featured-heading"
                className="mt-3 font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl"
              >
                <TrackedLink
                  href={`/articles/${featured.slug}`}
                  events={articleClick(featured, "articles-index-featured")}
                  className="rounded-sm hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
                >
                  {featured.cardTitle}
                </TrackedLink>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ivory/90 sm:text-lg">
                {featured.payoff.headline}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-ivory/75">
                {featured.payoff.detail}
              </p>
              <div className="mt-6">
                <TrackedLink
                  href={`/articles/${featured.slug}`}
                  events={articleClick(featured, "articles-index-featured")}
                  className={buttonClasses({ variant: "ivory", size: "md", className: "min-h-11" })}
                >
                  Read the comparison · {featured.readingTimeMinutes} min →
                </TrackedLink>
              </div>
            </div>
            <TrackedLink
              href={`/articles/${featured.slug}`}
              events={articleClick(featured, "articles-index-featured")}
              ariaLabel={featured.cardTitle}
              className="block p-4 pt-0 sm:p-6 sm:pt-0 lg:flex lg:items-center lg:py-6 lg:pl-0"
            >
              <ArticleHeroImage
                article={featured}
                sizes="(max-width: 1024px) 100vw, 560px"
              />
            </TrackedLink>
          </div>
        </section>
      )}

      {picks.length > 0 && (
        <section aria-labelledby="picks-heading" className="mt-12 sm:mt-16">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2
              id="picks-heading"
              className="font-display text-2xl font-extrabold text-navy sm:text-3xl"
            >
              Editors&rsquo; picks
            </h2>
            <p className="text-[13px] font-semibold text-slate">
              Three questions readers start with
            </p>
          </div>
          <div className="mt-5 grid gap-6 md:grid-cols-3">
            {picks.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="paths-heading" className="mt-12 sm:mt-16">
        <h2
          id="paths-heading"
          className="font-display text-2xl font-extrabold text-navy sm:text-3xl"
        >
          Start here, by what you&rsquo;re trying to decide
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {READING_PATHS.map((path, index) => {
            const pathArticles = path.slugs
              .map((slug) => bySlug.get(slug))
              .filter((a): a is ArticleMeta => Boolean(a));
            if (pathArticles.length === 0) return null;
            return (
              <div
                key={path.title}
                className="rounded-panel border border-sage bg-white p-6 shadow-card"
              >
                <p className="text-[13px] font-bold uppercase tracking-eyebrow text-emerald-dark">
                  Path {index + 1}
                </p>
                <h3 className="mt-2 font-display text-xl font-bold text-navy">
                  {path.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  {path.outcome}
                </p>
                <ul className="mt-4 divide-y divide-sage/70">
                  {pathArticles.map((article) => (
                    <li key={article.slug}>
                      <TrackedLink
                        href={`/articles/${article.slug}`}
                        events={articleClick(article, "articles-index-path")}
                        className="group flex min-h-11 items-center justify-between gap-3 py-2.5 text-[15px] font-semibold leading-snug text-navy hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
                      >
                        <span>{article.cardTitle}</span>
                        <span
                          aria-hidden="true"
                          className="shrink-0 font-bold text-emerald-dark transition-transform group-hover:translate-x-0.5"
                        >
                          →
                        </span>
                      </TrackedLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section
        id="library"
        aria-labelledby="library-heading"
        className="mt-14 scroll-mt-6 sm:mt-20"
      >
        <h2
          id="library-heading"
          className="font-display text-2xl font-extrabold text-navy sm:text-3xl"
        >
          Browse all {articles.length} articles
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate">
          Search by question, or filter by pillar and topic.
        </p>
        <div className="mt-6">
          <ArticlesIndex articles={articles} />
        </div>
      </section>
    </div>
  );
}
