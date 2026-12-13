import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import ReadingProgress from "@/components/ReadingProgress";
import Reveal from "@/components/Reveal";
import TrackedLink from "@/components/TrackedLink";
import NextSteps from "@/components/calculator/NextSteps";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import {
  FlagIcon,
  HeartIcon,
  LandmarkIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  TrendingUpIcon,
} from "@/components/icons";
import type { Pillar, PillarSlug } from "@/content/site";
import {
  EDITORIAL_PROMISE_LINE,
  PILLAR_FAQS,
  PILLAR_INTROS,
  PILLARS,
  SITE_URL,
  TOOLS,
} from "@/content/site";
import { getArticlesByPillar } from "@/lib/mdx";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";
import { interactiveCardClasses } from "@/components/Card";
import { Eyebrow } from "@/components/PageHeader";

/** Brief v1.0 §4 suggested icons, one per pillar (same map as the homepage Pillars section). */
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

export default function PillarHub({ pillar }: { pillar: Pillar }) {
  const intro = PILLAR_INTROS[pillar.slug as PillarSlug];
  const faqs = PILLAR_FAQS[pillar.slug as PillarSlug];
  const articles = getArticlesByPillar(pillar.slug as PillarSlug);
  const tools = TOOLS.filter((tool) => tool.pillar === pillar.slug);
  const relatedPillars = PILLARS.filter((other) => other.slug !== pillar.slug);
  const Icon = PILLAR_ICONS[pillar.slug as PillarSlug];
  // The pillar's most relevant tool for the next-action section — the
  // Full Freedom Score itself is the second link, so for
  // fire-and-freedom this picks the FIRE & Freedom Planner instead.
  const nextTool =
    tools.find((tool) => tool.href !== "/tools/freedom-calculator") ??
    tools[0];

  return (
    <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6">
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

      <header className="max-w-container-reading">
        <div className="flex h-14 w-14 items-center justify-center rounded-card bg-sage text-emerald-dark">
          <Icon className="h-7 w-7" />
        </div>
        <Eyebrow className="mt-5">Pillar {pillar.number}</Eyebrow>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
          {intro.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate">{intro.intro}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate/80">
          {EDITORIAL_PROMISE_LINE}
        </p>
      </header>

      {articles.length > 0 ? (
        <Reveal className="mt-12">
          <h2 className="sr-only">Articles in {intro.title}</h2>
          {articles.length === 1 ? (
            // A lone standard card would occupy one column of the
            // 3-column grid and leave the rest empty; the wide
            // featured treatment fills the row instead. Layout only —
            // same copy, links and tracking as the standard card.
            <ArticleCard article={articles[0]} variant="wide" />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          )}
        </Reveal>
      ) : (
        <p className="mt-12 rounded-xl border border-sage bg-white p-6 text-slate">
          Articles in this pillar are on the way. In the meantime, browse the
          full list in{" "}
          <Link
            href="/articles"
            className="content-link font-medium"
          >
            Resources
          </Link>
          .
        </p>
      )}

      <section aria-labelledby="related-tools-heading" className="mt-16">
        <Reveal variant="wipe">
          <h2
            id="related-tools-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            Related tools
          </h2>
        </Reveal>
        <Reveal delay={80}>
          {tools.length === 1 ? (
            // Same lone-card problem as a single article: use the
            // wide tool row the FIRE hub uses for its planner.
            // Layout only — same copy and link.
            <article className="mt-6">
              <Link
                href={tools[0].href}
                className="group flex flex-col gap-2 rounded-2xl border border-sage bg-white p-6 transition-colors hover:border-emerald sm:flex-row sm:items-center sm:justify-between"
              >
                <span>
                  <h3 className="font-display text-xl font-bold text-navy transition-colors group-hover:text-emerald">
                    {tools[0].title}
                  </h3>
                  <span className="mt-1 block text-sm leading-relaxed text-slate">
                    {tools[0].description}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-emerald group-hover:text-navy">
                  Use the tool →
                </span>
              </Link>
            </article>
          ) : tools.length > 0 ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => (
                <article key={tool.href} className="h-full">
                  <Link
                    href={tool.href}
                    className={`group flex h-full flex-col p-6 ${interactiveCardClasses}`}
                  >
                    <h3 className="font-display text-xl font-bold text-navy transition-colors group-hover:text-emerald-dark">
                      {tool.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                      {tool.description}
                    </p>
                    <span className="mt-4 text-sm font-semibold text-emerald-dark group-hover:text-navy">
                      Use the tool →
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-6 max-w-container-reading rounded-xl border border-sage bg-white p-6 text-slate">
              No calculator is mapped to this pillar yet. Browse the full
              set in{" "}
              <Link
                href="/tools"
                className="content-link font-medium"
              >
                Tools &amp; Calculators
              </Link>
              .
            </p>
          )}
        </Reveal>
      </section>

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
                className={`group block p-5 ${interactiveCardClasses}`}
              >
                <p className="font-display text-sm font-bold text-emerald-dark">
                  {other.number}
                </p>
                <p className="mt-1 font-display text-lg font-bold leading-snug text-navy group-hover:text-emerald-dark">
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

      <section aria-labelledby="faq-heading" className="mt-16 max-w-container-reading">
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
              <dd className="mt-1 leading-relaxed text-slate">{faq.answer}</dd>
            </div>
          ))}
          </dl>
        </Reveal>
      </section>

      <div className="mt-16 max-w-container-reading">
        <FreedomJourneyStrip embedded />
      </div>

      <div className="mt-6 max-w-container-reading">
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
                    "Net Worth Decoder, FIRE & Freedom Planner, Passive Income Calculator and more.",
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
  );
}
