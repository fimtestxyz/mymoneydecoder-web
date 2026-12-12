import ArticleCard from "./ArticleCard";
import FeaturedSectionViewTracker from "./FeaturedSectionViewTracker";
import TrackedLink from "./TrackedLink";
import { getArticleBySlug } from "@/lib/mdx";
import { PILLARS } from "@/content/site";

/**
 * Curiosity article rail (conversion redesign, 2026-12-10): the three
 * strongest question-led articles, using their premium thumbnails and
 * benefit-led card copy from frontmatter (no display overrides).
 * Tracking unchanged: featured_section_view on view,
 * featured_article_click with position 1-3 per card,
 * explore_all_articles_click on the closing link.
 */
const FEATURED_SLUGS = [
  "how-to-optimise-500k-cash-singapore",
  "do-you-really-need-3-million-to-retire-singapore",
  "srs-singapore-2026",
];

export default function FeaturedArticles() {
  const featured = FEATURED_SLUGS.map((slug) => {
    const article = getArticleBySlug(slug);
    if (!article) {
      throw new Error(
        `Featured article not found: ${slug} (expected content/articles/${slug}.mdx)`,
      );
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- _content is omitted from the meta on purpose
    const { content: _content, ...meta } = article;
    return meta;
  });

  return (
    <section id="understand" aria-labelledby="featured-heading" className="scroll-mt-24 bg-sage/40">
      <FeaturedSectionViewTracker />
      <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6 sm:py-16">
        <p className="text-[13px] font-bold uppercase tracking-eyebrow text-emerald-dark">
          02 · Understand
        </p>
        <h2
          id="featured-heading"
          className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl"
        >
          Why your number is what it is
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-slate">
          Start with the three big ones: cash sitting idle, the
          S$3 million headline, and whether SRS is worth it. Every
          figure links to its source.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((article, index) => (
            <ArticleCard
              key={article.slug}
              article={article}
              wholeCardClickable
              featuredPosition={index + 1}
            />
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-slate">
          <TrackedLink
            href="/articles"
            events={[{ event: "explore_all_articles_click" }]}
            className="inline-flex min-h-[44px] items-center font-semibold text-emerald-dark hover:text-navy"
          >
            Explore all articles →
          </TrackedLink>
        </p>
        {/* The six pillars, demoted from a competing card grid to
            one quiet row of links inside Understand. */}
        <nav
          aria-label="The six pillars"
          className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-slate"
        >
          <span className="font-semibold text-navy">Or browse by topic:</span>
          {PILLARS.map((pillar, index) => (
            <span key={pillar.slug} className="flex items-center gap-x-2">
              {index > 0 && <span aria-hidden="true">·</span>}
              <TrackedLink
                href={pillar.href}
                events={[
                  {
                    event: "pillar_click",
                    pillar: pillar.slug,
                    location: "homepage-pillars",
                  },
                ]}
                className="inline-flex min-h-[44px] items-center font-medium text-emerald-dark hover:text-navy"
              >
                {pillar.title}
              </TrackedLink>
            </span>
          ))}
        </nav>
      </div>
    </section>
  );
}
