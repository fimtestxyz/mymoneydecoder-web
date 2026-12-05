/**
 * Homepage Freedom Score section — render test (V2 introduction).
 *
 * The section is an INTRODUCTION after the six-pillar framework, not
 * a results preview: it shows the ILLUSTRATIVE example (72/100,
 * labelled as such), the five dimensions, the three outputs and what
 * to know before you start — and contains NO Freedom Number
 * explorer and NO results preview. Rendered with react-dom/server
 * so no browser is needed; next/link is mocked to a plain anchor so
 * the test asserts the hrefs, not Next's router.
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

describe("FreedomScoreSection (V2 introduction)", () => {
  it("renders the introduction, labelled illustrative, with no explorer or results preview", () => {
    // React inserts <!-- --> between adjacent text/expression nodes
    // in SSR output ("Age <!-- -->50"), so strip comments first.
    const html = renderToString(<FreedomScoreSection />).replace(
      /<!-- -->/g,
      "",
    );

    // Spec content.
    expect(html).toContain("How close are you to financial freedom?");
    expect(html).toContain(
      "Your wealth journey starts with understanding where you stand today.",
    );
    expect(html).toContain("Start the Freedom Assessment");
    expect(html).toContain("Explore the Methodology");

    // The five dimensions, methodology names and weights.
    expect(html).toContain("Financial Progress");
    expect(html).toContain("Passive Income");
    expect(html).toContain("Resilience");
    expect(html).toContain("Accumulation");
    expect(html).toContain("Flexibility");

    // The three outputs, distinguished.
    expect(html).toContain("Three outputs, three different answers");
    expect(html).toContain("Freedom Score");
    expect(html).toContain("Freedom Number");
    expect(html).toContain("Projected Freedom Age");

    // What to know before you start (A–E).
    expect(html).toContain("What the score measures");
    expect(html).toContain("What financial information is required");
    expect(html).toContain("What makes a score provisional or definitive");
    expect(html).toContain("The assumptions used");
    expect(html).toContain("What the score does not mean");

    // The illustrative figures, consistent with the example module.
    expect(html).toContain("72");
    expect(html).toContain("Approaching Financial Independence");

    // Labelled illustrative, everywhere it matters.
    expect(html).toContain("Illustrative example");
    expect(html).toContain("not your score");

    // Score-vs-status explanation, verbatim from the spec.
    expect(html).toContain(
      "The Freedom Score measures your progress across five financial dimensions. Your financial independence status separately assesses whether your existing assets and sustainable income can support your desired lifestyle.",
    );

    // Anchor for the nav CTA.
    expect(html).toContain('id="freedom-score"');

    // CTAs point at the right places; only one primary-styled button.
    expect(html).toContain('href="/tools/freedom-calculator"');
    expect(html).toContain('href="/freedom-score-methodology"');
    expect(html.match(/bg-emerald px-7 py-3\.5/g)?.length).toBe(1);

    // NO explorer and NO results preview (both removed in V2).
    expect(html).not.toContain("What Freedom Number would your spending need?");
    expect(html).not.toContain("Results preview");
    expect(html).not.toContain("What the full calculator shows you");
    expect(html).not.toContain("S$1,500,000");
    expect(html).not.toContain("S$300,000");
    expect(html).not.toContain("Age 50");

    // NO live-score copy from the removed hero mini-calculator.
    expect(html).not.toContain("Your snapshot");
    expect(html).not.toContain("Unable to calculate");
    expect(html).not.toContain("Insufficient Information");
    expect(html).not.toContain("Reset to example");
  });
});
