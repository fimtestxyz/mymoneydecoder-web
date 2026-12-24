import type { Metadata } from "next";
import { PILLARS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/content/site";
import { configuredSocials } from "@/components/SocialIcons";
import type { ArticleMeta } from "./mdx";

/**
 * Open Graph image for an article, as an ABSOLUTE URL (scrapers and
 * the mandatory-OG gate both need absolute URLs, not site-relative
 * paths): explicit ogImage first, else the hero photo — but only
 * when its file actually exists (article.heroImageExists is the
 * build-time fs check; a missing file must never be advertised) —
 * else the dynamic /api/og route, which renders a branded 1200x630
 * PNG for the article (verified live: 200 image/png).
 */
export function articleOgImage(article: ArticleMeta): string {
  const absolute = (p: string): string => {
    if (p.startsWith("http://") || p.startsWith("https://")) return p;
    return `${SITE_URL}${p.startsWith("/") ? p : `/${p}`}`;
  };
  if (article.ogImage && article.ogImage.trim() !== "") {
    return absolute(article.ogImage);
  }
  if (article.heroImage && article.heroImageExists) {
    return absolute(article.heroImage);
  }
  const params = new URLSearchParams({
    title: article.title,
    category: article.pillar.replaceAll("-", " "),
    author: "MyMoneyDecoder Editorial",
  });
  return `${SITE_URL}/api/og?${params.toString()}`;
}

/**
 * Full metadata for a static page: title, description, canonical,
 * Open Graph and Twitter tags. Every route uses this helper.
 *
 * `absoluteTitle` bypasses the root layout's `— MyMoneyDecoder`
 * title template: use it only when the title already carries the
 * brand (the homepage), so the brand is never repeated in the
 * title tag. OG / Twitter titles use the same string, unsuffixed.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogImage,
  keywords,
  absoluteTitle,
}: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  keywords?: string[];
  absoluteTitle?: string;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const image =
    ogImage ?? `/api/og?title=${encodeURIComponent(title)}`;
  const displayTitle = absoluteTitle ?? `${title} — ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: url,
      types: {
        "application/rss+xml": [
          { url: "/feed.xml", title: `${SITE_NAME} — Latest articles` },
        ],
      },
    },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title: displayTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: displayTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: displayTitle,
      description,
      images: [image],
    },
  };
}

export function articleMetadata(article: ArticleMeta): Metadata {
  const url = `${SITE_URL}/articles/${article.slug}`;
  const ogImage = articleOgImage(article);
  // Only the generated /api/og image has known 1200x630 dimensions;
  // a real photo file must not claim them.
  const isGenerated = ogImage.startsWith(`${SITE_URL}/api/og`);
  // seoTitle is a shorter, search-facing <title>; the H1 stays the
  // article's own title. Open Graph / Twitter keep the H1 title so
  // the shared card matches the page a reader sees.
  const pageTitle = article.seoTitle?.trim() || article.title;
  const metaDescription =
    article.seoDescription?.trim() || article.description;
  return {
    title: pageTitle,
    description: metaDescription,
    openGraph: {
      type: "article",
      url,
      siteName: SITE_NAME,
      title: article.title,
      description: metaDescription,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.bylineAuthor ?? "MyMoneyDecoder Editorial"],
      section:
        PILLARS.find((pillar) => pillar.slug === article.pillar)?.title ??
        article.pillar,
      tags: article.tags,
      images: isGenerated
        ? [{ url: ogImage, width: 1200, height: 630, alt: article.title }]
        : [
            {
              url: ogImage,
              width: 1600,
              height: 900,
              alt: article.title,
            },
          ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: metaDescription,
      images: [ogImage],
    },
    alternates: {
      canonical: url,
      types: {
        "application/rss+xml": [
          { url: "/feed.xml", title: `${SITE_NAME} — Latest articles` },
        ],
      },
    },
  };
}

/** JSON-LD BreadcrumbList — Home › Pillar › Article, or Home › Pillar. */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** JSON-LD for an article page (Schema.org Article). */
export function articleJsonLd(article: ArticleMeta) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription?.trim() || article.description,
    inLanguage: "en-SG",
    author: article.bylineAuthor
      ? {
          "@type": "Person",
          name: article.bylineAuthor,
          url: `${SITE_URL}/about`,
        }
      : {
          "@type": "Organization",
          name: "MyMoneyDecoder Editorial",
          url: SITE_URL,
        },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo-horizontal.png`,
    },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    articleSection:
      PILLARS.find((pillar) => pillar.slug === article.pillar)?.title ??
      article.pillar,
    keywords: article.tags.join(", "),
    wordCount: article.wordCount,
    ...(article.tags.length > 0
      ? {
          about: article.tags.map((tag) => ({
            "@type": "Thing",
            name: tag,
          })),
        }
      : {}),
    // Sources are validated https-only in lib/mdx.ts; citing them in
    // schema helps search/AI engines attribute figures to their origin.
    citation: article.sources.map((source) => ({
      "@type": "CreativeWork",
      name: source.label,
      url: source.href,
    })),
    image: articleOgImage(article),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/articles/${article.slug}`,
    },
  };
}

/** JSON-LD for the publication as an organisation (used on the homepage). */
export function organisationJsonLd() {
  const sameAs = configuredSocials().map((profile) => profile.url);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo-horizontal.png`,
    description: SITE_DESCRIPTION,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/**
 * JSON-LD WebSite (homepage). sameAs lists only the social profiles
 * configured in content/socials.json — unconfigured platforms are
 * omitted, never linked to a profile that does not exist.
 */
export function websiteJsonLd() {
  const sameAs = configuredSocials().map((profile) => profile.url);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "en-SG",
    ...(sameAs.length > 0 ? { sameAs } : {}),
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

/**
 * JSON-LD AboutPage + Organization for /about (About v3.0 §6).
 * sameAs lists only the official MyMoneyDecoder profiles configured
 * in content/socials.json — never the founder's personal accounts.
 * (About v3.0 PR 1; personJsonLd was deleted in About v3.0 PR 3
 * along with /my-story.)
 */
export function aboutPageJsonLd() {
  const sameAs = configuredSocials().map((profile) => profile.url);
  const description =
    "Discover MyMoneyDecoder, a Singapore-focused wealth intelligence platform covering wealth building, FIRE, financial optimisation and wealth preservation through practical insights, transparent frameworks and financial tools.";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/about`,
        url: `${SITE_URL}/about`,
        name: "About MyMoneyDecoder — Wealth Intelligence & Financial Freedom",
        description,
        inLanguage: "en-SG",
        about: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/logo-horizontal.png`,
        description: SITE_DESCRIPTION,
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    ],
  };
}

/** JSON-LD FAQPage — only for Q&A that actually appears on the page. */
export function faqPageJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * JSON-LD WebApplication for a free calculator tool page. The tool is
 * free to use with no account — the Offer states that explicitly so
 * search engines never present it as paid or gated.
 */
export function webApplicationJsonLd({
  name,
  url,
  description,
}: {
  name: string;
  url: string;
  description: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    url,
    description,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    inLanguage: "en-SG",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "SGD",
    },
  };
}
