import ArticleCard from "./ArticleCard";
import { getArticleBySlug } from "@/lib/mdx";

/**
 * ContinueReading — a mid-article, curiosity-led next-read module.
 * Premium navy panel, one article card, no popup or clutter.
 * Clicks fire the existing related_article_click event with
 * section "mid-article" (slugs/titles only, no financial inputs).
 *
 * Benefit-led framing copy lives in the source article's
 * `continueReading` frontmatter, so MDX stays a one-line tag.
 */

export default function ContinueReading({
  slug,
  fromSlug,
  fromTitle,
}: {
  slug: string;
  fromSlug: string;
  fromTitle?: string;
}) {
  const article = getArticleBySlug(slug);
  if (!article) return null;
  const source = getArticleBySlug(fromSlug);
  const framing =
    source && source.continueReading.slug === slug
      ? source.continueReading
      : { eyebrow: "Keep reading", heading: "One more piece of the picture" };
  return (
    <aside
      aria-label={`Continue reading: ${article.title}`}
      className="continue-reading my-10 rounded-panel bg-navy p-6 sm:p-8"
    >
      <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
        {framing.eyebrow}
      </p>
      <p className="mt-2 font-display text-2xl font-extrabold leading-snug text-ivory">
        {framing.heading}
      </p>
      <div className="mt-5 max-w-sm">
        <ArticleCard
          article={article}
          relatedFrom={{ slug: fromSlug, title: fromTitle ?? fromSlug }}
          relatedSection="mid-article"
        />
      </div>
    </aside>
  );
}
