/**
 * IndexNow ping — notify Bing (and other IndexNow engines, which
 * feed ChatGPT/Perplexity discovery) that pages changed.
 *
 * Run AFTER a deploy that changes pages is live (the key file must
 * serve at fe6952734e2742b38c2f2034c7df7f08.txt first):
 *   node scripts/indexnow.mjs [url ...]
 * With no arguments it submits the homepage, /articles, /tools and
 * every article URL from content/articles. The key is public by
 * design: IndexNow verifies ownership by fetching the key file.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KEY = "fe6952734e2742b38c2f2034c7df7f08";
const HOST = "mymoneydecoder.com";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
const urlList =
  args.length > 0
    ? args
    : [
        `https://${HOST}/`,
        `https://${HOST}/articles`,
        `https://${HOST}/tools`,
        ...fs
          .readdirSync(path.join(root, "content", "articles"))
          .filter((f) => f.endsWith(".mdx"))
          .map((f) => `https://${HOST}/articles/${f.replace(/\.mdx$/, "")}`),
      ];

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList,
  }),
});
console.log(`IndexNow: ${res.status} for ${urlList.length} URLs`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
