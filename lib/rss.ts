import { PILLARS, SITE_DESCRIPTION, SITE_NAME, SITE_URL, type Pillar } from "@/content/site";
import type { ArticleMeta } from "./mdx";

/**
 * RSS 2.0 feeds — summary only (never full article text, so the
 * feed drives readers to the canonical article and does not hand
 * scrapers a clean full-text copy). Main feed at /feed.xml, one
 * feed per pillar at /feed/<pillar-slug>.xml.
 *
 * Every item carries: title, canonical link + guid, summary
 * description, author (dc:creator), pubDate (publishedAt),
 * categories (pillar title + tags) and the 1600x900 thumbnail
 * (media:thumbnail / media:content + enclosure).
 */

export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function absolute(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function rfc822(date: string): string {
  return new Date(`${date}T00:00:00+08:00`).toUTCString();
}

export function pillarFeedPath(pillar: Pillar): string {
  return `/feed/${pillar.slug}.xml`;
}

function itemXml(article: ArticleMeta): string {
  const url = `${SITE_URL}/articles/${article.slug}`;
  const summary = article.seoDescription?.trim() || article.description;
  const author =
    article.bylineAuthor ?? article.authorName ?? "MyMoneyDecoder Editorial";
  const pillarTitle =
    PILLARS.find((pillar) => pillar.slug === article.pillar)?.title ??
    article.pillar;
  const categories = [pillarTitle, ...article.tags]
    .map((category) => `      <category>${escapeXml(category)}</category>`)
    .join("\n");
  const thumbnail = absolute(article.ogImage || article.heroImage);
  return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(summary)}</description>
      <dc:creator>${escapeXml(author)}</dc:creator>
      <pubDate>${rfc822(article.publishedAt)}</pubDate>
${categories}
      <media:thumbnail url="${escapeXml(thumbnail)}" width="1600" height="900" />
      <media:content url="${escapeXml(thumbnail)}" medium="image" type="image/png" width="1600" height="900" />
      <enclosure url="${escapeXml(thumbnail)}" type="image/png" length="0" />
    </item>`;
}

export function buildRssFeed({
  articles,
  title,
  description,
  feedPath,
  pagePath,
}: {
  articles: ArticleMeta[];
  title: string;
  description: string;
  feedPath: string;
  pagePath: string;
}): string {
  const sorted = [...articles].sort((a, b) =>
    a.publishedAt < b.publishedAt ? 1 : -1,
  );
  const lastBuild = sorted.length
    ? rfc822(
        sorted.reduce(
          (latest, article) =>
            article.updatedAt > latest ? article.updatedAt : latest,
          sorted[0].updatedAt,
        ),
      )
    : rfc822("2026-01-01");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(`${SITE_URL}${pagePath}`)}</link>
    <description>${escapeXml(description)}</description>
    <language>en-SG</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}${feedPath}`)}" rel="self" type="application/rss+xml" />
    <image>
      <url>${SITE_URL}/logo.png</url>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(`${SITE_URL}${pagePath}`)}</link>
    </image>
${sorted.map(itemXml).join("\n")}
  </channel>
</rss>
`;
}

export function mainFeed(articles: ArticleMeta[]): string {
  return buildRssFeed({
    articles,
    title: `${SITE_NAME} — Latest articles`,
    description: SITE_DESCRIPTION,
    feedPath: "/feed.xml",
    pagePath: "/articles",
  });
}

export function pillarFeed(pillar: Pillar, articles: ArticleMeta[]): string {
  return buildRssFeed({
    articles: articles.filter((article) => article.pillar === pillar.slug),
    title: `${SITE_NAME} — ${pillar.title}`,
    description: pillar.description,
    feedPath: pillarFeedPath(pillar),
    pagePath: pillar.href,
  });
}

export const RSS_CONTENT_TYPE = "application/rss+xml; charset=utf-8";
export const RSS_CACHE_CONTROL =
  "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";
