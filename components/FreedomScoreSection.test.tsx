/**
 * Homepage Freedom Score section — render test.
 *
 * The section must show the ILLUSTRATIVE example (72/100, labelled
 * as such everywhere) and must contain NO live-score copy from the
 * removed hero mini-calculator: no provisional badge, no "Your
 * snapshot", no projected-age message. Rendered with
 * react-dom/server so no browser is needed; next/link is mocked to
 * a plain anchor so the test asserts the hrefs, not Next's router.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import FreedomScoreSection from "./FreedomScoreSection";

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

describe("FreedomScoreSection", () => {
  it("renders the illustrative example, labelled, with no live-score copy", () => {
    // React inserts <!-- --> between adjacent text/expression nodes
    // in SSR output ("Age <!-- -->50"), so strip comments first.
    const html = renderToString(<FreedomScoreSection />).replace(
      /<!-- -->/g,
      "",
    );

    // Spec content.
    expect(html).toContain("How close are you to financial freedom?");
    expect(html).toContain("Calculate My Freedom Score");
    expect(html).toContain("Understand How It Works");
    expect(html).toContain("Explore the Methodology");
    expect(html).toContain("Financial Progress");
    expect(html).toContain("Passive Income");
    expect(html).toContain("Financial Resilience");
    expect(html).toContain("Wealth Accumulation");
    expect(html).toContain("Lifestyle Flexibility");
    expect(html).toContain("Assess");
    expect(html).toContain("Decode");
    expect(html).toContain("Design");

    // The illustrative figures, consistent with the example module.
    expect(html).toContain("72");
    expect(html).toContain("S$1,500,000");
    expect(html).toContain("S$300,000");
    expect(html).toContain("Approaching Financial Independence");
    expect(html).toContain("Age 50");

    // Labelled illustrative, everywhere it matters.
    expect(html).toContain("Illustrative example");
    expect(html).toContain("not your score");

    // Score-vs-status explanation, verbatim from the spec.
    expect(html).toContain(
      "The Freedom Score measures your progress across five financial dimensions. Your financial independence status separately assesses whether your existing assets and sustainable income can support your desired lifestyle.",
    );

    // Explorer: the scenario tool, with the withdrawal-rate caveat.
    expect(html).toContain("What Freedom Number would your spending need?");
    expect(html).toContain(
      "The withdrawal assumption is illustrative and not a guaranteed sustainable rate.",
    );

    // CTAs point at the right places; only one primary-styled button.
    expect(html).toContain('href="/tools/freedom-calculator"');
    expect(html).toContain('href="/freedom-score-methodology"');
    expect(html.match(/bg-emerald px-7 py-3\.5/g)?.length).toBe(1);

    // NO live-score copy from the removed hero mini-calculator.
    expect(html).not.toContain("Provisional");
    expect(html).not.toContain("Your snapshot");
    expect(html).not.toContain("Unable to calculate");
    expect(html).not.toContain("Insufficient Information");
    expect(html).not.toContain("Reset to example");
  });
});
