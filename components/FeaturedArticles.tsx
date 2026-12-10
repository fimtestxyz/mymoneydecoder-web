import ArticleCard from "./ArticleCard";
import FeaturedSectionViewTracker from "./FeaturedSectionViewTracker";
import TrackedLink from "./TrackedLink";
import { getArticleBySlug } from "@/lib/mdx";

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
    <section aria-labelledby="featured-heading" className="bg-sage/40">
      <FeaturedSectionViewTracker />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <p className="text-[13px] font-bold uppercase tracking-[0.25em] text-emerald">
          Start with a question
        </p>
        <h2
          id="featured-heading"
          className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl"
        >
          Three numbers worth questioning
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-slate">
          Idle cash, a S$3 million headline, and an SRS cap — each looks
          simple until you see what sits underneath.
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
        <div className="mt-8 text-center">
          <TrackedLink
            href="/articles"
            events={[{ event: "explore_all_articles_click" }]}
            className="inline-flex min-h-[48px] items-center rounded-full bg-navy px-7 py-3 font-display text-base font-bold text-ivory transition-colors hover:bg-navy/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
          >
            Explore all articles →
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
