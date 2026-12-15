import Hero from "@/components/Hero";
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
import { SITE_DESCRIPTION } from "@/content/site";

export const metadata = pageMetadata({
  // Title tag only, absolute (bypasses the root layout's
  // " — MyMoneyDecoder" template so the brand is not repeated):
  // the H1 ("Decode Money. Design Freedom.") is unchanged. The
  // title carries the terms the publication ranks for — Singapore,
  // wealth intelligence, financial freedom — using the SEO title
  // wording approved in the V2 spec.
  title: "MyMoneyDecoder Singapore — Financial Freedom",
  absoluteTitle: "MyMoneyDecoder Singapore — Financial Freedom",
  description: SITE_DESCRIPTION,
  path: "/",
  ogImage: "/og/home.png",
});

/**
 * Homepage — calculator-first spine (Journey Phase 1,
 * 2026-12-15): Hero → Basic Freedom Check immediately (Step 1,
 * "See your number") → contextual newsletter ask → trust strip
 * ("Not another finance blog") → the three-step stepper (the
 * same journey language as /tools; the old homepage "Four
 * steps" Discover/Understand/Plan/Improve banner is retired) →
 * the six pillars as Understand content → Plan invitation
 * (FreedomJourneyStrip Steps 2-3, canonical CTA "Take the Full
 * Freedom Score") → BrandIntro. Explanation now follows the
 * first result instead of standing before the first input.
 *
 * The contextual newsletter ask reuses the Newsletter "score"
 * variant directly below the check section (not inside the
 * result, which would mean editing the check component): the
 * result renders inside the check above it, so the ask still
 * lands after the result in reading order. It replaces the old
 * bottom-of-page default newsletter section — one contextual
 * ask on the page, plus the footer compact form. The payload
 * is email + the coarse "homepage" source label only; no
 * figures are sent. Shows only when SHOW_NEWSLETTER_ON_HOMEPAGE
 * is true (config/site.ts). Journey Phase 3B adds the
 * sample-issue preview card beside this contextual ask
 * (showSample — layout only, same form and payload); the
 * footer compact ask stays a one-liner.
 *
 * The MobileCheckBar is the persistent CTA on phones; the spacer
 * below it mirrors the bar's height so it never covers footer
 * content.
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
      <Hero />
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
      {/* Spacer mirroring the MobileCheckBar height (bar + safe
          area) so the bar never covers footer content on phones. */}
      <div aria-hidden="true" className="h-[calc(5rem+env(safe-area-inset-bottom))] md:hidden" />
      <MobileCheckBar />
    </>
  );
}
