import ArticleHeroImage from "./ArticleHeroImage";
import TrackedLink, {
  type TrackedClickEvent,
} from "@/components/TrackedLink";
import type { ArticleMeta } from "@/lib/mdx";
import { cardMediaClasses, interactiveCardClasses } from "@/components/Card";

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
  display,
  wholeCardClickable = false,
  featuredPosition,
  relatedFrom,
  relatedSection = "keep-reading",
  variant = "standard",
}: {
  article: ArticleMeta;
  display?: ArticleCardDisplay;
  /**
   * "wide" is the horizontal featured treatment (image left, text
   * right, same shape as the FIRE hub's hand-built featured card)
   * for a pillar hub with a single article, where the standard card
   * would sit alone in a 3-column grid. Same copy, links and
   * article_click event as the standard card — layout only. Not
   * combined with wholeCardClickable / featuredPosition.
   */
  variant?: "standard" | "wide" | "compact";
  /**
   * Homepage featured cards only: the whole card is a single link.
   * Pillar hubs and Related Reading render without it and keep the
   * current image-link + title-link behaviour.
   */
  wholeCardClickable?: boolean;
  /**
   * Homepage featured position (1, 2 or 3) in the fixed section
   * order. Only the homepage featured cards pass this; pillar hubs
   * and Related Reading render without it.
   */
  featuredPosition?: number;
  /**
   * Set only for the article template's Keep reading cards. Those
   * clicks keep the existing article_click event and additionally
   * fire related_article_click with the source article identity.
   */
  relatedFrom?: { slug: string; title: string };
  /** Analytics section for related clicks (keep-reading / mid-article). */
  relatedSection?: string;
}) {
  const title = display?.title ?? article.cardTitle ?? article.title;
  const description =
    display?.description ?? article.cardDescription ?? article.description;
  // Homepage featured cards fire featured_article_click (§9) INSTEAD
  // of article_click — one event per click, with the displayed title,
  // the card's position and the article path. Every other card keeps
  // article_click (image and title links, one event per click, with
  // the article slug as the identifier). The event carries the
  // displayed title (the override when set).
  const events: TrackedClickEvent[] =
    wholeCardClickable && featuredPosition !== undefined
      ? [
          {
            event: "featured_article_click",
            article_title: title,
            article_position: featuredPosition,
            article_url: `/articles/${article.slug}`,
          },
        ]
      : [
          {
            event: "article_click",
            article_slug: article.slug,
            article_title: title,
            location: "article-card",
          },
          ...(relatedFrom
            ? [
                {
                  event: "related_article_click" as const,
                  article_slug: relatedFrom.slug,
                  article_title: relatedFrom.title,
                  related_article_slug: article.slug,
                  related_article_title: title,
                  section: relatedSection,
                },
              ]
            : []),
        ];
  const hero = (
    <ArticleHeroImage
      inCard
      // Card grids are 1 column on phones, 2 from sm/md, 3 from lg
      // (FeaturedArticles, ArticlesIndex, PillarHub, Keep reading),
      // so the thumbnail slot is full-width only on phones. The wide
      // variant is full-width on phones, half the card from md.
      // The ArticleHeroImage default (100vw / 768px) is for the
      // full-width article hero and over-fetched ~2x in grids
      // (mobile audit 2026-12-15, Medium 8).
      sizes={
        variant === "wide"
          ? "(max-width: 768px) 100vw, 50vw"
          : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      }
      article={article}
      altOverride={display?.imageAlt}
      imageClassName={
        wholeCardClickable || variant === "wide"
          ? "transition-transform duration-300 group-hover:scale-105"
          : undefined
      }
    />
  );
  if (variant === "wide") {
    return (
      <article
        className={`group grid overflow-hidden md:grid-cols-2 ${interactiveCardClasses}`}
      >
        <TrackedLink
          href={`/articles/${article.slug}`}
          events={events}
          ariaLabel={title}
          className="block p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-dark focus-visible:ring-inset md:p-4"
        >
          {hero}
        </TrackedLink>
        <div className="flex flex-col p-6 sm:p-8">
          <p className="text-[13px] font-bold uppercase tracking-widest text-emerald-dark">
            {article.pillar.replaceAll("-", " ")}
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-navy">
            <TrackedLink
              href={`/articles/${article.slug}`}
              events={events}
              className="rounded-sm hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
            >
              {title}
            </TrackedLink>
          </h3>
          <p className="mt-3 flex-1 leading-relaxed text-slate">
            {description}
          </p>
          <p className="mt-4 flex items-center justify-between text-[13px] text-slate">
            <span>
              <time dateTime={article.publishedAt}>
                {formatDate(article.publishedAt)}
              </time>
              {" · "}
              {article.readingTimeMinutes} min read
            </span>
            <span aria-hidden="true" className="font-bold text-emerald-dark">
              Read →
            </span>
          </p>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article
        className={`group flex h-full flex-col overflow-hidden ${interactiveCardClasses}`}
      >
        <TrackedLink
          href={`/articles/${article.slug}`}
          events={events}
          ariaLabel={title}
          className={`${cardMediaClasses} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-dark focus-visible:ring-inset`}
        >
          {hero}
        </TrackedLink>
        <div className="flex flex-1 flex-col p-4">
          <p className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-sage/70 px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-dark">
              {article.pillar.replaceAll("-", " ")}
            </span>
            <span className="text-[13px] font-semibold text-slate">
              {article.readingTimeMinutes} min
            </span>
          </p>
          <h3 className="mt-2.5 font-display text-base font-bold leading-snug text-navy">
            <TrackedLink
              href={`/articles/${article.slug}`}
              events={events}
              className="rounded-sm hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
            >
              {title}
            </TrackedLink>
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate">
            {description}
          </p>
        </div>
      </article>
    );
  }
  const card = (
    <article className={`flex h-full flex-col overflow-hidden ${interactiveCardClasses}`}>
      {wholeCardClickable ? (
        hero
      ) : (
        <TrackedLink
          href={`/articles/${article.slug}`}
          events={events}
          ariaLabel={title}
          className={`${cardMediaClasses} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-dark focus-visible:ring-inset`}
        >
          {hero}
        </TrackedLink>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[13px] font-bold uppercase tracking-widest text-emerald-dark">
          {article.pillar.replaceAll("-", " ")}
        </p>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy">
          {wholeCardClickable ? (
            <span className="group-hover:text-emerald-dark">{title}</span>
          ) : (
            <TrackedLink
              href={`/articles/${article.slug}`}
              events={events}
              className="rounded-sm hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
            >
              {title}
            </TrackedLink>
          )}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
          {description}
        </p>
        <p className="mt-4 flex items-center justify-between text-[13px] text-slate">
          <span>
            <time dateTime={article.publishedAt}>
              {formatDate(article.publishedAt)}
            </time>
            {" · "}
            {article.readingTimeMinutes} min read
          </span>
          <span aria-hidden="true" className="font-bold text-emerald-dark">
            Read →
          </span>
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
