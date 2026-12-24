import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";
import { getAllArticleMeta } from "@/lib/mdx";

/**
 * Sitemap — every public page, including all legal and editorial pages.
 *
 * SEO audit 2026-12-14: changefreq/priority dropped (Google ignores
 * them); static pages carry lastModified so crawlers can schedule
 * re-checks. Bump STATIC_LAST_MODIFIED when static pages change
 * materially — an honest date beats a build timestamp.
 *
 * SEO audit 2026-12-17: /articles and the six pillar hubs derive
 * lastModified from the newest article updatedAt they list, so a new
 * or updated article moves those dates automatically. Remaining
 * static pages keep the hardcoded date (last material change:
 * SEO/GEO entity, title and socials fixes, 2026-12-24).
 */
const STATIC_LAST_MODIFIED = new Date("2026-12-24");
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticleMeta();

  const newestArticleDate = (pillar?: string): Date => {
    const dates = articles
      .filter((article) => !pillar || article.pillar === pillar)
      .map((article) => new Date(article.updatedAt).getTime());
    return dates.length
      ? new Date(Math.max(...dates, STATIC_LAST_MODIFIED.getTime()))
      : STATIC_LAST_MODIFIED;
  };

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/wealth-foundations`, lastModified: newestArticleDate("wealth-foundations") },
    { url: `${SITE_URL}/wealth-building`, lastModified: newestArticleDate("wealth-building") },
    { url: `${SITE_URL}/fire-and-freedom`, lastModified: newestArticleDate("fire-and-freedom") },
    { url: `${SITE_URL}/wealth-optimisation`, lastModified: newestArticleDate("wealth-optimisation") },
    { url: `${SITE_URL}/wealth-preservation`, lastModified: newestArticleDate("wealth-preservation") },
    { url: `${SITE_URL}/life-and-money`, lastModified: newestArticleDate("life-and-money") },
    { url: `${SITE_URL}/articles`, lastModified: newestArticleDate() },
    { url: `${SITE_URL}/pillars`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/about`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/contact`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/tools`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/tools/freedom-blueprint`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/blueprint-report`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/tools/freedom-calculator`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/freedom-score-methodology`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/tools/fire`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/tools/net-worth`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/tools/passive-income`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/legal/disclaimer`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/legal/editorial-policy`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/legal/privacy`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/legal/terms`, lastModified: STATIC_LAST_MODIFIED },
  ];

  const articlePages: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: new Date(article.updatedAt),
    // 1600x900 thumbnail (heroImage === ogImage, enforced in lib/mdx).
    images: [`${SITE_URL}${article.ogImage}`],
  }));

  return [...staticPages, ...articlePages];
}
