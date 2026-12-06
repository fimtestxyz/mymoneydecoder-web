import Hero from "@/components/Hero";
import FreedomScoreSection from "@/components/FreedomScoreSection";
import Pillars from "@/components/Pillars";
import Tools from "@/components/Tools";
import FeaturedArticles from "@/components/FeaturedArticles";
import Founder from "@/components/Founder";
import Newsletter from "@/components/Newsletter";
import { SHOW_NEWSLETTER_ON_HOMEPAGE } from "@/config/site";
import { organisationJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";
import { SITE_DESCRIPTION } from "@/content/site";

export const metadata = pageMetadata({
  title: "Decode Money. Design Freedom.",
  description: SITE_DESCRIPTION,
  path: "/",
  ogImage: "/og/home.png",
});

/**
 * Homepage — brief v1.0 §4 order, Phase 1, then MyMoneyDecoder 2.0
 * Phase 1 (2026-12-06): 2.0 pillar wording, five-experience nav,
 * hero supporting copy + secondary CTA (hero H1 unchanged per user
 * decision). Section order, as amended by the user's 2026-12-06
 * decision: Hero / Freedom Score (with the interactive
 * Freedom Number Explorer at the TOP of the Freedom Score section)
 * / The Six Pillars / Tools & Calculators / Featured Wealth
 * Intelligence / Founder / Newsletter / Footer (the footer is
 * rendered by the root layout).
 *
 * The explorer was brief §4 section 3, its own section after the
 * Freedom Score; the user moved it to the top of the Freedom Score
 * section instead, so there is no standalone explorer section any
 * more (components/FreedomNumberSection was deleted).
 *
 * FeaturedArticles stays manually selected for now: the dynamic
 * Top 3 Most Read ranking (brief §6) is Phase 2 follow-up, not part
 * of Phase 1. The Final Conversion section (brief §8) is likewise
 * held to Phase 2 with the dynamic Top 3, per the user's decision —
 * it is not on the homepage in this PR.
 *
 * Removed in Phase 1: Audience ("Who This Is For" — its positioning
 * is now the hero copy) and the five-stage Freedom Journey
 * (Calculate → Understand → Optimise → Protect → Design), a competing
 * framework. The Six Pillars are the single organising framework
 * (brief §3); the Journey component and its data were deleted with
 * it. ShareFreedom was also removed from the homepage — it is not in
 * the brief §4 order; sharing remains on article pages.
 *
 * The Freedom Score section sits immediately after the hero. It
 * shows an ILLUSTRATIVE example score of 72/100 and computes no
 * personal score — the hero carries no calculator (see
 * components/Hero.tsx). The full calculator remains the sole source
 * of a personalised Freedom Score.
 * The Newsletter section shows only when SHOW_NEWSLETTER_ON_HOMEPAGE
 * is true (config/site.ts). It follows the Founder section as the
 * closing engagement on the homepage.
 */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organisationJsonLd()),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd()),
        }}
      />
      <Hero />
      <FreedomScoreSection />
      <Pillars />
      <Tools />
      <FeaturedArticles />
      <Founder />
      {SHOW_NEWSLETTER_ON_HOMEPAGE && <Newsletter source="homepage" />}
    </>
  );
}
