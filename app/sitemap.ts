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
 */
const STATIC_LAST_MODIFIED = new Date("2026-12-15");
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticleMeta();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/wealth-foundations`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/wealth-building`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/fire-and-freedom`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/wealth-optimisation`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/wealth-preservation`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/life-and-money`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/articles`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/pillars`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/about`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/contact`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/tools`, lastModified: STATIC_LAST_MODIFIED },
    { url: `${SITE_URL}/tools/freedom-blueprint`, lastModified: STATIC_LAST_MODIFIED },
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
