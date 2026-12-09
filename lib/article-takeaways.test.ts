import { describe, expect, it } from "vitest";
import { getAllArticles, validateTakeawayVisual } from "./mdx";

describe("visual key takeaways standard", () => {
  it("every published article carries exactly four visual tiles", () => {
    const articles = getAllArticles();
    expect(articles).toHaveLength(19);
    for (const article of articles) {
      expect(article.takeawayVisual.title.trim()).not.toBe("");
      expect(article.takeawayVisual.items).toHaveLength(4);
      expect(article.takeawayVisual.footer.trim()).not.toBe("");
      for (const item of article.takeawayVisual.items) {
        expect(item.value.trim()).not.toBe("");
        expect(item.label.trim()).not.toBe("");
      }
      // The lengthy bullet format is retired.
      expect(article).not.toHaveProperty("takeaways");
    }
  });

  it("rejects anything other than four tiles", () => {
    expect(() =>
      validateTakeawayVisual(
        {
          title: "Title",
          footer: "Footer",
          items: [{ value: "One", label: "Only tile" }],
        },
        "example.mdx",
      ),
    ).toThrow(/exactly four tiles/);
  });
});
