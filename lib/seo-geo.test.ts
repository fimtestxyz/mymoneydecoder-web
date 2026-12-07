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
      title: "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
      absoluteTitle:
        "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
      description: "Wealth intelligence for Singapore.",
      path: "/",
    });
    expect(meta.title).toEqual({
      absolute:
        "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
    });
    expect(meta.openGraph?.title).toBe(
      "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
    );
    expect(meta.twitter?.title).toBe(
      "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
    );
  });

  it("still suffixes the brand for ordinary pages", () => {
    const meta = pageMetadata({
      title: "How We Calculate Your Freedom Score",
      description: "Methodology.",
      path: "/freedom-score-methodology",
    });
    expect(meta.title).toBe("How We Calculate Your Freedom Score");
    expect(meta.openGraph?.title).toBe(
      "How We Calculate Your Freedom Score — MyMoneyDecoder",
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
    expect(questions).toContain("What is the Freedom Score?");
    expect(questions).toContain("What is the Freedom Number?");
    expect(questions).toContain("Does my CPF count toward my Freedom Score?");
    expect(questions).toContain("What does a provisional Freedom Score mean?");
    expect(METHODOLOGY_FAQS.length).toBeGreaterThanOrEqual(6);
    expect(METHODOLOGY_FAQS.length).toBeLessThanOrEqual(8);
  });

  it("calculator FAQ stays compact and grounded in the methodology", () => {
    const questions = CALCULATOR_FAQS.map((f) => f.question);
    expect(questions).toContain("What is the Freedom Number?");
    expect(questions).toContain("Why is my Freedom Score provisional?");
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
