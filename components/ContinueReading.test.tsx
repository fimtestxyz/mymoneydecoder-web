// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ArticleCard from "./ArticleCard";
import ContinueReading from "./ContinueReading";
import { getArticleBySlug } from "@/lib/mdx";

afterEach(() => cleanup());

describe("retention modules", () => {
  it("S$500k card uses benefit-led card copy and its own thumbnail", () => {
    const article = getArticleBySlug("how-to-optimise-500k-cash-singapore");
    expect(article).not.toBeNull();
    expect(article!.heroImage).toBe(
      "/images/articles/optimise-500k-cash-singapore.png",
    );
    expect(article!.ogImage).toBe(article!.heroImage);
    expect(article!.heroImageExists).toBe(true);
    expect(article!.readingTimeMinutes).toBeLessThanOrEqual(8);
    render(<ArticleCard article={article!} />);
    expect(
      screen.getByText("S$500,000 cash: latest rates, compared fairly"),
    ).toBeTruthy();
    expect(screen.getByText(/Idle at 0\.05% earns about S\$250\/yr/)).toBeTruthy();
    expect(screen.getByText(/min read/)).toBeTruthy();
  });

  it("mid-article continue-reading renders the next article card", () => {
    render(
      <ContinueReading
        slug="emergency-fund-size-singapore"
        fromSlug="how-to-optimise-500k-cash-singapore"
        fromTitle="How to Optimise S$500,000 Cash in Singapore"
      />,
    );
    expect(
      screen.getByText("How much of this cash must stay reachable?"),
    ).toBeTruthy();
    expect(
      screen.getByText("How Big Should an Emergency Fund Be in Singapore?"),
    ).toBeTruthy();
  });
});
