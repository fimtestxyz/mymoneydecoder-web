import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import ArticleHeroImage from "@/components/ArticleHeroImage";
import SeeTheMaths from "@/components/FireVisuals";
import ReadingProgress from "@/components/ReadingProgress";
import Reveal from "@/components/Reveal";
import TrackedLink from "@/components/TrackedLink";
import NextSteps from "@/components/calculator/NextSteps";
import type { Pillar, PillarSlug } from "@/content/site";
import {
  PILLAR_FAQS,
  PILLAR_INTROS,
  PILLARS,
  SITE_URL,
  TOOLS,
} from "@/content/site";
import { getArticlesByPillar } from "@/lib/mdx";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";

/**
 * FireAndFreedomHub — bespoke pillar page for /fire-and-freedom.
 *
 * The other five pillars keep the shared PillarHub template; this one
 * is its own page because FIRE & Freedom is the home of the freedom
 * journey. Structure: premium navy hero (question-led) → the three
 * journey steps → "See the maths" visuals (the 25× rule drawn out,
 * Lean vs Fat priced — figures verified in
 * components/FireVisuals.tsx) → Start here featured article + the
 * rest of the reading → the FIRE & Freedom Planner → related pillars
 * → FAQ → next steps. Copy rules: the hero question is the site's
 * standing hook; the journey step copy mirrors
 * components/FreedomJourneyStrip (same words, same order) so the
 * journey reads the same everywhere; the pillar intro and FAQs are
 * the PILLAR_INTROS / PILLAR_FAQS data, unchanged.
 */

/** The article that continues the hero question — it challenges the 25× rule. */
const FEATURED_SLUG = "problem-with-chasing-a-number-financial-freedom";

/** Journey steps — same copy as FreedomJourneyStrip (do not diverge). */
const JOURNEY_STEPS = [
  {
    step: "Step 1 of 3",
    time: "2 minutes · 4 figures",
    title: "Basic Freedom Score",
    description:
      "Your Freedom Number: the lump sum that could cover your spending, and how much of it you already have.",
    cta: "Start with the quick check →",
    href: "/#basic-freedom-check",
  },
  {
    step: "Step 2 of 3",
    time: "About 10 minutes · 5 checks",
    title: "Full Freedom Score",
    description:
      "One score from 0 to 100, your Freedom Number, and the age you could get there — plus what's still missing.",
    cta: "Get your full score →",
    href: "/tools/freedom-calculator",
  },
  {
    step: "Step 3 of 3",
    time: "8 short steps",
    title: "Freedom Footprint",
    description:
      "Your score becomes a plan with a date on it: what to do first, and what changes if life does.",
    cta: "Build your footprint →",
    href: "/tools/freedom-blueprint",
  },
] as const;

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00+08:00`).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}

export default function FireAndFreedomHub({ pillar }: { pillar: Pillar }) {
  const intro = PILLAR_INTROS[pillar.slug as PillarSlug];
  const faqs = PILLAR_FAQS[pillar.slug as PillarSlug];
  const articles = getArticlesByPillar(pillar.slug as PillarSlug);
  const tools = TOOLS.filter((tool) => tool.pillar === pillar.slug);
  const relatedPillars = PILLARS.filter((other) => other.slug !== pillar.slug);
  // The pillar's most relevant tool for the next-action section — the
  // Freedom Calculator itself is the second link, so this picks the
  // FIRE Planner instead (same rule as PillarHub).
  const nextTool =
    tools.find((tool) => tool.href !== "/tools/freedom-calculator") ??
    tools[0];
  // The planner is the only pillar tool that is not one of the three
  // journey steps; it gets its own supporting-tools row below.
  const planner = tools.find((tool) => tool.href === "/tools/fire");
  const featured =
    articles.find((article) => article.slug === FEATURED_SLUG) ??
    articles[0];
  const rest = articles.filter((article) => article.slug !== featured.slug);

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
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <div aria-hidden="true" className="h-px w-12 bg-gold" />
            <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.22em] text-gold sm:tracking-[0.3em]">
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
                className="inline-flex min-h-[52px] items-center justify-center rounded-sm bg-ivory px-8 py-3.5 font-display text-base font-semibold tracking-wide text-navy shadow-[0_12px_36px_rgba(16,35,62,0.45)] transition-colors hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
              >
                Find your Freedom Number
              </Link>
              <Link
                href="/tools/freedom-calculator"
                className="inline-flex min-h-[52px] items-center justify-center rounded-sm border border-ivory/60 px-8 py-3.5 font-display text-base font-semibold tracking-wide text-ivory transition-colors hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
              >
                Take the Full Freedom Score
              </Link>
            </div>
            <p className="mt-4 text-sm text-ivory/75">
              Private by design — inputs stay on your device.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {/* 2 — The journey: the three steps, same copy as the
            FreedomJourneyStrip. This section IS the journey — the
            strip itself is not rendered here. */}
        <section aria-labelledby="freedom-journey-heading">
          <div className="rounded-[28px] border border-sage/80 bg-white px-5 py-10 shadow-sm sm:px-10">
            <h2
              id="freedom-journey-heading"
              className="text-center font-display text-3xl font-extrabold tracking-tight text-navy"
            >
              Your freedom, in three steps
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-lg leading-relaxed text-slate">
              Start with a number. Then a score. Then a plan. Each step
              carries your figures forward — you never type the same
              numbers twice.
            </p>
            <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
              {JOURNEY_STEPS.map((step) => (
                <li key={step.title}>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
                    {step.step} · {step.time}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-extrabold leading-tight text-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">
                    {step.description}
                  </p>
                  <Link
                    href={step.href}
                    className="mt-3 inline-block text-sm font-semibold text-emerald hover:text-navy"
                  >
                    {step.cta}
                  </Link>
                </li>
              ))}
            </ol>
            <p className="mx-auto mt-10 max-w-xl text-center text-sm leading-relaxed text-slate">
              <em>
                FIRE just means work becomes a choice, not a must. You
                don&apos;t need to know the jargon to use any of this.
              </em>
            </p>
            <p className="mx-auto mt-2 max-w-xl text-center text-xs leading-relaxed text-slate/80">
              Everything stays on your device. These are estimates for
              learning, not advice — change any figure and the answers
              change with it.
            </p>
          </div>
        </section>

        {/* 3 — See the maths: the 25× rule drawn out, then Lean vs
            Fat priced. Show, don't just tell — every figure is
            verified in components/FireVisuals.tsx. */}
        <SeeTheMaths />

        {/* 4 — Reading: one article first, then the rest. The featured
            article continues the hero question — it challenges the
            25× rule the number is usually built on. */}
        <section aria-labelledby="reading-heading" className="mt-16">
          <Reveal variant="wipe">
            <h2
              id="reading-heading"
              className="font-display text-2xl font-extrabold text-navy"
            >
              Start here
            </h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-slate">
              Six pieces, written for Singapore — start with the one
              that questions the number itself.
            </p>
          </Reveal>
          <Reveal delay={80}>
            <article className="group mt-6 grid overflow-hidden rounded-2xl border border-sage bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg md:grid-cols-2">
              <TrackedLink
                href={`/articles/${featured.slug}`}
                events={[
                  {
                    event: "article_click",
                    article_slug: featured.slug,
                    article_title: featured.title,
                    location: "article-card",
                  },
                ]}
                ariaLabel={featured.title}
                className="block p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-inset md:p-4"
              >
                <ArticleHeroImage
                  article={featured}
                  imageClassName="transition-transform duration-300 group-hover:scale-105"
                />
              </TrackedLink>
              <div className="flex flex-col p-6 sm:p-8">
                <p className="text-[13px] font-bold uppercase tracking-widest text-emerald">
                  Start here
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-navy">
                  <TrackedLink
                    href={`/articles/${featured.slug}`}
                    events={[
                      {
                        event: "article_click",
                        article_slug: featured.slug,
                        article_title: featured.title,
                        location: "article-card",
                      },
                    ]}
                    className="rounded-sm hover:text-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
                  >
                    {featured.cardTitle ?? featured.title}
                  </TrackedLink>
                </h3>
                <p className="mt-3 flex-1 leading-relaxed text-slate">
                  {featured.cardDescription ?? featured.description}
                </p>
                <p className="mt-4 flex items-center justify-between text-[13px] text-slate">
                  <span>
                    <time dateTime={featured.publishedAt}>
                      {formatDate(featured.publishedAt)}
                    </time>
                    {" · "}
                    {featured.readingTimeMinutes} min read
                  </span>
                  <span aria-hidden="true" className="font-bold text-emerald">
                    Read →
                  </span>
                </p>
              </div>
            </article>
          </Reveal>
          {rest.length > 0 && (
            <Reveal className="mt-6">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            </Reveal>
          )}
        </section>

        {/* 5 — Supporting tools: the planner is the one pillar tool
            that is not a journey step. */}
        {planner && (
          <section aria-labelledby="supporting-tools-heading" className="mt-16">
            <Reveal variant="wipe">
              <h2
                id="supporting-tools-heading"
                className="font-display text-2xl font-extrabold text-navy"
              >
                Supporting tools
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <article className="mt-6">
                <Link
                  href={planner.href}
                  className="group flex flex-col gap-2 rounded-2xl border border-sage bg-white p-6 transition-colors hover:border-emerald sm:flex-row sm:items-center sm:justify-between"
                >
                  <span>
                    <span className="block font-display text-xl font-bold text-navy transition-colors group-hover:text-emerald">
                      {planner.title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate">
                      {planner.description}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-emerald group-hover:text-navy">
                    Use the tool →
                  </span>
                </Link>
              </article>
            </Reveal>
          </section>
        )}

        {/* 6 — Related pillars (same as PillarHub). */}
        <section aria-labelledby="related-pillars-heading" className="mt-16">
          <Reveal variant="wipe">
            <h2
              id="related-pillars-heading"
              className="font-display text-2xl font-extrabold text-navy"
            >
              Related pillars
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPillars.map((other) => (
                <TrackedLink
                  key={other.slug}
                  href={other.href}
                  events={[
                    {
                      event: "pillar_click",
                      pillar: other.slug,
                      location: "pillar-hub-related-pillars",
                    },
                  ]}
                  className="group rounded-2xl border border-sage bg-white p-5 transition-colors hover:border-emerald"
                >
                  <p className="font-display text-sm font-bold text-emerald">
                    {other.number}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold leading-snug text-navy group-hover:text-emerald">
                    {other.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate">
                    {other.description}
                  </p>
                </TrackedLink>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 7 — FAQ (same questions and answers as PillarHub). */}
        <section aria-labelledby="faq-heading" className="mt-16 max-w-3xl">
          <Reveal variant="wipe">
            <h2
              id="faq-heading"
              className="font-display text-2xl font-extrabold text-navy"
            >
              Frequently asked questions
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <dl className="mt-6 space-y-6">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="font-display text-lg font-bold text-navy">
                    {faq.question}
                  </dt>
                  <dd className="mt-1 leading-relaxed text-slate">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        <div className="mt-6 max-w-3xl">
          <NextSteps
            location="pillar-next-steps"
            links={[
              nextTool
                ? {
                    href: nextTool.href,
                    title: nextTool.title,
                    description: nextTool.description,
                  }
                : {
                    href: "/tools",
                    title: "Browse all calculators",
                    description:
                      "Net Worth Decoder, FIRE Planner, Passive Income Calculator and more.",
                  },
              {
                href: "/tools/freedom-calculator",
                title: "Take the Full Freedom Score",
                description:
                  "See your score across five dimensions — and what is still missing.",
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
