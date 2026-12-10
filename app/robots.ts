import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

/**
 * robots.txt — the whole site is crawlable, except the API routes.
 * Agent bots are named explicitly: an AI search or assistant bot never
 * has to guess whether it is welcome. See SEO-GEO-STRATEGY.md for the
 * policy, including the one deliberate exclusion (Bytespider).
 */
const AI_BOTS = [
  // OpenAI
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  // Anthropic
  "ClaudeBot",
  "anthropic-ai",
  "Claude-Web",
  // Google AI features
  "Google-Extended",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Apple
  "Applebot-Extended",
  // Meta
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  // Common Crawl (feeds many search indexes)
  "CCBot",
  // Cohere, You.com, DuckDuckGo
  "cohere-ai",
  "YouBot",
  "DuckAssistBot",
];

/**
 * Social crawlers that fetch Open Graph previews. They must be able
 * to reach article pages AND the dynamic OG image at /api/og — the
 * default "*" rule disallows all of /api/, which would leave
 * LinkedIn with no preview image. They are allowed /api/og only:
 * /api/newsletter stays disallowed, and nothing else under /api/
 * exists for them to fetch.
 */
const SOCIAL_CRAWLERS = ["LinkedInBot", "facebookexternalhit"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      // Deliberate exclusion (see header comment): Bytespider is disallowed.
      { userAgent: "Bytespider", disallow: "/" },
      ...SOCIAL_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: ["/", "/api/og"],
        disallow: ["/api/newsletter", "/api/comments"],
      })),
      // A named rule replaces the "*" rule for that bot, so the
      // /api/ exclusion must be repeated here or AI bots could
      // crawl API routes the default rule keeps them out of.
      ...AI_BOTS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: "/api/",
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
