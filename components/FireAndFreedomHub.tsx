import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import SeeTheMaths from "@/components/FireVisuals";
import ReadingProgress from "@/components/ReadingProgress";
import Reveal from "@/components/Reveal";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import PillarStartHere, {
  OtherPillars,
  PillarFaqs,
  pillarPathArticleSlugs,
} from "@/components/PillarStartHere";
import type { Pillar, PillarSlug } from "@/content/site";
import { PILLAR_FAQS, PILLAR_INTROS, SITE_URL } from "@/content/site";
import { getArticlesByPillar } from "@/lib/mdx";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";
import { buttonClasses } from "@/lib/button-classes";

/**
 * FireAndFreedomHub — bespoke pillar page for /fire-and-freedom.
 *
 * The other five pillars keep the shared PillarHub template; this one
 * is its own page because FIRE & Freedom is the home of the freedom
 * journey. Journey Phase 3A (2026-12-15) gives it the same hierarchy
 * as every pillar: premium navy hero (question-led) → highlighted
 * numbered "Start here" path (question the number → choose the
 * month → test S$1m → run the planner) → "See the maths" visuals
 * (the 25× rule drawn out, Lean vs Fat priced — figures verified in
 * components/FireVisuals.tsx) → "More in FIRE & Freedom" with every
 * article not on the path → compact other topics → collapsible FAQ
 * → the shared three-step journey strip as the single closing exit.
 * The strip used to sit under the hero, duplicating its CTAs; the
 * supporting-tools and NextSteps sections duplicated the path's
 * final tool step. Copy rules: the hero question is the site's
 * standing hook; the pillar intro and FAQs are the PILLAR_INTROS /
 * PILLAR_FAQS data.
 */

export default function FireAndFreedomHub({ pillar }: { pillar: Pillar }) {
  const intro = PILLAR_INTROS[pillar.slug as PillarSlug];
  const faqs = PILLAR_FAQS[pillar.slug as PillarSlug];
  const articles = getArticlesByPillar(pillar.slug as PillarSlug);
  const pathSlugs = pillarPathArticleSlugs(pillar.slug as PillarSlug);
  const more = articles.filter((article) => !pathSlugs.has(article.slug));

  return (
    <div>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(faqs)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: pillar.title, url: `${SITE_URL}${pillar.href}` },
            ]),
          ),
        }}
      />

      {/* 1 — Premium hero: navy panel, question-led, same treatment as
          the homepage hero (navy ground, ivory + gold headline). */}
      <section className="relative isolate overflow-hidden bg-navy text-ivory">
        <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6 sm:py-section-lg">
          <div className="max-w-container-reading">
            <div aria-hidden="true" className="h-px w-12 bg-gold" />
            <p className="mt-4 text-[13px] font-semibold uppercase tracking-eyebrow text-gold sm:tracking-eyebrow">
              Pillar {pillar.number} · {pillar.title}
            </p>
            <h1 className="mt-4 font-display text-4xl font-normal leading-[1.08] tracking-tight text-ivory sm:mt-6 sm:text-6xl">
              What is your{" "}
              <span className="text-gold">Freedom Number</span>?
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ivory/85">
              {intro.intro} It&apos;s not about quitting work. It&apos;s
              about a Tuesday where work is a choice.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/#basic-freedom-check"
                className={buttonClasses({ variant: "premium", size: "xl", className: "min-h-[52px] shadow-premium" })}
              >
                Find your Freedom Number
              </Link>
              <Link
                href="/tools/freedom-calculator"
                className="inline-flex min-h-[52px] items-center justify-center rounded-sm border border-ivory/60 px-8 py-3.5 font-display text-base font-semibold tracking-wide text-ivory transition-colors hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
              >
                Get your Freedom Score
              </Link>
            </div>
            <p className="mt-4 text-sm text-ivory/75">
              Private by design — inputs stay on your device;
              analytics records usage and choices, never exact
              figures.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6">
        {/* 2 — Start here: the numbered reading path, ending in the
            FIRE & Freedom Planner. */}
        <div className="-mt-12">
          <PillarStartHere pillar={pillar} articles={articles} />
        </div>

        {/* 3 — See the maths: the 25× rule drawn out, then Lean vs
            Fat priced. Show, don't just tell — every figure is
            verified in components/FireVisuals.tsx. */}
        <SeeTheMaths />

        {/* 4 — Every article not on the path, so no link is lost. */}
        {more.length > 0 && (
          <section aria-labelledby="more-articles-heading" className="mt-16">
            <Reveal variant="wipe">
              <h2
                id="more-articles-heading"
                className="font-display text-2xl font-extrabold text-navy"
              >
                More in {pillar.title}
              </h2>
            </Reveal>
            <Reveal delay={80} className="mt-6">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {more.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            </Reveal>
          </section>
        )}

        <OtherPillars pillar={pillar} />

        <PillarFaqs pillar={pillar} />

        {/* 5 — The journey: the shared strip as the single closing
            exit, so the copy can never diverge from the homepage /
            tools version. */}
        <div className="mt-16 max-w-container-reading">
          <FreedomJourneyStrip embedded />
        </div>
      </div>
    </div>
  );
}
