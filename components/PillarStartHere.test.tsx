/**
 * PillarStartHere — Journey Phase 3A (2026-12-15).
 *
 * Pillar hubs were directories with six competing exits. The path
 * is one numbered sequence in reading order ending in a live tool;
 * other topics collapse to pills; FAQ answers stay in the DOM
 * behind <details>. These tests pin the order and hrefs so the
 * hierarchy cannot drift back into a directory.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import PillarStartHere, {
  OtherPillars,
  PillarFaqs,
  pillarPathArticleSlugs,
} from "./PillarStartHere";
import { PILLARS } from "@/content/site";
import type { ArticleMeta } from "@/lib/mdx";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

const foundations = PILLARS[0];
const articles = [
  {
    slug: "wealth-foundations-five-numbers",
    title: "Wealth Foundations: Five Numbers",
    cardTitle: "Five numbers before you optimise anything",
    readingTimeMinutes: 6,
  },
  {
    slug: "emergency-fund-size-singapore",
    title: "How Big Should an Emergency Fund Be?",
    cardTitle: "Emergency fund: 3–6 months of what, exactly?",
    readingTimeMinutes: 7,
  },
] as unknown as ArticleMeta[];

describe("PillarStartHere", () => {
  it("renders the numbered path in reading order, tool last", () => {
    const html = renderToString(
      <PillarStartHere pillar={foundations} articles={articles} />,
    );
    expect(html).toContain("Start here");
    expect(html).toContain("Read in this order, then act.");
    const five = html.indexOf("Five numbers before you optimise anything");
    const emergency = html.indexOf("Emergency fund:");
    const netWorth = html.indexOf("Net Worth Decoder");
    const score = html.indexOf("Full Freedom Score");
    expect(five).toBeGreaterThan(-1);
    expect(emergency).toBeGreaterThan(five);
    expect(netWorth).toBeGreaterThan(emergency);
    expect(score).toBeGreaterThan(netWorth);
    expect(html).toContain(
      'href="/articles/wealth-foundations-five-numbers"',
    );
    expect(html).toContain('href="/articles/emergency-fund-size-singapore"');
    expect(html).toContain('href="/tools/net-worth"');
    expect(html).toContain('href="/tools/freedom-calculator"');
    expect(html).toContain("6 min read");
  });

  it("path slugs are exactly the articles the hub excludes from More", () => {
    expect([...pillarPathArticleSlugs("wealth-foundations")]).toEqual([
      "wealth-foundations-five-numbers",
      "emergency-fund-size-singapore",
    ]);
    expect([...pillarPathArticleSlugs("wealth-preservation")]).toEqual([
      "wealth-questions-high-earners-dont-ask-early-enough",
    ]);
  });

  it("other topics are compact pills to the five other pillars", () => {
    const html = renderToString(<OtherPillars pillar={foundations} />);
    expect(html).toContain("Other topics");
    expect(html).toContain('href="/wealth-building"');
    expect(html).toContain('href="/life-and-money"');
    expect(html).not.toContain('href="/wealth-foundations"');
    expect(html).not.toContain("Related pillars");
  });

  it("FAQ answers stay in the DOM behind details", () => {
    const html = renderToString(<PillarFaqs pillar={foundations} />);
    expect(html).toContain("Frequently asked questions");
    expect(html).toContain("<details");
    expect(html).toContain("What are wealth foundations?");
    expect(html).toContain("CPF LIFE payouts from 65");
  });
});
