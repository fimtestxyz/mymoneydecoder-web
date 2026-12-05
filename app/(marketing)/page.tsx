import Hero from "@/components/Hero";
import FreedomScoreSection from "@/components/FreedomScoreSection";
import Audience from "@/components/Audience";
import Journey from "@/components/Journey";
import Pillars from "@/components/Pillars";
import Tools from "@/components/Tools";
import FeaturedArticles from "@/components/FeaturedArticles";
import ShareFreedom from "@/components/ShareFreedom";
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
 * Homepage — 10 sections in order:
 * Hero / Freedom Score / Who This Is For / The Freedom Journey /
 * The Six Pillars / Tools & Calculators / Featured Wealth
 * Intelligence / Share the Freedom / Meet the Founder / Newsletter /
 * Footer (the footer is rendered by the root layout). The former
 * Platform (Ecosystem) section was merged into Tools & Calculators
 * in the 2026-12-04 homepage cleanup — the five live tools live
 * there now, each once, with the roadmap as a single line. Share the
 * Freedom sits after the content/insights step (FeaturedArticles)
 * and before the closing trust + final-CTA zone (Founder +
 * Newsletter).
 * The Freedom Score section sits immediately after the hero. It
 * shows an ILLUSTRATIVE example score of 72/100 and computes no
 * personal score — the hero carries no calculator (see
 * components/Hero.tsx). The full calculator remains the sole source
 * of a personalised Freedom Score.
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
      <FreedomScoreSection />
      <Audience />
      <Journey />
      <Pillars />
      <Tools />
      <FeaturedArticles />
      <ShareFreedom />
      <Founder />
      {SHOW_NEWSLETTER_ON_HOMEPAGE && <Newsletter source="homepage" />}
    </>
  );
}
