import FeaturedSectionViewTracker from "./FeaturedSectionViewTracker";
import TrackedLink from "./TrackedLink";
import {
  FlagIcon,
  HeartIcon,
  LandmarkIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  TrendingUpIcon,
} from "./icons";
import { interactiveCardClasses } from "./Card";
import { getArticleBySlug, getArticlesByPillar } from "@/lib/mdx";
import { PILLARS, type PillarSlug } from "@/content/site";

/**
 * Understand stage (homepage arc, reworked 2026-12-12): the six
 * pillars are the substance of this stage. Each pillar card says in
 * plain words what it helps you understand, shows its real article
 * count, and offers one "start with" read — so Understand stays one
 * section with one action (pick a pillar, read), instead of featured
 * articles competing with a pillar link row.
 *
 * Honesty: Wealth Building and Wealth Preservation have one article
 * each today. The count says so ("1 article so far") rather than
 * implying depth that is not there yet.
 *
 * Tracking: featured_section_view on view (unchanged);
 * pillar_click per card title (location "homepage-understand", was
 * "homepage-pillars" for the old link row); featured_article_click
 * on each "start with" read, position = pillar order 1–6 (was the
 * three featured cards); explore_all_articles_click on the closing
 * link (unchanged).
 */

/** Same icon map as the pillar hubs (PillarHub.tsx). */
const PILLAR_ICONS: Record<
  PillarSlug,
  React.ComponentType<{ className?: string }>
> = {
  "wealth-foundations": LandmarkIcon,
  "wealth-building": TrendingUpIcon,
  "fire-and-freedom": FlagIcon,
  "wealth-optimisation": SlidersHorizontalIcon,
  "wealth-preservation": ShieldCheckIcon,
  "life-and-money": HeartIcon,
};

/**
 * Plain-words line per pillar: what this pillar helps you
 * understand. Wording follows the pillar hub intros
 * (PILLAR_INTROS in content/site.ts), shortened for a card.
 */
const PILLAR_UNDERSTAND_LINES: Record<PillarSlug, string> = {
  "wealth-foundations":
    "Know your numbers, keep a cash buffer, and let CPF do its quiet work underneath.",
  "wealth-building":
    "How money actually grows here — earning, saving, investing, and time doing the heavy lifting.",
  "fire-and-freedom":
    "What work-optional really costs, from Lean to Fat — and which month you actually want.",
  "wealth-optimisation":
    "Make what you have work harder: idle cash and portfolio roles, explained plainly.",
  "wealth-preservation":
    "Protect what you have built — who decides, who receives, and which rules apply.",
  "life-and-money":
    "What the money is for: family, place, legacy, and a week you would choose again.",
};

/** One starting read per pillar (must belong to that pillar). */
const START_WITH_SLUGS: Record<PillarSlug, string> = {
  "wealth-foundations": "wealth-foundations-five-numbers",
  "wealth-building": "how-much-wealth-retire-singapore",
  "fire-and-freedom": "do-you-really-need-3-million-to-retire-singapore",
  "wealth-optimisation": "how-to-optimise-500k-cash-singapore",
  "wealth-preservation": "wealth-questions-high-earners-dont-ask-early-enough",
  "life-and-money": "rts-link-what-it-means-for-your-money",
};

export default function FeaturedArticles() {
  const pillars = PILLARS.map((pillar, index) => {
    const slug = pillar.slug as PillarSlug;
    const articleCount = getArticlesByPillar(slug).length;
    const startSlug = START_WITH_SLUGS[slug];
    const startArticle = getArticleBySlug(startSlug);
    if (!startArticle || startArticle.pillar !== slug) {
      throw new Error(
        `Understand start-with article ${startSlug} missing or not in pillar ${slug}`,
      );
    }
    return {
      pillar,
      slug,
      position: index + 1,
      articleCount,
      startArticle,
      Icon: PILLAR_ICONS[slug],
      line: PILLAR_UNDERSTAND_LINES[slug],
    };
  });

  return (
    <section
      id="understand"
      aria-labelledby="understand-heading"
      className="scroll-mt-24 bg-sage/40"
    >
      <FeaturedSectionViewTracker />
      <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6 sm:py-16">
        <p className="text-[13px] font-bold uppercase tracking-eyebrow text-emerald-dark">
          02 · Understand
        </p>
        <h2
          id="understand-heading"
          className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl"
        >
          Six pillars behind your number
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-slate">
          Your Freedom Number rests on six things. Pick the one that
          feels shakiest — each pillar explains it in plain words,
          and every figure links to its source.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map(
            ({ pillar, slug, position, articleCount, startArticle, Icon, line }) => (
              <article
                key={slug}
                className={`flex flex-col p-6 ${interactiveCardClasses}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card bg-sage text-emerald-dark">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="text-[13px] font-semibold text-slate">
                    {articleCount === 1
                      ? "1 article so far"
                      : `${articleCount} articles`}
                  </span>
                </div>
                <p className="mt-4 font-display text-sm font-bold text-gold-dark">
                  Pillar {pillar.number}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold leading-snug text-navy">
                  <TrackedLink
                    href={pillar.href}
                    events={[
                      {
                        event: "pillar_click",
                        pillar: slug,
                        location: "homepage-understand",
                      },
                    ]}
                    className="inline-flex min-h-[44px] items-center hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-dark focus-visible:ring-offset-2"
                  >
                    {pillar.title}
                  </TrackedLink>
                </h3>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-slate">
                  {line}
                </p>
                <p className="mt-4 border-t border-sage pt-4 text-sm leading-relaxed">
                  <span className="font-semibold text-navy">
                    Start with:{" "}
                  </span>
                  <TrackedLink
                    href={`/articles/${startArticle.slug}`}
                    events={[
                      {
                        event: "featured_article_click",
                        article_title: startArticle.cardTitle,
                        article_position: position,
                        article_url: `/articles/${startArticle.slug}`,
                      },
                    ]}
                    className="font-medium text-emerald-dark hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-dark focus-visible:ring-offset-2"
                  >
                    {startArticle.cardTitle}
                  </TrackedLink>
                </p>
              </article>
            ),
          )}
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
      </div>
    </section>
  );
}
