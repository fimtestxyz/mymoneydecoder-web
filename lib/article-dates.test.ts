import { describe, expect, it } from "vitest";
import { getAllArticles } from "./mdx";

/**
 * Dates honesty (2026-12-11): "Last verified" is a per-article
 * claim, rendered only for verified:true + lastReviewed. Every
 * other article carries no lastReviewed at all, so no batch date
 * can imply verification that did not happen. (lib/mdx.ts also
 * enforces the pairing at parse time; this pins the catalogue.)
 */
describe("article verification dates", () => {
  const articles = getAllArticles();

  it("pairs verified with lastReviewed, and only then", () => {
    for (const article of articles) {
      if (article.verified === true) {
        expect(article.lastReviewed, article.slug).toMatch(
          /^\d{4}-\d{2}-\d{2}$/,
        );
      } else {
        expect(article.lastReviewed, article.slug).toBeUndefined();
      }
    }
  });

  it("claims verification only where it actually happened", () => {
    const verifiedSlugs = articles
      .filter((article) => article.verified === true)
      .map((article) => article.slug)
      .sort();
    // S$500k cash: 65-figure re-audit + fixes, 2026-12-11.
    // RTS Link: figures checked against sources, 2026-12-11.
    // First million: figures checked against sources, 2026-12-12.
    // Preservation floor-and-gap: CPF LIFE figures checked against
    // CPF Board official pages, 2026-12-19.
    // Add a slug here only with equivalent per-article evidence.
    expect(verifiedSlugs).toEqual([
      "how-singaporeans-make-first-million",
      "how-to-optimise-500k-cash-singapore",
      "rts-link-what-it-means-for-your-money",
      "your-portfolio-pays-the-gap-cpf-life-floor",
    ]);
  });
});
