import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/content/site";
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
    author: "Yumi",
  });
  return `${SITE_URL}/api/og?${params.toString()}`;
}

/**
 * Full metadata for a static page: title, description, canonical,
 * Open Graph and Twitter tags. Every route uses this helper.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogImage,
  keywords,
}: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  keywords?: string[];
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const image =
    ogImage ?? `/api/og?title=${encodeURIComponent(title)}`;
  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title: `${title} — ${SITE_NAME}`,
      description,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${SITE_NAME}`,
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
  return {
    title: pageTitle,
    description: article.description,
    openGraph: {
      type: "article",
      url,
      siteName: SITE_NAME,
      title: article.title,
      description: article.description,
      publishedTime: article.publishedAt,
      ...(article.updatedAt !== article.publishedAt
        ? { modifiedTime: article.updatedAt }
        : {}),
      authors: [article.bylineAuthor ?? "MyMoneyDecoder Editorial"],
      tags: article.tags,
      images: isGenerated
        ? [{ url: ogImage, width: 1200, height: 630 }]
        : [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
      images: [ogImage],
    },
    alternates: { canonical: url },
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
    description: article.description,
    inLanguage: "en-SG",
    author: article.bylineAuthor
      ? {
          "@type": "Person",
          name: article.bylineAuthor,
          url: `${SITE_URL}/my-story`,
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
    },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    image: articleOgImage(article),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/articles/${article.slug}`,
    },
  };
}

/** JSON-LD for the publication as an organisation (used on the homepage). */
export function organisationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "A wealth intelligence publication and educational resource for affluent professionals and high-net-worth individuals in Singapore.",
    founder: {
      "@type": "Person",
      name: "Yumi",
      url: `${SITE_URL}/my-story`,
    },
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
    description:
      "A wealth intelligence publication and educational resource for affluent professionals and high-net-worth individuals in Singapore.",
    inLanguage: "en-SG",
    ...(sameAs.length > 0 ? { sameAs } : {}),
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

/**
 * JSON-LD AboutPage + Organization for /about (About v3.0 §6).
 * sameAs lists only the official MyMoneyDecoder profiles configured
 * in content/socials.json — never the founder's personal accounts.
 * (About v3.0 PR 1; personJsonLd changes belong to PR 3.)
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
        name: "About MyMoneyDecoder | Wealth Intelligence & Financial Freedom",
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
        description,
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    ],
  };
}

/** JSON-LD Person for the founder (used on /my-story). sameAs lists
    only the publication's configured profiles — the founder's personal
    Instagram was removed in About v3.0 PR 2. The UOB line below is
    pre-existing published content (founder-supplied); resume
    verification is still an open item — see the /my-story page notes.
    This whole helper is rewritten/deleted in About v3.0 PR 3. */
export function personJsonLd() {
  const sameAs = configuredSocials().map((profile) => profile.url);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Yumi Han",
    url: `${SITE_URL}/my-story`,
    jobTitle: "Founder, MyMoneyDecoder",
    description:
      "Former UOB banker with 17+ years of banking experience, former Vice President in Digital Acquisition & Wealth Sales Analytics, and founder of MyMoneyDecoder, a wealth intelligence publication and educational resource for affluent professionals and high-net-worth individuals in Singapore. Personally financially independent; became a mother at 43 and writes about Fat FIRE and lifestyle freedom.",
    sameAs,
    knowsAbout: [
      "Personal finance",
      "Financial independence",
      "Fat FIRE",
      "Wealth preservation",
      "Banking",
      "Wealth analytics",
      "Data analytics",
      "Digital acquisition",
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
