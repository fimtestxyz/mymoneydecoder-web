import ArticleCard from "./ArticleCard";
import FeaturedSectionViewTracker from "./FeaturedSectionViewTracker";
import TrackedLink from "./TrackedLink";
import { getArticleBySlug } from "@/lib/mdx";

/**
 * Featured Editorial — three strategically selected editorial articles
 * (Homepage Featured Articles Enhancement v1.0, 2026-12-07).
 *
 * This section replaces the dynamic Top 3 Wealth Insights (PR #21):
 * the three articles are fixed, in this order, with display-only
 * title/description/alt overrides — the articles' frontmatter titles,
 * H1s and meta descriptions are untouched. The Top 3 ranking system
 * (data/top-articles.json, scripts/fetch-top-articles.mjs, the daily
 * Vercel Cron rebuild, lib/top-articles*.ts) was retired in the
 * follow-up PR (analytics + Top 3 retirement); this section no longer
 * reads the ranking.
 *
 * Tracking (Enhancement v1.0 §9): `featured_section_view` fires once
 * when the section enters the viewport (FeaturedSectionViewTracker,
 * modelled on FreedomScoreSection's IntersectionObserver pattern);
 * each card fires `featured_article_click` instead of `article_click`;
 * the CTA below fires `explore_all_articles_click`.
 *
 * Section copy is verbatim from the spec (§2, §3, §5). Article 1's
 * card description is the spec's first sentence plus a replacement
 * second sentence (see the FEATURED_ARTICLES entry): the spec's
 * original second sentence promised a tour of different FI lifestyles
 * the article does not deliver — the article is about the practical
 * friction of living without a salary (credit cards, mortgages/TDSR,
 * SRS, CPF, financial identity).
 */
type FeaturedOverride = {
  slug: string;
  title: string;
  description: string;
  imageAlt: string;
};

const FEATURED_ARTICLES: FeaturedOverride[] = [
  {
    slug: "financially-independent-without-a-salary",
    title: "Financially Independent Without A Salary",
    description:
      "Financial independence does not necessarily mean having a job, earning a monthly salary or following a conventional retirement path. Discover the practical frictions that surface when banks, lenders and tax rules still expect a monthly payslip — from credit cards and mortgages to SRS and CPF planning.",
    imageAlt:
      "Financial independence and lifestyle freedom without relying on a monthly salary.",
  },
  {
    slug: "continue-working-after-financial-independence",
    title: "Continue Working After Financial Independence",
    description:
      "Reaching financial independence does not mean you have to stop working. Discover why some people continue working, start businesses or pursue meaningful projects even when their financial security no longer depends on a salary.",
    imageAlt:
      "Choosing meaningful work after achieving financial independence.",
  },
  {
    slug: "when-you-have-enough-money-what-are-you-optimising-for",
    title: "When You Have Enough Money, What Are You Optimising For?",
    description:
      "When accumulating more wealth is no longer the only priority, the questions change. Consider how time, family, security, fulfilment and lifestyle freedom influence the way you think about money.",
    imageAlt:
      "Financial freedom, lifestyle choices and what matters beyond wealth accumulation.",
  },
];

export default function FeaturedArticles() {
  const featured = FEATURED_ARTICLES.map((override) => {
    const article = getArticleBySlug(override.slug);
    if (!article) {
      throw new Error(
        `Featured article not found: ${override.slug} (expected content/articles/${override.slug}.mdx)`,
      );
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- _content is omitted from the meta on purpose
    const { content: _content, ...meta } = article;
    return { article: meta, override };
  });

  return (
    <section aria-labelledby="featured-heading" className="bg-sage/40">
      <FeaturedSectionViewTracker />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
              Featured Editorial
            </p>
            <h2
              id="featured-heading"
              className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl"
            >
              Beyond Building Wealth
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate">
              Financial independence is not just about reaching a number. It’s
              about understanding what financial freedom means, making choices
              on your own terms, and designing a life that matters to you.
            </p>
            <p className="mt-2 max-w-2xl leading-relaxed text-slate">
              Explore perspectives on financial independence, work and what
              wealth ultimately means.
            </p>
          </div>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map(({ article, override }, index) => (
            <ArticleCard
              key={article.slug}
              article={article}
              wholeCardClickable
              featuredPosition={index + 1}
              display={{
                title: override.title,
                description: override.description,
                imageAlt: override.imageAlt,
              }}
            />
          ))}
        </div>
        <div className="mt-12 text-center">
          <h3 className="font-display text-2xl font-extrabold text-navy">
            Continue exploring MyMoneyDecoder
          </h3>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-slate">
            Discover more insights across wealth building, financial
            independence and lifestyle freedom.
          </p>
          <TrackedLink
            href="/articles"
            events={[{ event: "explore_all_articles_click" }]}
            className="mt-6 inline-block rounded-full bg-navy px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-navy/85"
          >
            Explore All Articles →
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
