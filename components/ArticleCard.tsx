import ArticleHeroImage from "./ArticleHeroImage";
import TrackedLink, {
  type TrackedClickEvent,
} from "@/components/TrackedLink";
import type { ArticleMeta } from "@/lib/mdx";
import { formatPageViews } from "@/lib/top-articles";

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00+08:00`).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}

export default function ArticleCard({
  article,
  pageViews,
}: {
  article: ArticleMeta;
  /**
   * Total GA4 page views in the last 30 days. Only the homepage Top 3
   * passes this — pillar hubs and Related Reading render without it.
   * Undefined means no count line (backfilled article), never "0 views".
   */
  pageViews?: number;
}) {
  // Both card links (image and title) fire article_click (§6.4) —
  // one event per click, with the article slug as the identifier.
  const events: TrackedClickEvent[] = [
    {
      event: "article_click",
      article_slug: article.slug,
      article_title: article.title,
      location: "article-card",
    },
  ];
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-sage bg-white shadow-sm transition-shadow hover:shadow-md">
      <TrackedLink
        href={`/articles/${article.slug}`}
        events={events}
        ariaLabel={article.title}
      >
        <ArticleHeroImage article={article} />
      </TrackedLink>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald">
          {article.pillar.replaceAll("-", " ")}
        </p>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy">
          <TrackedLink
            href={`/articles/${article.slug}`}
            events={events}
            className="hover:text-emerald"
          >
            {article.title}
          </TrackedLink>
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
          {pageViews !== undefined ? (
            <>
              {" · "}
              {formatPageViews(pageViews)}
            </>
          ) : null}
        </p>
      </div>
    </article>
  );
}
