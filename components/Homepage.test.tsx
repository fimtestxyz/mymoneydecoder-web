/**
 * Homepage — order, SEO and removal test (V2 redesign).
 *
 * Asserts the V2 section order, exactly one H1, the V2 title/meta,
 * and that the removed pieces (Journey, ShareFreedom, Audience,
 * Freedom Number explorer) are gone from the rendered homepage and
 * from the repo. Rendered with react-dom/server; next/link and
 * next/image are mocked to plain elements so the test asserts
 * content and hrefs, not Next's router.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import HomePage, { metadata } from "../app/(marketing)/page";
import { HOME_META_DESCRIPTION } from "../content/site";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    onClick,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    onClick?: () => void;
    className?: string;
  }) => (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    className,
  }: {
    src: string;
    alt: string;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} />
  ),
}));

const V2_ORDER = [
  "Understand your wealth. Design your freedom.",
  "What MyMoneyDecoder Helps You Achieve",
  "Six Pillars. One Framework for Wealth and Freedom.",
  "How Close Are You to Financial Freedom?",
  "Start With Your Numbers.",
  "Your Wealth. Your Numbers. Your Freedom.",
  "Featured Wealth Intelligence.",
  "Built on Banking Experience. Driven by a Belief in Financial Freedom.",
  "Make Smarter Money Decisions. Build a Freer Future.",
];

describe("homepage (V2)", () => {
  it("renders the nine V2 sections in order", () => {
    const html = renderToString(<HomePage />).replace(/<!-- -->/g, "");
    let lastIndex = -1;
    for (const heading of V2_ORDER) {
      const index = html.indexOf(heading);
      expect(index, `missing heading: ${heading}`).toBeGreaterThan(-1);
      expect(index, `out of order: ${heading}`).toBeGreaterThan(lastIndex);
      lastIndex = index;
    }
  });

  it("has exactly one H1", () => {
    const html = renderToString(<HomePage />);
    expect(html.match(/<h1/g)?.length).toBe(1);
    expect(html).toContain("Understand your wealth. Design your freedom.");
  });

  it("has the V2 title and meta description", () => {
    expect(metadata.title).toBe(
      "MyMoneyDecoder Singapore | Wealth Intelligence & Financial Freedom",
    );
    expect(metadata.description).toBe(HOME_META_DESCRIPTION);
    expect(HOME_META_DESCRIPTION).toBe(
      "Understand your wealth, calculate your financial independence progress and discover smarter ways to build, optimise and protect your wealth in Singapore.",
    );
  });

  it("uses the V2 spec's verbatim copy for value props, pillars, tool groups, founder and newsletter", () => {
    const html = renderToString(<HomePage />).replace(/<!-- -->/g, "");

    // §2 value proposition one-liners, verbatim.
    expect(html).toContain("Know your wealth, cash flow and financial position.");
    expect(html).toContain("Make your money work smarter and more efficiently.");
    expect(html).toContain("Align your wealth with the life you want.");

    // §3 pillar descriptions, verbatim.
    expect(html).toContain("Build a strong financial foundation.");
    expect(html).toContain("Grow and compound your wealth.");
    expect(html).toContain("Know your number. Design your financial independence.");
    expect(html).toContain("Make your wealth work smarter.");
    expect(html).toContain("Protect what you&#x27;ve built.");
    expect(html).toContain("Align your money with the life you want.");

    // §6 tool groups in order, with the right tools under each.
    const groups = [
      "UNDERSTAND YOUR FINANCIAL POSITION",
      "PLAN YOUR FINANCIAL INDEPENDENCE",
      "OPTIMISE YOUR WEALTH",
      "TURN INSIGHTS INTO A PLAN",
    ];
    let lastIndex = -1;
    for (const group of groups) {
      const index = html.indexOf(group);
      expect(index, `missing tool group: ${group}`).toBeGreaterThan(-1);
      expect(index, `out of order: ${group}`).toBeGreaterThan(lastIndex);
      lastIndex = index;
    }
    const understand = html.indexOf("UNDERSTAND YOUR FINANCIAL POSITION");
    const plan = html.indexOf("PLAN YOUR FINANCIAL INDEPENDENCE");
    const optimise = html.indexOf("OPTIMISE YOUR WEALTH");
    const turn = html.indexOf("TURN INSIGHTS INTO A PLAN");
    expect(html.indexOf("Net Worth Decoder")).toBeGreaterThan(understand);
    expect(html.indexOf("Net Worth Decoder")).toBeLessThan(plan);
    expect(html.indexOf("Freedom Calculator")).toBeGreaterThan(plan);
    expect(html.indexOf("Freedom Calculator")).toBeLessThan(optimise);
    expect(html.indexOf("FIRE &amp; Freedom Planner")).toBeGreaterThan(plan);
    expect(html.indexOf("FIRE &amp; Freedom Planner")).toBeLessThan(optimise);
    expect(html.indexOf("Passive Income Calculator")).toBeGreaterThan(optimise);
    expect(html.indexOf("Passive Income Calculator")).toBeLessThan(turn);
    expect(html.indexOf("Freedom Blueprint")).toBeGreaterThan(turn);
    expect(html).toContain("Coming Soon");

    // §8 founder description, verbatim.
    expect(html).toContain(
      "MyMoneyDecoder was founded by Yumi, a former banking professional with over 17 years of experience across leading financial institutions, specialising in digital acquisition and wealth sales analytics.",
    );
    expect(html).toContain(
      "she aims to make wealth knowledge more accessible, practical and understandable — helping individuals make more informed decisions and build a life around financial freedom.",
    );

    // §9 newsletter description, verbatim.
    expect(html).toContain(
      "Get practical Singapore-focused wealth insights, financial independence strategies and tools to help you make more informed money decisions.",
    );
  });

  it("does not render the removed sections or the explorer", () => {
    const html = renderToString(<HomePage />).replace(/<!-- -->/g, "");
    expect(html).not.toContain("The Freedom Journey");
    expect(html).not.toContain("Share the Freedom");
    expect(html).not.toContain("Who MyMoneyDecoder is for");
    expect(html).not.toContain("What Freedom Number would your spending need?");
    expect(html).not.toContain("Results preview");
  });

  it("the deleted components are gone from the repo", () => {
    expect(
      existsSync(
        path.join(process.cwd(), "components", "FreedomNumberExplorer.tsx"),
      ),
    ).toBe(false);
    expect(
      existsSync(path.join(process.cwd(), "components", "Audience.tsx")),
    ).toBe(false);
  });
});
