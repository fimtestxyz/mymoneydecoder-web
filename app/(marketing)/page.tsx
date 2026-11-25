import Hero from "@/components/Hero";
import Audience from "@/components/Audience";
import Pillars from "@/components/Pillars";
import FeaturedArticles from "@/components/FeaturedArticles";
import Journey from "@/components/Journey";
import Founder from "@/components/Founder";
import Newsletter from "@/components/Newsletter";
import { organisationJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";
import { SITE_DESCRIPTION } from "@/content/site";

export const metadata = pageMetadata({
  title: "Decode Money. Design Freedom.",
  description: SITE_DESCRIPTION,
  path: "/",
  ogImage: "/og/home.png",
});

/**
 * Homepage — 8 sections in order:
 * Hero / Who This Is For / What is MyMoneyDecoder / Featured Wealth
 * Intelligence / Financial Freedom Journey / Meet the Founder /
 * Newsletter / Footer (the footer is rendered by the root layout).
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
      <FeaturedArticles />
      <Journey />
      <Founder />
      <Newsletter source="homepage" />
    </>
  );
}
