import Hero from "@/components/Hero";
import HomepageViewTracker from "@/components/HomepageViewTracker";
import BasicFreedomCheck from "@/components/BasicFreedomCheck";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import Pillars from "@/components/Pillars";
import Tools from "@/components/Tools";
import FeaturedArticles from "@/components/FeaturedArticles";
import BrandIntro from "@/components/BrandIntro";
import Newsletter from "@/components/Newsletter";
import { SHOW_NEWSLETTER_ON_HOMEPAGE } from "@/config/site";
import { organisationJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";
import { SITE_DESCRIPTION } from "@/content/site";

export const metadata = pageMetadata({
  // Title tag only, absolute (bypasses the root layout's
  // " — MyMoneyDecoder" template so the brand is not repeated):
  // the H1 ("Decode Money. Design Freedom.") is unchanged. The
  // title carries the terms the publication ranks for — Singapore,
  // wealth intelligence, financial freedom — using the SEO title
  // wording approved in the V2 spec.
  title: "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
  absoluteTitle:
    "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
  description: SITE_DESCRIPTION,
  path: "/",
  ogImage: "/og/home.png",
});

/**
 * Homepage — Website Enhancement spec §3.1 order (Phase 1 of the
 * coordinated release): Hero / Basic Freedom Check / Six Pillars /
 * Featured Wealth Tools (four) / Featured Wealth Insights / BrandIntro /
 * Newsletter / Footer (the footer is rendered by the root layout).
 *
 * What left the homepage in this PR, and why:
 * - The Freedom Score sample dashboard and the Freedom Number
 *   Explorer (components/FreedomScoreSection) are gone from the
 *   homepage. The Basic Freedom Check replaces them as the homepage
 *   experience: a simplified four-input indicative calculator, not a
 *   score. The full Freedom Score — wizard, engine
 *   (lib/freedom-score-v2.ts) and methodology page — is UNTOUCHED
 *   and remains linked from the check's results ("Discover My Full
 *   Freedom Score"). FreedomScoreSection.tsx and
 *   FreedomNumberExplorer.tsx are retained (with their tests) for
 *   possible reuse; they are simply no longer rendered here.
 * - The dynamic Top 3 Most Read ranking (spec §3.6) is a later PR:
 *   it needs a server-side analytics fetch against the static-only
 *   rule. FeaturedArticles stays manually selected for now.
 *
 * Platform note: the spec says Framer; the site is Next.js, and
 * this enhancement is built in Next.js, as with brief v1.0 and the
 * 2.0 spec. No rebuild, no CMS, no database, no auth.
 *
 * The Newsletter section shows only when SHOW_NEWSLETTER_ON_HOMEPAGE
 * is true (config/site.ts). It follows the BrandIntro section as the
 * closing engagement on the homepage.
 */
export default function HomePage() {
  return (
    <>
      <HomepageViewTracker />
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
      <BasicFreedomCheck />
      <FreedomJourneyStrip />
      <FeaturedArticles />
      <Tools />
      <Pillars />
      <BrandIntro />
      {SHOW_NEWSLETTER_ON_HOMEPAGE && <Newsletter source="homepage" />}
    </>
  );
}
