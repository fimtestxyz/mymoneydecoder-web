import Link from "next/link";
import ArticleHeroImage from "./ArticleHeroImage";
import TrackedCtaLink from "./TrackedCtaLink";
import type { ArticleMeta } from "@/lib/mdx";

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00+08:00`).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}

export default function ArticleCard({ article }: { article: ArticleMeta }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-sage bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/articles/${article.slug}`} aria-label={article.title}>
        <ArticleHeroImage article={article} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald">
          {article.pillar.replaceAll("-", " ")}
        </p>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy">
          <Link
            href={`/articles/${article.slug}`}
            className="hover:text-emerald"
          >
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
          {article.description}
        </p>
        <p className="mt-4 text-xs text-slate/70">
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
          {" · "}
          {article.readingTimeMinutes} min read
        </p>
        <TrackedCtaLink
          href={`/articles/${article.slug}`}
          ctaId={`featured-article-${article.slug}`}
          ctaLabel={article.title}
          location="homepage-featured-insights"
          ariaLabel={`Read Article: ${article.title}`}
          className="mt-4 text-sm font-semibold text-emerald hover:text-navy"
        >
          Read Article →
        </TrackedCtaLink>
      </div>
    </article>
  );
}
