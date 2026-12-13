import Hero from "@/components/Hero";
import HomepageStepsBanner from "@/components/HomepageStepsBanner";
import EditorialPromise from "@/components/EditorialPromise";
import HomepageViewTracker from "@/components/HomepageViewTracker";
import BasicFreedomCheck from "@/components/BasicFreedomCheck";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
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
 * Homepage — one arc (2026-12-12): Discover (Hero + Basic
 * Freedom Check, Step 1) → Understand (the six pillars, one
 * starting read each) → Plan (FreedomJourneyStrip Steps 2–3, canonical CTA
 * "Take the Full Freedom Score") → Improve (BrandIntro +
 * Newsletter). One primary action per stage; the TrustStrip,
 * four tool cards and pillar card grid were removed as competing
 * messages, their claims and links folded into the stages.
 *
 * The MobileCheckBar is the persistent CTA on phones; the spacer
 * below it mirrors the bar's height so it never covers footer
 * content.
 *
 * The Newsletter section shows only when SHOW_NEWSLETTER_ON_HOMEPAGE
 * is true (config/site.ts).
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
      {/* One arc, one action per stage (2026-12-12):
          Discover (hero + Basic check) → Understand (six pillars)
          → Plan (Steps 2–3) → Improve (brand +
          newsletter). TrustStrip, the four tool cards and the
          pillar card grid left the homepage as competing
          messages; their claims/links are folded into the stages. */}
      <Hero />
      {/* Differentiation before the journey: why trust the maths
          that follows (2026-12-13). */}
      <EditorialPromise />
      <HomepageStepsBanner />
      <BasicFreedomCheck />
      <FeaturedArticles />
      <FreedomJourneyStrip currentStep={1} />
      <BrandIntro />
      {SHOW_NEWSLETTER_ON_HOMEPAGE && <Newsletter source="homepage" />}
      {/* Spacer mirroring the MobileCheckBar height (bar + safe
          area) so the bar never covers footer content on phones. */}
      <div aria-hidden="true" className="h-[calc(5rem+env(safe-area-inset-bottom))] md:hidden" />
      <MobileCheckBar />
    </>
  );
}
