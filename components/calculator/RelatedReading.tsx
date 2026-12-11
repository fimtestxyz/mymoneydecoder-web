import ArticleCard from "@/components/ArticleCard";
import { getAllArticleMeta, getArticlesByPillar } from "@/lib/mdx";
import type { PillarSlug } from "@/content/site";

/**
 * RelatedReading — "Related reading" for calculator pages (Website
 * Enhancement spec §4.5). Up to three articles from the tool's
 * pillar, newest first; when the pillar has no articles, the three
 * most recent articles overall — never an empty section. Placed below
 * MethodologyBox. All three tool pillars have articles today
 * (fire-and-freedom 5, wealth-foundations 3, wealth-optimisation 4),
 * so the fallback is a safety net, not the expected path.
 */
export default function RelatedReading({
  pillar,
  plain = false,
}: {
  pillar: PillarSlug;
  /** Render without section spacing/visible heading, inside a disclosure. */
  plain?: boolean;
}) {
  const samePillar = getArticlesByPillar(pillar).slice(0, 3);
  const articles =
    samePillar.length > 0 ? samePillar : getAllArticleMeta().slice(0, 3);
  if (articles.length === 0) return null;

  return (
    <section
      aria-labelledby="related-reading-heading"
      className={plain ? "" : "mt-10"}
    >
      {!plain && (
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          Related reading
        </p>
      )}
      <h2
        id="related-reading-heading"
        className={
          plain
            ? "sr-only"
            : "mt-2 font-display text-2xl font-extrabold text-navy"
        }
      >
        Keep reading
      </h2>
      <div className={`${plain ? "" : "mt-6"} grid gap-6 md:grid-cols-3`}>
        {articles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>
    </section>
  );
}
