import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import ReadingProgress from "@/components/ReadingProgress";
import Reveal from "@/components/Reveal";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import PillarStartHere, {
  OtherPillars,
  PillarFaqs,
  pillarPathArticleSlugs,
} from "@/components/PillarStartHere";
import {
  FlagIcon,
  HeartIcon,
  LandmarkIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  TrendingUpIcon,
} from "@/components/icons";
import type { Pillar, PillarSlug } from "@/content/site";
import { PILLAR_FAQS, PILLAR_INTROS, SITE_URL } from "@/content/site";
import { getArticlesByPillar } from "@/lib/mdx";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";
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

/**
 * PillarHub — Journey Phase 3A (2026-12-15): a signposted path,
 * not a directory. Header → highlighted numbered "Start here"
 * path (PillarStartHere) → "More in …" grid with every article
 * not on the path (no article link is lost) → compact other
 * topics → collapsible FAQ → the shared three-step journey strip
 * as the single closing exit. The retired related-tools /
 * related-pillars cards / NextSteps sections duplicated exits the
 * path and strip already provide.
 */
export default function PillarHub({ pillar }: { pillar: Pillar }) {
  const intro = PILLAR_INTROS[pillar.slug as PillarSlug];
  const faqs = PILLAR_FAQS[pillar.slug as PillarSlug];
  const articles = getArticlesByPillar(pillar.slug as PillarSlug);
  const pathSlugs = pillarPathArticleSlugs(pillar.slug as PillarSlug);
  const more = articles.filter((article) => !pathSlugs.has(article.slug));
  const Icon = PILLAR_ICONS[pillar.slug as PillarSlug];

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
      </header>

      <PillarStartHere pillar={pillar} articles={articles} />

      {articles.length === 0 ? (
        <p className="mt-12 rounded-xl border border-sage bg-white p-6 text-slate">
          Articles in this pillar are on the way. In the meantime, browse the
          full list in{" "}
          <Link href="/articles" className="content-link font-medium">
            Resources
          </Link>
          .
        </p>
      ) : more.length > 0 ? (
        <section aria-labelledby="more-articles-heading" className="mt-16">
          <Reveal variant="wipe">
            <h2
              id="more-articles-heading"
              className="font-display text-2xl font-extrabold text-navy"
            >
              More in {intro.title}
            </h2>
          </Reveal>
          <Reveal delay={80} className="mt-6">
            {more.length === 1 ? (
              // A lone standard card would occupy one column of the
              // 3-column grid and leave the rest empty; the wide
              // featured treatment fills the row instead. Layout only —
              // same copy, links and tracking as the standard card.
              <ArticleCard article={more[0]} variant="wide" />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {more.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            )}
          </Reveal>
        </section>
      ) : null}

      <OtherPillars pillar={pillar} />

      <PillarFaqs pillar={pillar} />

      <div className="mt-16 max-w-container-reading">
        <FreedomJourneyStrip embedded />
      </div>
    </div>
  );
}
