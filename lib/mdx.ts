import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { PillarSlug } from "@/content/site";

export type ArticleFrontmatter = {
  title: string;
  description: string;
  slug: string;
  pillar: PillarSlug;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  /** Date the article's facts were last checked (CPF articles). Shown on the page when present. */
  lastReviewed?: string;
  /** 3–5 takeaway bullets, shown in a box near the top of longer articles. */
  takeaways?: string[];
  /** FAQ pairs, shown in the article body and emitted as FAQPage JSON-LD. */
  faqs?: { question: string; answer: string }[];
  author: string;
  heroImage: string;
  ogImage: string;
  disclaimer: boolean;
};

export type ArticleMeta = ArticleFrontmatter & {
  readingTimeMinutes: number;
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
  "publishedAt",
  "updatedAt",
  "author",
  "heroImage",
  "ogImage",
  "disclaimer",
];

function readingTimeMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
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

  const frontmatter = data as unknown as ArticleFrontmatter;
  return {
    ...frontmatter,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    readingTimeMinutes: readingTimeMinutes(content),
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

/** Reading time for an arbitrary body of text. */
export function readingTime(content: string): number {
  return readingTimeMinutes(content);
}

/** True when a public image path (e.g. /images/articles/x.jpg) exists on disk. */
export function publicImageExists(publicPath: string): boolean {
  const clean = publicPath.replace(/^\/+/, "");
  return fs.existsSync(path.join(process.cwd(), "public", clean));
}
