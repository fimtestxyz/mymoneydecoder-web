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

/**
 * Display-only overrides for a card (homepage featured cards). The
 * article's frontmatter title, description and hero image alt are
 * untouched — the overrides change only what this card shows.
 */
export type ArticleCardDisplay = {
  title?: string;
  description?: string;
  imageAlt?: string;
};

export default function ArticleCard({
  article,
  pageViews,
  display,
  wholeCardClickable = false,
}: {
  article: ArticleMeta;
  /**
   * Total GA4 page views in the last 30 days. Only the homepage Top 3
   * passed this — pillar hubs and Related Reading render without it.
   * Undefined means no count line (backfilled article), never "0 views".
   * Kept until the Top 3 retirement in the follow-up PR removes
   * lib/top-articles.ts; the homepage no longer passes it.
   */
  pageViews?: number;
  display?: ArticleCardDisplay;
  /**
   * Homepage featured cards only: the whole card is a single link.
   * Pillar hubs and Related Reading render without it and keep the
   * current image-link + title-link behaviour.
   */
  wholeCardClickable?: boolean;
}) {
  const title = display?.title ?? article.title;
  const description = display?.description ?? article.description;
  // Both card links (image and title) fire article_click (§6.4) —
  // one event per click, with the article slug as the identifier.
  // The event carries the displayed title (the override when set).
  const events: TrackedClickEvent[] = [
    {
      event: "article_click",
      article_slug: article.slug,
      article_title: title,
      location: "article-card",
    },
  ];
  const hero = (
    <ArticleHeroImage
      article={article}
      altOverride={display?.imageAlt}
      imageClassName={
        wholeCardClickable
          ? "transition-transform duration-300 group-hover:scale-105"
          : undefined
      }
    />
  );
  const card = (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-sage bg-white shadow-sm transition-shadow hover:shadow-md">
      {wholeCardClickable ? (
        hero
      ) : (
        <TrackedLink
          href={`/articles/${article.slug}`}
          events={events}
          ariaLabel={title}
        >
          {hero}
        </TrackedLink>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald">
          {article.pillar.replaceAll("-", " ")}
        </p>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy">
          {wholeCardClickable ? (
            <span className="group-hover:text-emerald">{title}</span>
          ) : (
            <TrackedLink
              href={`/articles/${article.slug}`}
              events={events}
              className="hover:text-emerald"
            >
              {title}
            </TrackedLink>
          )}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
          {description}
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

  if (wholeCardClickable) {
    return (
      <TrackedLink
        href={`/articles/${article.slug}`}
        events={events}
        ariaLabel={title}
        className="group block h-full"
      >
        {card}
      </TrackedLink>
    );
  }

  return card;
}
