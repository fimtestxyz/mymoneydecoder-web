import Hero from "@/components/Hero";
import BlueprintResumeBanner from "@/components/BlueprintResumeBanner";
import HomepageJourneyStepper from "@/components/HomepageStepsBanner";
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

export const metadata = pageMetadata({
  // Search-facing title only (SEO/GEO audit 2026-12-24: homepage
  // targets Basic Freedom Check intent; "FIRE Calculator Singapore"
  // belongs to /tools/fire alone so the two pages do not compete
  // for the same query). The root layout template appends
  // " — MyMoneyDecoder" in the title tag, and pageMetadata
  // mirrors title + brand into OG / Twitter. The H1
  // ("Decode Money. Design Freedom.") is unchanged.
  title: "Basic Freedom Check: How Much Is Enough in Singapore?",
  description:
    "Free financial freedom calculator for Singapore: how much is enough to make work optional? See your Freedom Number with the Basic Freedom Check — exact figures not sent to us, no commissions or affiliate links.",
  path: "/",
  ogImage: "/og/home.png",
});

/**
 * Homepage — calculator-first spine (Journey Phase 1,
 * 2026-12-15): Hero → Basic Freedom Check immediately (Step 1,
 * "See your number") → trust strip
 * ("Not another finance blog") → the three-step stepper (the
 * same journey language as /tools; the old homepage "Four
 * steps" Discover/Understand/Plan/Improve banner is retired) →
 * the six pillars as Understand content → Plan invitation
 * (FreedomJourneyStrip Steps 2-3, canonical CTA "Take the Full
 * Freedom Score") → BrandIntro. Explanation now follows the
 * first result instead of standing before the first input.
 *
 * Email signup is disabled (owner decision 2026-12-22, PR #117):
 * SHOW_NEWSLETTER_ON_HOMEPAGE is false, no newsletter form renders
 * anywhere, and /api/newsletter returns 410. The gated section below
 * is dormant re-enable code only — do not re-wire Kit without a new
 * owner decision.
 *
 * The MobileCheckBar is the persistent CTA on phones; while it
 * is on screen, globals.css pads the footer end clear of it
 * (a spacer here would sit before the footer and could not
 * protect the footer's last lines).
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
      {/* Calculator-first (Journey Phase 1, 2026-12-15): the
          check sits immediately after the hero; trust copy,
          the three-step stepper and the pillars follow the
          first result instead of preceding the first input. */}
      {/* Resume banner renders only for a returning Blueprint
          drafter (saved draft on this device); null for everyone
          else, so the calculator-first spine is unchanged. */}
      <Hero />
      <BlueprintResumeBanner location="homepage" />
      <BasicFreedomCheck />
      {SHOW_NEWSLETTER_ON_HOMEPAGE && (
        <section aria-label="Weekly email" className="bg-white">
          <div className="mx-auto max-w-container-standard px-4 py-12 sm:px-6">
            <Newsletter source="homepage" variant="score" showSample />
          </div>
        </section>
      )}
      {/* Differentiation after the check: why trust the maths
          you just saw (moved below the check, Journey Phase 1). */}
      <EditorialPromise />
      <HomepageJourneyStepper />
      <FeaturedArticles />
      <FreedomJourneyStrip currentStep={1} />
      <BrandIntro />
      <MobileCheckBar />
    </>
  );
}
