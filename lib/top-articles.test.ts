import { describe, expect, it } from "vitest";
import {
  formatPageViews,
  formatUpdatedDate,
  rankTopArticles,
  type TopArticleEntry,
} from "./top-articles";
import type { ArticleMeta } from "./mdx";

function meta(overrides: Partial<ArticleMeta> = {}): ArticleMeta {
  return {
    title: "Test article",
    description: "A test article.",
    slug: "test-article",
    pillar: "fire-and-freedom",
    tags: [],
    publishedAt: "2026-01-01",
    updatedAt: "2026-01-01",
    author: "Yumi",
    heroImage: "/images/test.jpg",
    ogImage: "/images/test.jpg",
    disclaimer: false,
    readingTimeMinutes: 5,
    heroImageExists: false,
    ...overrides,
  };
}

const newestFirst = [
  meta({ slug: "newest", title: "Newest", publishedAt: "2026-12-01" }),
  meta({ slug: "middle", title: "Middle", publishedAt: "2026-06-01" }),
  meta({ slug: "oldest", title: "Oldest", publishedAt: "2026-01-01" }),
  meta({ slug: "fourth", title: "Fourth", publishedAt: "2025-06-01" }),
];

describe("rankTopArticles", () => {
  it("takes the ranked entries in order, capped at three", () => {
    const ranked: TopArticleEntry[] = [
      { slug: "oldest", pageViews: 9000 },
      { slug: "middle", pageViews: 5000 },
      { slug: "newest", pageViews: 1000 },
      { slug: "fourth", pageViews: 500 },
    ];
    const result = rankTopArticles(ranked, newestFirst);
    expect(result.map((r) => r.article.slug)).toEqual([
      "oldest",
      "middle",
      "newest",
    ]);
    expect(result.map((r) => r.pageViews)).toEqual([9000, 5000, 1000]);
  });

  it("skips ranked slugs that match no published article", () => {
    const ranked: TopArticleEntry[] = [
      { slug: "removed-article", pageViews: 99999 },
      { slug: "middle", pageViews: 5000 },
    ];
    const result = rankTopArticles(ranked, newestFirst);
    // The removed article never renders as a broken card; the list is
    // backfilled from the newest articles instead.
    expect(result.map((r) => r.article.slug)).toEqual([
      "middle",
      "newest",
      "oldest",
    ]);
    expect(result[0].pageViews).toBe(5000);
    expect(result[1].pageViews).toBeNull();
    expect(result[2].pageViews).toBeNull();
  });

  it("backfills from the newest articles when fewer than three have views", () => {
    const ranked: TopArticleEntry[] = [{ slug: "oldest", pageViews: 300 }];
    const result = rankTopArticles(ranked, newestFirst);
    expect(result.map((r) => r.article.slug)).toEqual([
      "oldest",
      "newest",
      "middle",
    ]);
    // Backfilled articles show no count line, never a false "0 views".
    expect(result.map((r) => r.pageViews)).toEqual([300, null, null]);
  });

  it("falls back to the newest three with no counts when the ranking is empty", () => {
    const result = rankTopArticles([], newestFirst);
    expect(result.map((r) => r.article.slug)).toEqual([
      "newest",
      "middle",
      "oldest",
    ]);
    expect(result.every((r) => r.pageViews === null)).toBe(true);
  });

  it("dedupes a slug that appears twice in the ranking", () => {
    const ranked: TopArticleEntry[] = [
      { slug: "middle", pageViews: 5000 },
      { slug: "middle", pageViews: 5000 },
      { slug: "newest", pageViews: 1000 },
    ];
    const result = rankTopArticles(ranked, newestFirst);
    expect(result.map((r) => r.article.slug)).toEqual([
      "middle",
      "newest",
      "oldest",
    ]);
  });
});

describe("formatPageViews", () => {
  it("formats with en-SG thousands separators", () => {
    expect(formatPageViews(12408)).toBe("12,408 views");
    expect(formatPageViews(500)).toBe("500 views");
  });

  it("uses the singular for one view", () => {
    expect(formatPageViews(1)).toBe("1 view");
  });
});

describe("formatUpdatedDate", () => {
  it("renders a YYYY-MM-DD date as e.g. 6 Dec 2026", () => {
    expect(formatUpdatedDate("2026-12-06")).toBe("6 Dec 2026");
  });
});
