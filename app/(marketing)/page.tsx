import Hero from "@/components/Hero";
import Audience from "@/components/Audience";
import Pillars from "@/components/Pillars";
import Tools from "@/components/Tools";
import FeaturedArticles from "@/components/FeaturedArticles";
import Journey from "@/components/Journey";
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
 * Homepage — 9 sections in order:
 * Hero / Who This Is For / What is MyMoneyDecoder / Tools & Calculators /
 * Featured Wealth Intelligence / Financial Freedom Journey / Meet the
 * Founder / Newsletter / Footer (the footer is rendered by the root layout).
 * The Newsletter section shows only when SHOW_NEWSLETTER_ON_HOMEPAGE
 * is true (config/site.ts); otherwise the hero carries the FIRE
 * calculator call-to-action instead.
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
      <Audience />
      <Pillars />
      <Tools />
      <FeaturedArticles />
      <Journey />
      <Founder />
      {SHOW_NEWSLETTER_ON_HOMEPAGE && <Newsletter source="homepage" />}
    </>
  );
}
