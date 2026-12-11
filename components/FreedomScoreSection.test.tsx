/**
 * Homepage Freedom Score section — render test.
 *
 * The section must show the ILLUSTRATIVE example (72/100, labelled
 * as such everywhere) and must contain NO live-score copy from the
 * removed hero mini-calculator: no provisional badge, no "Your
 * snapshot", no projected-age message. Rendered with
 * react-dom/server so no browser is needed; next/link is mocked to
 * a plain anchor so the test asserts the hrefs, not Next's router.
 *
 * USER DECISION 2026-12-06: the interactive Freedom Number Explorer
 * sits at the TOP of this section, before the illustrative score —
 * overriding brief v1.0 §4, which had it as its own section after
 * the Freedom Score. The explorer assertions from the deleted
 * FreedomNumberSection test now live here, plus an ordering check.
 *
 * 2.0 PHASE 2 (PART 1): the results preview shows FI progress as a
 * labelled visual bar (80% of the Freedom Number), from the shared
 * ResultsBar — asserted below, including its position between the
 * Freedom Gap and Passive Income Coverage.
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
  it("renders the explorer at the top, then the illustrative example, labelled, with no live-score copy", () => {
    // React inserts <!-- --> between adjacent text/expression nodes
    // in SSR output ("Age <!-- -->50"), so strip comments first.
    const html = renderToString(<FreedomScoreSection />).replace(
      /<!-- -->/g,
      "",
    );

    // The explorer is at the TOP of the section, before the score
    // headline and before the illustrative 72.
    expect(html).toContain("Know Your Freedom Number.");
    expect(html).toContain(
      "Explore how your desired lifestyle, retirement spending and assumptions influence the wealth you may need",
    );
    expect(html).toContain("What Freedom Number would your spending need?");
    expect(html).toContain(
      "The withdrawal assumption is illustrative and not a guaranteed sustainable rate.",
    );
    expect(html).toContain("monthly retirement expenses × 12 ÷ your withdrawal rate");
    expect(html).toContain("does not assess your assets, income or Freedom Score");
    expect(html).toContain("Explore My Financial Freedom");
    expect(
      html.indexOf("Know Your Freedom Number."),
    ).toBeLessThan(
      html.indexOf("Discover Where You Stand on Your Financial Freedom Journey."),
    );
    expect(
      html.indexOf("Know Your Freedom Number."),
    ).toBeLessThan(html.indexOf("Illustrative example"));

    // Spec content (brief v1.0 §4, section 2 headline).
    expect(html).toContain(
      "Discover Where You Stand on Your Financial Freedom Journey.",
    );
    expect(html).toContain(
      "Your financial position is more than just your net worth.",
    );
    expect(html).toContain("Take the Full Freedom Score");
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

    // FI progress (2.0 Phase 2 part 1): a labelled visual bar in the
    // results preview, between the Freedom Gap and Passive Income
    // Coverage — 80% of the Freedom Number, from the same example.
    expect(html).toContain("FI progress");
    expect(html).toContain("80%");
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="80"');
    expect(html).toContain(
      "Accessible investable assets as a share of your Freedom Number.",
    );
    expect(html.indexOf("Freedom Gap")).toBeLessThan(
      html.indexOf("FI progress"),
    );
    expect(html.indexOf("FI progress")).toBeLessThan(
      html.indexOf("Passive Income Coverage"),
    );

    // Labelled illustrative, everywhere it matters.
    expect(html).toContain("Illustrative example");
    expect(html).toContain("not your score");

    // Score-vs-status explanation, verbatim from the spec.
    expect(html).toContain(
      "The Freedom Score measures your progress across five financial dimensions. Your financial independence status separately assesses whether your existing assets and sustainable income can support your desired lifestyle.",
    );

    // CTAs point at the right places; two primary-styled buttons
    // in this section now: the explorer CTA and "Calculate My
    // Freedom Score".
    expect(html).toContain('href="/tools/freedom-calculator"');
    expect(html).toContain('href="/freedom-score-methodology"');
    expect(html.match(/bg-emerald-dark[^"]*px-7 py-3\.5/g)?.length).toBe(2);

    // NO live-score copy from the removed hero mini-calculator.
    expect(html).not.toContain("Provisional");
    expect(html).not.toContain("Your snapshot");
    expect(html).not.toContain("Unable to calculate");
    expect(html).not.toContain("Insufficient Information");
    expect(html).not.toContain("Reset to example");
  });
});
