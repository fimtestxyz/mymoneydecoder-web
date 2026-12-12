import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { faqPageJsonLd, pageMetadata, webApplicationJsonLd } from "./seo";
import {
  CALCULATOR_FAQS,
  METHODOLOGY_FAQS,
} from "./freedom-faqs";
import sitemap from "../app/sitemap";

describe("pageMetadata absolute title", () => {
  it("bypasses the layout template so the brand is not repeated", () => {
    const meta = pageMetadata({
      title: "MyMoneyDecoder Singapore — Wealth Intelligence & Financial Freedom",
      absoluteTitle:
        "MyMoneyDecoder Singapore — Wealth Intelligence & Financial Freedom",
      description: "Wealth intelligence for Singapore.",
      path: "/",
    });
    expect(meta.title).toEqual({
      absolute:
        "MyMoneyDecoder Singapore — Wealth Intelligence & Financial Freedom",
    });
    expect(meta.openGraph?.title).toBe(
      "MyMoneyDecoder Singapore — Wealth Intelligence & Financial Freedom",
    );
    expect(meta.twitter?.title).toBe(
      "MyMoneyDecoder Singapore — Wealth Intelligence & Financial Freedom",
    );
  });

  it("still suffixes the brand for ordinary pages", () => {
    const meta = pageMetadata({
      title: "How We Calculate Your Full Freedom Score",
      description: "Methodology.",
      path: "/freedom-score-methodology",
    });
    expect(meta.title).toBe("How We Calculate Your Full Freedom Score");
    expect(meta.openGraph?.title).toBe(
      "How We Calculate Your Full Freedom Score — MyMoneyDecoder",
    );
  });
});

/**
 * SEO + GEO guards (2026-12-07): the FAQPage JSON-LD must describe
 * exactly the Q&A that appears on the page (both render from the same
 * arrays in lib/freedom-faqs.ts), the calculator's WebApplication
 * schema must stay free/no-account, the regenerated llms.txt must
 * point LLM crawlers at the tools and methodology, and the sitemap
 * must not claim static pages changed at request time.
 */
describe("faqPageJsonLd matches the visible FAQ content", () => {
  it.each([
    ["methodology", METHODOLOGY_FAQS],
    ["calculator", CALCULATOR_FAQS],
  ])("%s: every visible question and answer appears in the JSON-LD", (_name, faqs) => {
    const jsonLd = faqPageJsonLd(faqs);
    expect(jsonLd["@type"]).toBe("FAQPage");
    expect(jsonLd.mainEntity).toHaveLength(faqs.length);
    faqs.forEach((faq, i) => {
      expect(jsonLd.mainEntity[i].name).toBe(faq.question);
      expect(jsonLd.mainEntity[i].acceptedAnswer.text).toBe(faq.answer);
      expect(faq.question.trim().length).toBeGreaterThan(0);
      expect(faq.answer.trim().length).toBeGreaterThan(0);
    });
  });

  it("methodology FAQ covers the questions AI search asks", () => {
    const questions = METHODOLOGY_FAQS.map((f) => f.question);
    expect(questions).toContain("What is the Full Freedom Score?");
    expect(questions).toContain("What is the Freedom Number?");
    expect(questions).toContain("Does my CPF count toward my Full Freedom Score?");
    expect(questions).toContain("What does a provisional Full Freedom Score mean?");
    expect(METHODOLOGY_FAQS.length).toBeGreaterThanOrEqual(6);
    expect(METHODOLOGY_FAQS.length).toBeLessThanOrEqual(8);
  });

  it("calculator FAQ stays compact and grounded in the methodology", () => {
    const questions = CALCULATOR_FAQS.map((f) => f.question);
    expect(questions).toContain("What is the Freedom Number?");
    expect(questions).toContain("Why is my Full Freedom Score provisional?");
    expect(CALCULATOR_FAQS.length).toBeLessThanOrEqual(6);
  });
});

describe("webApplicationJsonLd", () => {
  it("describes the Freedom Calculator as a free web finance application", () => {
    const jsonLd = webApplicationJsonLd({
      name: "Freedom Calculator",
      url: "https://mymoneydecoder.com/tools/freedom-calculator",
      description: "How financially free are you?",
    });
    expect(jsonLd["@type"]).toBe("WebApplication");
    expect(jsonLd.applicationCategory).toBe("FinanceApplication");
    expect(jsonLd.operatingSystem).toBe("Web");
    expect(jsonLd.isAccessibleForFree).toBe(true);
    expect(jsonLd.offers.price).toBe("0");
    expect(jsonLd.url).toBe(
      "https://mymoneydecoder.com/tools/freedom-calculator",
    );
  });
});

describe("regenerated llms.txt", () => {
  const llms = fs.readFileSync(
    path.resolve(__dirname, "../public/llms.txt"),
    "utf8",
  );

  it("points LLM crawlers at the tools and the methodology", () => {
    for (const url of [
      "https://mymoneydecoder.com/tools/freedom-calculator",
      "https://mymoneydecoder.com/tools/fire",
      "https://mymoneydecoder.com/tools/net-worth",
      "https://mymoneydecoder.com/tools/passive-income",
      "https://mymoneydecoder.com/tools/freedom-blueprint",
      "https://mymoneydecoder.com/freedom-score-methodology",
      "https://mymoneydecoder.com/about",
    ]) {
      expect(llms).toContain(url);
    }
  });

  it("does not link the deleted /my-story page", () => {
    expect(llms).not.toContain("/my-story");
  });

  it("does not assert the unverified UOB employer claim", () => {
    expect(llms).not.toContain("UOB banker");
    expect(llms).toContain("20 years of experience");
  });
});

describe("sitemap static pages", () => {
  it("carries no request-time lastModified on static pages", () => {
    const entries = sitemap();
    const staticPages = entries.filter(
      (e) => !e.url.startsWith("https://mymoneydecoder.com/articles/"),
    );
    expect(staticPages.length).toBeGreaterThan(0);
    for (const entry of staticPages) {
      expect(entry.lastModified).toBeUndefined();
    }
  });

  it("does not list the retired legacy assessment/report tools", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).not.toContain("https://mymoneydecoder.com/tools/assessment");
    expect(urls).not.toContain("https://mymoneydecoder.com/tools/report");
  });

  it("keeps real updatedAt lastModified on article pages", () => {
    const entries = sitemap();
    const articles = entries.filter((e) =>
      e.url.startsWith("https://mymoneydecoder.com/articles/"),
    );
    expect(articles.length).toBeGreaterThan(0);
    for (const entry of articles) {
      expect(entry.lastModified).toBeInstanceOf(Date);
    }
  });
});

/**
 * Legacy tools retirement (2026-12-11, design review C1): the old
 * assessment/report pages were proxied from the separate calculators
 * app. They now 301 to their journey successors — assessment to the
 * Full Freedom Score (Step 2), report to the Freedom Footprint
 * (Step 3) — and no rewrite proxies the calculators app any more.
 */
describe("legacy assessment/report retirement (vercel.json)", () => {
  const config = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, "../vercel.json"), "utf8"),
  ) as {
    redirects: { source: string; destination: string; statusCode: number }[];
    rewrites?: { source: string; destination: string }[];
  };
  const bySource = new Map(config.redirects.map((r) => [r.source, r]));

  it.each([
    ["/tools/assessment", "/tools/freedom-calculator"],
    ["/tools/assessment.html", "/tools/freedom-calculator"],
    ["/assessment.html", "/tools/freedom-calculator"],
    ["/tools/report", "/tools/freedom-blueprint"],
    ["/tools/report.html", "/tools/freedom-blueprint"],
    ["/report.html", "/tools/freedom-blueprint"],
  ])("301s %s directly to %s (no chain)", (source, destination) => {
    expect(bySource.get(source)).toEqual({
      source,
      destination,
      statusCode: 301,
    });
  });

  it("proxies nothing to the legacy calculators app", () => {
    expect(config.rewrites ?? []).toEqual([]);
    expect(JSON.stringify(config)).not.toContain(
      "mymoneydecoder-calculators",
    );
  });
});

/**
 * SEO audit guards (2026-12-10): every article has a unique,
 * search-length effective title/meta description, a real 1600x900
 * OG thumbnail with dimensions + alt, and sitemap image entries;
 * named AI-bot rules keep the /api/ exclusion.
 */
import { articleMetadata } from "./seo";
import { getAllArticleMeta } from "./mdx";
import robots from "../app/robots";

describe("article SEO metadata (all articles)", () => {
  const articles = getAllArticleMeta();

  it("covers all 18 articles with unique titles and meta descriptions", () => {
    expect(articles).toHaveLength(18);
    const titles = articles.map((a) => a.seoTitle?.trim() || a.title);
    const descriptions = articles.map(
      (a) => a.seoDescription?.trim() || a.description,
    );
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it("keeps effective title (with brand) and meta description in range", () => {
    for (const a of articles) {
      const title = `${a.seoTitle?.trim() || a.title} — MyMoneyDecoder`;
      expect(title.length, a.slug).toBeLessThanOrEqual(70);
      const description = a.seoDescription?.trim() || a.description;
      expect(description.length, a.slug).toBeGreaterThanOrEqual(100);
      expect(description.length, a.slug).toBeLessThanOrEqual(165);
    }
  });

  it("advertises the 1600x900 thumbnail with alt and a canonical", () => {
    for (const a of articles) {
      expect(a.heroImageExists, a.slug).toBe(true);
      const meta = articleMetadata(a);
      expect(meta.alternates?.canonical).toBe(
        `https://mymoneydecoder.com/articles/${a.slug}`,
      );
      const images = meta.openGraph?.images as
        | { url: string; width?: number; height?: number; alt?: string }[]
        | undefined;
      expect(images?.[0]?.width, a.slug).toBe(1600);
      expect(images?.[0]?.height, a.slug).toBe(900);
      expect(images?.[0]?.alt, a.slug).toBe(a.title);
    }
  });

  it("sitemap carries an image for every article", () => {
    const entries = sitemap().filter((e) =>
      e.url.startsWith("https://mymoneydecoder.com/articles/"),
    );
    expect(entries).toHaveLength(18);
    for (const entry of entries) {
      expect(entry.images?.[0]).toMatch(
        /^https:\/\/mymoneydecoder\.com\/images\/articles\/.+\.png$/,
      );
    }
  });

  it("named AI-bot robots rules still disallow /api/", () => {
    const rules = robots().rules;
    const list = Array.isArray(rules) ? rules : [rules];
    const gpt = list.find((r) => r.userAgent === "GPTBot");
    expect(gpt?.disallow).toBe("/api/");
  });
});
