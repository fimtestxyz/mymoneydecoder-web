/**
 * Conversion hierarchy (2026-12-13): the free first step is the
 * primary action, Step 3 secondary; email capture is contextual
 * and never carries figures. Pins the article end-CTA ordering and
 * the score-context newsletter copy/payload surface.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { BlueprintPathwayCta } from "./article-standard/ArticleStandard";
import Newsletter from "./Newsletter";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
    onClick,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
  }) => (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  ),
}));

describe("conversion hierarchy", () => {
  it("article end-CTA makes Step 2 primary and Step 3 secondary", () => {
    const html = renderToString(
      <BlueprintPathwayCta slug="x" articleTitle="X" />,
    );
    expect(html).toContain("Score yourself — about 2 minutes");
    expect(html).toContain("Already scored?");
    expect(html).toContain("See your full plan (Step 3)");
    expect(html).not.toContain("Explore the Freedom Footprint");
    // Primary (score) appears before the Step 3 secondary link.
    expect(html.indexOf("Score yourself")).toBeLessThan(
      html.indexOf("See your full plan (Step 3)"),
    );
  });

  it("custom-tool articles keep their tool as the primary action", () => {
    const html = renderToString(
      <BlueprintPathwayCta
        slug="x"
        articleTitle="X"
        toolLabel="Net Worth Decoder"
        toolHref="/tools/net-worth"
      />,
    );
    expect(html).toContain("Start free: Net Worth Decoder");
    expect(html).toContain("Want the dated plan?");
  });

  it("score newsletter ties to the result without sending figures", () => {
    const html = renderToString(
      <Newsletter source="freedom-score" variant="score" />,
    );
    expect(html).toContain("Keep moving your score.");
    expect(html).toContain("never sent with this form; only your email");
    expect(html).toContain("Get the weekly email");
    // Consent stays explicit and honest.
    expect(html).toContain("confirmation email first");
    expect(html).toContain("Unsubscribe anytime");
  });
});
