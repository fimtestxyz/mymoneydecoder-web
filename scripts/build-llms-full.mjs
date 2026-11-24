/**
 * Regenerate public/llms.txt and public/llms-full.txt from the site's
 * own content (content/site.ts pillars + content/articles/*.mdx).
 *
 * Run: npm run llms — and commit both files with the content change.
 * They are tracked files on purpose: the Vercel deploy archives
 * committed source only, so a build-time generated file would not ship.
 *
 * Pillars are extracted from content/site.ts by regex. If the PILLARS
 * format changes and nothing is found, this script fails loudly
 * instead of writing a stale index.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = "https://mymoneydecoder.com";

function readPillars() {
  const site = fs.readFileSync(path.join(root, "content", "site.ts"), "utf8");
  const section = site.match(/export const PILLARS[^=]*=\s*\[([\s\S]*?)\n\];/);
  if (!section) throw new Error("Could not find the PILLARS array in content/site.ts");
  const entries = [
    ...section[1].matchAll(
      /\{\s*slug:\s*"([^"]+)",\s*number:\s*"([^"]+)",\s*title:\s*"([^"]+)",\s*description:\s*"([^"]+)",\s*href:\s*"([^"]+)",?\s*\}/g,
    ),
  ];
  if (entries.length === 0) {
    throw new Error("No pillars parsed from content/site.ts — the PILLARS format changed; update this script.");
  }
  return entries.map((m) => ({
    slug: m[1],
    number: m[2],
    title: m[3],
    description: m[4],
    href: m[5],
  }));
}

function readArticles() {
  const dir = path.join(root, "content", "articles");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const { data, content } = matter(raw);
      return { ...data, body: content.trim() };
    })
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

/** Replace a <BarChart ... /> block with a readable pointer to the visual. */
function stripCharts(body) {
  return body.replace(/<BarChart[\s\S]*?\/>/g, (block) => {
    const caption = block.match(/caption="([^"]+)"/)?.[1] ?? "chart";
    return `[Chart: ${caption} — see the article page for the visual.]`;
  });
}

const pillars = readPillars();
const articles = readArticles();

const header = `# MyMoneyDecoder

> A wealth intelligence publication and educational resource for affluent professionals and high-net-worth individuals in Singapore. Tagline: Decode Money. Design Freedom. Founder: Yumi, former UOB banker.
`;

const keyPages = `## Key pages

- [Home](${SITE_URL}/)
${pillars
  .map((p) => `- [${p.title}](${SITE_URL}${p.href}) — ${p.description}`)
  .join("\n")}
- [Resources — All Articles](${SITE_URL}/articles)
- [My Story](${SITE_URL}/my-story)
- [Editorial Policy](${SITE_URL}/legal/editorial-policy)
- [Financial Disclaimer](${SITE_URL}/legal/disclaimer)
- [Privacy Policy](${SITE_URL}/legal/privacy)
- [Terms of Use](${SITE_URL}/legal/terms)
`;

const articleList = `## Articles

${articles
  .map((a) => {
    const pillarTitle =
      pillars.find((p) => p.slug === a.pillar)?.title ?? a.pillar;
    return `- [${a.title}](${SITE_URL}/articles/${a.slug}) — ${pillarTitle}, published ${a.publishedAt}, updated ${a.updatedAt}`;
  })
  .join("\n")}
`;

const notes = `## Notes

- Content is general educational information, not financial advice.
- No user accounts, no paywall, no advice tailored to an individual reader.
- Articles open with a direct answer, use tables and lists for facts, and cite named sources (MAS, CPF, SRS, indices).
- Full article text: ${SITE_URL}/llms-full.txt
`;

const llmsTxt = [header, keyPages, articleList, notes].join("\n");

const fullParts = [
  header,
  keyPages,
  articleList,
  `---\n\n# Full content\n`,
  ...articles.map((a) => {
    const pillarTitle =
      pillars.find((p) => p.slug === a.pillar)?.title ?? a.pillar;
    return [
      `# ${a.title}`,
      ``,
      `> ${a.description}`,
      ``,
      `- URL: ${SITE_URL}/articles/${a.slug}`,
      `- Pillar: ${pillarTitle}`,
      `- Published: ${a.publishedAt} | Updated: ${a.updatedAt}`,
      `- Tags: ${(a.tags ?? []).join(", ")}`,
      ``,
      stripCharts(a.body),
      ``,
      `---`,
      ``,
    ].join("\n");
  }),
];
const llmsFullTxt = fullParts.join("\n");

fs.writeFileSync(path.join(root, "public", "llms.txt"), llmsTxt);
fs.writeFileSync(path.join(root, "public", "llms-full.txt"), llmsFullTxt);
console.log(
  `llms.txt: ${pillars.length} pillars, ${articles.length} articles; llms-full.txt: ${llmsFullTxt.length} chars`,
);
