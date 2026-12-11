import Hero from "@/components/Hero";
import TrustStrip from "@/components/TrustStrip";
import HomepageViewTracker from "@/components/HomepageViewTracker";
import BasicFreedomCheck from "@/components/BasicFreedomCheck";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import Pillars from "@/components/Pillars";
import Tools from "@/components/Tools";
import FeaturedArticles from "@/components/FeaturedArticles";
import BrandIntro from "@/components/BrandIntro";
import MobileCheckBar from "@/components/MobileCheckBar";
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
  title: "MyMoneyDecoder Singapore — Wealth Intelligence & Financial Freedom",
  absoluteTitle:
    "MyMoneyDecoder Singapore — Wealth Intelligence & Financial Freedom",
  description: SITE_DESCRIPTION,
  path: "/",
  ogImage: "/og/home.png",
});

/**
 * Homepage — order (homepage redesign, 2026-12-11): Hero /
 * TrustStrip / Basic Freedom Check / Freedom Journey / Featured
 * Wealth Tools (four) / Featured Wealth Insights / Six Pillars /
 * BrandIntro / Newsletter / Footer (the footer is rendered by the
 * root layout).
 *
 * The journey runs uninterrupted now: the check (Step 1), the
 * journey map, then the tools — which hold Steps 2 and 3 — directly
 * after it. Featured Articles and the Pillars stay as exploration,
 * after the tools. Before this change the articles rail sat between
 * the journey map and the tools, breaking the momentum the map had
 * just built.
 *
 * The MobileCheckBar is the persistent CTA on phones (the sticky
 * nav CTA is desktop-only); the spacer below it mirrors the bar's
 * height so it never covers footer content. Nav.tsx is untouched.
 *
 * What left the homepage in an earlier PR, and why:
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
      <TrustStrip />
      <BasicFreedomCheck />
      <FreedomJourneyStrip currentStep={1} />
      <Tools />
      <FeaturedArticles />
      <Pillars />
      <BrandIntro />
      {SHOW_NEWSLETTER_ON_HOMEPAGE && <Newsletter source="homepage" />}
      {/* Spacer mirroring the MobileCheckBar height (bar + safe
          area) so the bar never covers footer content on phones. */}
      <div aria-hidden="true" className="h-[calc(5rem+env(safe-area-inset-bottom))] md:hidden" />
      <MobileCheckBar />
    </>
  );
}
