import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";
import { getAllArticleMeta } from "@/lib/mdx";

/** Sitemap — every public page, including all legal and editorial pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticleMeta();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/wealth-foundations`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/wealth-building`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/fire-and-freedom`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/wealth-optimisation`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/wealth-preservation`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/life-and-money`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/articles`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/pillars`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/tools`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/tools/freedom-blueprint`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/freedom-calculator`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/freedom-score-methodology`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/tools/fire`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/assessment`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/net-worth`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/passive-income`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/report`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/legal/disclaimer`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/legal/editorial-policy`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/legal/privacy`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/legal/terms`, changeFrequency: "yearly", priority: 0.5 },
  ];

  const articlePages: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: new Date(article.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
    // 1600x900 thumbnail (heroImage === ogImage, enforced in lib/mdx).
    images: [`${SITE_URL}${article.ogImage}`],
  }));

  return [...staticPages, ...articlePages];
}
