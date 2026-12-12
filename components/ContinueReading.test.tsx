// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ArticleCard from "./ArticleCard";
import ContinueReading from "./ContinueReading";
import { getAllArticles, getArticleBySlug } from "@/lib/mdx";
import EditorialTransparency from "./EditorialTransparency";
import ArticlePayoffPanel from "./ArticlePayoffPanel";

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
      screen.getByText("S$500,000 cash: rates as at 10 Dec 2026, compared fairly"),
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
      screen.getByText("Emergency fund: 3–6 months of what, exactly?"),
    ).toBeTruthy();
  });
  it("every article carries the retention standard frontmatter", () => {
    const articles = getAllArticles();
    expect(articles).toHaveLength(18);
    for (const a of articles) {
      expect(a.cardTitle.length, a.slug).toBeGreaterThan(10);
      expect(a.cardDescription.length, a.slug).toBeGreaterThan(20);
      expect(a.heroImage, a.slug).toBe(a.ogImage);
      expect(a.heroImage.endsWith(".png"), a.slug).toBe(true);
      expect(a.heroImageExists, a.slug).toBe(true);
      expect(a.payoff.headline.length, a.slug).toBeGreaterThan(20);
      expect(a.payoff.ctas.length, a.slug).toBeGreaterThanOrEqual(1);
      expect(a.continueReading.slug, a.slug).not.toBe(a.slug);
      expect(getArticleBySlug(a.continueReading.slug), a.slug).not.toBeNull();
      expect(a.content.match(/<ContinueReading/g), a.slug).toHaveLength(1);
      expect(a.readingTimeMinutes, a.slug).toBeLessThanOrEqual(
        a.slug === "how-to-optimise-500k-cash-singapore" ? 8 : 4,
      );
    }
  });

  it("payoff panel and collapsed editorial transparency render", () => {
    const article = getArticleBySlug("srs-singapore-2026")!;
    const { container } = render(
      <>
        <ArticlePayoffPanel article={article} />
        <EditorialTransparency />
      </>,
    );
    expect(screen.getByText(/tax-and-liquidity decision/)).toBeTruthy();
    const details = container.querySelector("details");
    expect(details).not.toBeNull();
    expect(details!.hasAttribute("open")).toBe(false);
    expect(details!.textContent).toContain("Editorial Transparency");
    expect(details!.textContent).toContain("AI-assisted");
  });
});
