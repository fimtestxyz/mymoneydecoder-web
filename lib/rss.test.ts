import { describe, expect, it } from "vitest";
import { PILLARS } from "@/content/site";
import { getAllArticleMeta } from "./mdx";
import { escapeXml, mainFeed, pillarFeed } from "./rss";

describe("RSS feeds", () => {
  const articles = getAllArticleMeta();

  it("escapes XML", () => {
    expect(escapeXml(`A & B <C> "D" 'E'`)).toBe(
      "A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;",
    );
  });

  it("main feed lists every article, summary only, canonical guid", () => {
    const xml = mainFeed(articles);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<atom:link href="https://mymoneydecoder.com/feed.xml" rel="self"');
    expect(xml.match(/<item>/g)).toHaveLength(articles.length);
    for (const article of articles) {
      expect(xml).toContain(
        `<guid isPermaLink="true">https://mymoneydecoder.com/articles/${article.slug}</guid>`,
      );
    }
    expect(xml).toContain("<dc:creator>MyMoneyDecoder Editorial</dc:creator>");
    expect(xml).toContain("<media:thumbnail");
    expect(xml).not.toContain("<content:encoded>");
  });

  it("pillar feeds contain only that pillar", () => {
    for (const pillar of PILLARS) {
      const xml = pillarFeed(pillar, articles);
      const expected = articles.filter((a) => a.pillar === pillar.slug);
      expect(xml.match(/<item>/g) ?? []).toHaveLength(expected.length);
      expect(xml).toContain(`https://mymoneydecoder.com/feed/${pillar.slug}.xml`);
      for (const article of expected) {
        expect(xml).toContain(`/articles/${article.slug}</guid>`);
      }
    }
  });
});
