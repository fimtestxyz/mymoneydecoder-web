import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { PILLARS, type PillarSlug } from "@/content/site";

/**
 * Visual key takeaways — the standard article summary: a short
 * headline, exactly four compact tiles (scannable value + brief
 * label) and a navy footer takeaway. Rendered by
 * components/ArticleKeyTakeawaysVisual.tsx. Required on every
 * article; the old lengthy bullet `takeaways` format is retired.
 */
export type ArticleTakeawayVisual = {
  title: string;
  /** Short side note beside the headline, e.g. "Wealth ≠ freedom". */
  accent?: string;
  items: { value: string; label: string }[];
  footer: string;
  /** Substring of `footer` rendered in gold. */
  footerHighlight?: string;
};

export type ArticleFrontmatter = {
  title: string;
  description: string;
  slug: string;
  pillar: PillarSlug;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  /**
   * Date the article's figures and source links were last actually
   * re-checked against their sources. Only meaningful together with
   * `verified: true` (see below); the build rejects a `lastReviewed`
   * without it, so a batch/format edit can never manufacture a
   * "Last verified" claim.
   */
  lastReviewed?: string;
  /**
   * Standing dates rule (2026-12-11): set `verified: true` and
   * `lastReviewed` ONLY after a real per-article verification of the
   * figures/links on that date. Format-only edits (frontmatter
   * reorder, component moves, thumbnail/copy standardisation) must
   * never set `verified`, refresh `lastReviewed`, or bump
   * `updatedAt` to imply verification that did not happen;
   * `updatedAt` moves only for a substantive content update.
   * Absent/false = the byline shows "Updated <updatedAt>" only.
   */
  verified?: boolean;
  /**
   * Clickable source bibliography rendered visibly at the end of
   * every article. Required and validated in parseArticleFile:
   * non-empty, labelled, https-only and free of duplicate hrefs, so
   * the bibliography can never silently disappear. Entries must
   * cover figures repeated in summary tiles and FAQs, not only
   * inline body links.
   */
  sources: { label: string; href: string }[];
  /** Visual key takeaways shown near the top of every article. */
  takeawayVisual: ArticleTakeawayVisual;
  /** FAQ pairs, shown in the article body and emitted as FAQPage JSON-LD. */
  faqs?: { question: string; answer: string }[];
  author: string;
  /**
   * Display name shown as the byline and in Article JSON-LD.
   * Defaults to "MyMoneyDecoder Editorial" when absent.
   */
  authorName?: string;
  /**
   * Per-article byline override (deliberate exception only, set at
   * the user's direction). When set, the article template shows
   * "By <bylineAuthor>" instead of the editorial byline, and the SEO
   * metadata uses it as the author. Absent on every article except
   * where the user explicitly asked for an individual byline.
   */
  bylineAuthor?: string;
  /**
   * Correction/update note shown under the byline when present,
   * rendered verbatim (exact text as written in frontmatter).
   */
  correctionNote?: string;
  /**
   * SEO <title> override. When absent, the H1 title is used as the
   * page title (existing behaviour for all articles).
   */
  seoTitle?: string;
  /**
   * SEO meta description override. When absent, `description` (the
   * visible dek under the H1) is used. Lets a long visible dek keep
   * a search-length meta description without changing the page.
   */
  seoDescription?: string;
  /**
   * Related articles to show first, in order, by slug. Slugs that do
   * not match a published article are skipped; the list is then
   * filled with the standard same-pillar-first related articles.
   */
  relatedSlugs?: string[];
  /** Show the reader discussion section (comments). Default false. */
  discussion?: boolean;
  /** Show the "Was this article helpful?" feedback buttons. Default false. */
  feedback?: boolean;
  heroImage: string;
  ogImage: string;
  /**
   * Benefit-led card copy for article cards (homepage, pillar hubs,
   * related). Display only — H1, SEO title and description are
   * untouched. Falls back to title/description when absent.
   */
  cardTitle: string;
  cardDescription: string;
  /** Thumbnail artwork copy (1600x900 graphic, legible at card size). */
  thumbnailEyebrow: string;
  thumbnailHook: string;
  thumbnailSubline: string;
  thumbnailPill: string;
  thumbnailNote: string;
  /** First-viewport payoff panel: tension -> payoff, 1-2 anchors. */
  payoff: {
    headline: string;
    detail: string;
    ctas: { label: string; href: string }[];
  };
  /** Mid-article continue-reading target + framing. */
  continueReading: { slug: string; eyebrow: string; heading: string };
};

export type ArticleMeta = ArticleFrontmatter & {
  readingTimeMinutes: number;
  /** Body word count, emitted as Article JSON-LD wordCount. */
  wordCount?: number;
  /** Precomputed on the server (fs check) so client components can render the hero without importing Node modules. */
  heroImageExists: boolean;
};

export type Article = ArticleMeta & {
  content: string;
};

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

const REQUIRED_FIELDS: (keyof ArticleFrontmatter)[] = [
  "title",
  "description",
  "slug",
  "pillar",
  "tags",
  "takeawayVisual",
  "publishedAt",
  "updatedAt",
  "author",
  "heroImage",
  "ogImage",
  "cardTitle",
  "cardDescription",
  "thumbnailEyebrow",
  "thumbnailHook",
  "thumbnailSubline",
  "thumbnailPill",
  "thumbnailNote",
  "payoff",
  "continueReading",
  "sources",
];

/**
 * The six pillar slugs. An article with any other pillar value would
 * silently vanish from pillar pages and related reading, so the build
 * fails on it instead.
 */
const VALID_PILLAR_SLUGS = new Set<string>(
  PILLARS.map((pillar) => pillar.slug),
);

/**
 * The visual key-takeaways standard is exact: a headline, four
 * tiles and a footer. Anything else fails the build rather than
 * rendering a broken or lengthy summary.
 */
export function validateTakeawayVisual(
  visual: unknown,
  fileName: string,
): ArticleTakeawayVisual {
  const fail = (reason: string): never => {
    throw new Error(
      `Article ${fileName} has invalid takeawayVisual: ${reason}`,
    );
  };
  if (!visual || typeof visual !== "object") fail("missing object");
  const v = visual as Record<string, unknown>;
  if (typeof v.title !== "string" || v.title.trim() === "") {
    fail("title must be a non-empty string");
  }
  if (typeof v.footer !== "string" || v.footer.trim() === "") {
    fail("footer must be a non-empty string");
  }
  if (
    v.accent !== undefined &&
    (typeof v.accent !== "string" || v.accent.trim() === "")
  ) {
    fail("accent must be a non-empty string when present");
  }
  if (
    v.footerHighlight !== undefined &&
    (typeof v.footerHighlight !== "string" ||
      !(v.footer as string).includes(v.footerHighlight))
  ) {
    fail("footerHighlight must be a substring of footer");
  }
  if (!Array.isArray(v.items) || v.items.length !== 4) {
    fail("items must contain exactly four tiles");
  }
  for (const item of v.items as unknown[]) {
    if (!item || typeof item !== "object") fail("each tile must be an object");
    const tile = item as Record<string, unknown>;
    if (typeof tile.value !== "string" || tile.value.trim() === "") {
      fail("each tile needs a non-empty value");
    }
    if (typeof tile.label !== "string" || tile.label.trim() === "") {
      fail("each tile needs a non-empty label");
    }
  }
  return visual as ArticleTakeawayVisual;
}

/**
 * Every article carries a visible, clickable Sources bibliography.
 * Fail the build on a missing/empty list, an unlabelled entry, a
 * non-https href or a duplicate href (the template keys list items
 * by href) instead of rendering an article without traceable
 * sources.
 */
export function validateSources(
  sources: unknown,
  fileName: string,
): { label: string; href: string }[] {
  const fail = (reason: string): never => {
    throw new Error(`Article ${fileName} has invalid sources: ${reason}`);
  };
  if (!Array.isArray(sources) || sources.length === 0) {
    fail("sources must be a non-empty list");
  }
  const seen = new Set<string>();
  for (const source of sources as unknown[]) {
    if (!source || typeof source !== "object") {
      fail("each source must be an object");
    }
    const { label, href } = source as Record<string, unknown>;
    if (typeof label !== "string" || label.trim() === "") {
      fail("each source needs a non-empty label");
    }
    if (typeof href !== "string" || !href.startsWith("https://")) {
      fail(`source href must be an https URL: ${String(href)}`);
    }
    if (seen.has(href as string)) {
      fail(`duplicate source href: ${href as string}`);
    }
    seen.add(href as string);
  }
  return sources as { label: string; href: string }[];
}

function countWords(content: string): number {
  return content.trim().split(/\s+/).filter(Boolean).length;
}

function readingTimeMinutes(content: string): number {
  return Math.max(1, Math.ceil(countWords(content) / 200));
}

function parseArticleFile(filePath: string): Article {
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  for (const field of REQUIRED_FIELDS) {
    if (data[field] === undefined || data[field] === null) {
      throw new Error(
        `Article ${path.basename(filePath)} is missing frontmatter field: ${field}`,
      );
    }
  }

  if (!VALID_PILLAR_SLUGS.has(data.pillar)) {
    throw new Error(
      `Article ${path.basename(filePath)} has an invalid pillar: ${String(data.pillar)} (expected one of ${PILLARS.map((pillar) => pillar.slug).join(", ")})`,
    );
  }

  const frontmatter = data as unknown as ArticleFrontmatter;
  // Dates honesty: "Last verified" is a per-article claim. It may
  // only exist as the pair verified:true + lastReviewed, set after
  // an actual figure/link re-check (see ArticleFrontmatter). A lone
  // lastReviewed (e.g. from a batch standardisation pass) fails the
  // build instead of silently rendering as verification.
  if (frontmatter.verified !== undefined && typeof frontmatter.verified !== "boolean") {
    throw new Error(
      `Article ${path.basename(filePath)} has non-boolean verified frontmatter`,
    );
  }
  if (frontmatter.verified === true && !frontmatter.lastReviewed) {
    throw new Error(
      `Article ${path.basename(filePath)} sets verified: true without lastReviewed (the date figures/links were actually re-checked)`,
    );
  }
  if (frontmatter.lastReviewed && frontmatter.verified !== true) {
    throw new Error(
      `Article ${path.basename(filePath)} sets lastReviewed without verified: true — remove lastReviewed, or verify the figures/links and set both`,
    );
  }
  frontmatter.sources = validateSources(data.sources, path.basename(filePath));
  frontmatter.takeawayVisual = validateTakeawayVisual(
    data.takeawayVisual,
    path.basename(filePath),
  );
  const fm = frontmatter as unknown as Record<string, unknown>;
  const payoff = fm.payoff as { headline?: unknown; detail?: unknown; ctas?: unknown } | undefined;
  if (!payoff || typeof payoff.headline !== "string" || !payoff.headline.trim() ||
      typeof payoff.detail !== "string" || !Array.isArray(payoff.ctas) ||
      payoff.ctas.length < 1 || payoff.ctas.length > 2 ||
      payoff.ctas.some((c) => !c || typeof (c as {label?:unknown}).label !== "string" || typeof (c as {href?:unknown}).href !== "string")) {
    throw new Error(`Article ${path.basename(filePath)} has invalid payoff frontmatter`);
  }
  const cont = fm.continueReading as { slug?: unknown; eyebrow?: unknown; heading?: unknown } | undefined;
  if (!cont || typeof cont.slug !== "string" || cont.slug === frontmatter.slug ||
      typeof cont.eyebrow !== "string" || typeof cont.heading !== "string") {
    throw new Error(`Article ${path.basename(filePath)} has invalid continueReading frontmatter`);
  }
  if (frontmatter.heroImage !== frontmatter.ogImage || !frontmatter.heroImage.endsWith(".png")) {
    throw new Error(`Article ${path.basename(filePath)} must wire thumbnail PNG as heroImage and ogImage`);
  }
  return {
    ...frontmatter,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    readingTimeMinutes: readingTimeMinutes(content),
    wordCount: countWords(content),
    heroImageExists: frontmatter.heroImage
      ? publicImageExists(frontmatter.heroImage)
      : false,
    content,
  };
}

/** All articles, newest first. */
export function getAllArticles(): Article[] {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => parseArticleFile(path.join(ARTICLES_DIR, file)))
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

/** Article metadata only (no MDX body) — for index and hub pages. */
export function getAllArticleMeta(): ArticleMeta[] {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- _content is omitted from the meta on purpose
  return getAllArticles().map(({ content: _content, ...meta }) => meta);
}

export function getArticleBySlug(slug: string): Article | null {
  const filePath = path.join(ARTICLES_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  return parseArticleFile(filePath);
}

export function getArticlesByPillar(pillar: PillarSlug): ArticleMeta[] {
  return getAllArticleMeta().filter((article) => article.pillar === pillar);
}

/**
 * Related articles for an article page: same pillar first, then the rest,
 * excluding the article itself.
 */
export function related(slug: string, count = 2): ArticleMeta[] {
  const all = getAllArticleMeta();
  const current = all.find((article) => article.slug === slug);
  if (!current) return all.slice(0, count);
  const others = all.filter((article) => article.slug !== slug);
  const samePillar = others.filter(
    (article) => article.pillar === current.pillar,
  );
  const rest = others.filter((article) => article.pillar !== current.pillar);
  return [...samePillar, ...rest].slice(0, count);
}

/**
 * Related articles with an explicit priority list (frontmatter
 * relatedSlugs): the named articles first, in order — but only ones
 * that actually exist as published articles. Unknown slugs are
 * skipped silently, never rendered as broken cards; the list is then
 * filled with the standard same-pillar-first related articles.
 */
export function relatedWithPriority(
  slug: string,
  prioritySlugs: string[],
  count = 3,
): ArticleMeta[] {
  const all = getAllArticleMeta();
  const bySlug = new Map(all.map((article) => [article.slug, article]));
  const picked: ArticleMeta[] = [];
  for (const priority of prioritySlugs) {
    if (priority === slug) continue;
    const article = bySlug.get(priority);
    if (article && !picked.includes(article)) picked.push(article);
  }
  if (picked.length >= count) return picked.slice(0, count);
  const filler = related(slug, count).filter(
    (article) => !picked.includes(article),
  );
  return [...picked, ...filler].slice(0, count);
}

/** Reading time for an arbitrary body of text. */
export function readingTime(content: string): number {
  return readingTimeMinutes(content);
}

/** True when a public image path (e.g. /images/articles/x.jpg) exists on disk. */
export function publicImageExists(publicPath: string): boolean {
  const clean = publicPath.replace(/^\/+/, "");
  return fs.existsSync(path.join(process.cwd(), "public", clean));
}
