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
import { SITE_DESCRIPTION } from "../content/site";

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
  "How close are you to financial freedom?",
  "Start With Your Numbers.",
  "Your Wealth. Your Numbers. Your Freedom.",
  "Featured Wealth Intelligence",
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
    expect(metadata.description).toBe(SITE_DESCRIPTION);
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
