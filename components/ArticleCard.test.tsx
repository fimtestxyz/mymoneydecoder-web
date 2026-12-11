// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ArticleCard from "./ArticleCard";
import { getArticleBySlug } from "@/lib/mdx";

afterEach(() => cleanup());

describe("ArticleCard wide variant (single-article pillar hubs)", () => {
  it("renders the lone Wealth Building article with its standard card copy", () => {
    const article = getArticleBySlug("how-much-wealth-retire-singapore")!;
    const { container } = render(<ArticleCard article={article} variant="wide" />);
    expect(
      screen.getByText("Retire comfortably: start with S$2,349/mo, not a headline"),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Benchmark the month, apply 25× carefully, then place CPF LIFE, home and healthcare around it.",
      ),
    ).toBeTruthy();
    expect(screen.getByText(/min read/)).toBeTruthy();
    const links = container.querySelectorAll(
      'a[href="/articles/how-much-wealth-retire-singapore"]',
    );
    expect(links).toHaveLength(2);
    // Horizontal featured layout, not the vertical grid card.
    expect(container.querySelector("article")?.className).toContain(
      "md:grid-cols-2",
    );
  });

  it("standard variant keeps the vertical grid-card layout", () => {
    const article = getArticleBySlug(
      "wealth-questions-high-earners-dont-ask-early-enough",
    )!;
    const { container } = render(<ArticleCard article={article} />);
    expect(
      screen.getByText("Who decides, who receives, which country's rules?"),
    ).toBeTruthy();
    expect(container.querySelector("article")?.className).not.toContain(
      "md:grid-cols-2",
    );
  });
});
