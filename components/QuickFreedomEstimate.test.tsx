/**
 * Quick Freedom Estimate — render test (§5).
 *
 * First load shows NO score: the estimate computes on demand only,
 * when the visitor clicks "Get My Initial Estimate". Rendered with
 * react-dom/server so no browser is needed; next/link is mocked to
 * a plain anchor so the test asserts the hrefs, not Next's router.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import QuickFreedomEstimate from "./QuickFreedomEstimate";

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

describe("QuickFreedomEstimate", () => {
  it("shows the inputs and the on-demand CTA, and no score on first load", () => {
    const html = renderToString(<QuickFreedomEstimate />).replace(
      /<!-- -->/g,
      "",
    );

    expect(html).toContain("Start With Your Numbers.");
    expect(html).toContain(
      "Get an initial view of your financial independence journey using your own financial inputs.",
    );
    expect(html).toContain("Quick Freedom Estimate");

    // Exact input labels (§5).
    expect(html).toContain("Monthly household spending (S$/month)");
    expect(html).toContain(
      "Monthly surplus available for saving and investing (S$/month)",
    );
    expect(html).toContain(
      "Estimated monthly take-home income remaining after current expenses, before investment contributions.",
    );
    expect(html).toContain("Current age in years");

    // The surplus label is NOT "Monthly savings".
    expect(html).not.toContain("Monthly savings");

    // On-demand CTA + full-assessment link.
    expect(html).toContain("Get My Initial Estimate");
    expect(html).toContain("Complete the Full Freedom Assessment");
    expect(html).toContain('href="/tools/freedom-calculator"');

    // No score on first load: no result badge, no score figure.
    expect(html).not.toContain("Provisional initial estimate");
    expect(html).not.toContain("/100");
    expect(html).toContain("Your estimate will appear here.");
  });
});
