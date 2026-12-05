import Hero from "@/components/Hero";
import ValueProposition from "@/components/ValueProposition";
import Pillars from "@/components/Pillars";
import FreedomScoreSection from "@/components/FreedomScoreSection";
import QuickFreedomEstimate from "@/components/QuickFreedomEstimate";
import Tools from "@/components/Tools";
import FeaturedArticles from "@/components/FeaturedArticles";
import Founder from "@/components/Founder";
import Newsletter from "@/components/Newsletter";
import { SHOW_NEWSLETTER_ON_HOMEPAGE } from "@/config/site";
import { organisationJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";
import { HOME_META_DESCRIPTION } from "@/content/site";

export const metadata = pageMetadata({
  title: "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
  description: HOME_META_DESCRIPTION,
  path: "/",
  ogImage: "/og/home.png",
});

/**
 * Homepage — 9 sections in order (V2 redesign):
 * Hero / Value Proposition / The Six Pillars / Freedom Score
 * Introduction / Quick Freedom Estimate / Tools & Calculators /
 * Featured Wealth Intelligence / Meet the Founder / Newsletter /
 * Footer (the footer is rendered by the root layout).
 *
 * Removed from the homepage in V2 (components kept in the repo,
 * unused): Journey (The Freedom Journey) and ShareFreedom (Share
 * the Freedom) — neither is in the V2 spec, and their content is
 * covered by the pillars, tools and founder sections. Audience
 * (Who This Is For) was reworked into ValueProposition.
 *
 * The Freedom Score section sits AFTER the six-pillar framework
 * and is an INTRODUCTION (dimensions, three outputs, provisional
 * vs definitive, assumptions, what it does not mean) — not a
 * results preview. It shows an ILLUSTRATIVE example score of
 * 72/100 and computes no personal score. The mini-calculator
 * returns in its own section below it
 * (components/QuickFreedomEstimate) and computes nothing until
 * the visitor asks for it. The full calculator remains the sole
 * source of a personalised, definitive Freedom Score.
 * The Newsletter section shows only when SHOW_NEWSLETTER_ON_HOMEPAGE
 * is true (config/site.ts).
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
      <ValueProposition />
      <Pillars />
      <FreedomScoreSection />
      <QuickFreedomEstimate />
      <Tools />
      <FeaturedArticles />
      <Founder />
      {SHOW_NEWSLETTER_ON_HOMEPAGE && <Newsletter source="homepage" />}
    </>
  );
}
