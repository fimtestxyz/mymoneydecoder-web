/**
 * PassiveIncomeChart — render test.
 *
 * Both bars are drawn on a shared monthly S$ scale starting at 0,
 * with the exact values written out as text next to each bar. A
 * figure that cannot be calculated says so instead of showing zero
 * bars. Rendered with react-dom/server so no browser is needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import PassiveIncomeChart from "./PassiveIncomeChart";

function barWidths(html: string): number[] {
  return [...html.matchAll(/<rect[^>]*width="([\d.]+)"/g)].map((m) =>
    parseFloat(m[1]),
  );
}

describe("PassiveIncomeChart", () => {
  it("draws both bars on a shared 0-based scale with exact values as text", () => {
    const html = renderToString(
      <PassiveIncomeChart
        monthlyPassiveIncome={3250}
        monthlyExpenses={5000}
        coverage={0.65}
        essentialCoverage={0.9}
      />,
    );
    expect(html).toContain('role="img"');
    expect(html).toContain("monthly sustainable passive income");
    // Bars proportional to values: 3250 / 5000.
    const widths = barWidths(html);
    expect(widths).toHaveLength(2);
    expect(widths[0] / widths[1]).toBeCloseTo(3250 / 5000, 2);
    // Exact values as text, never tooltip-only. (React splits the
    // expression and the "/mo" suffix with a comment node in the raw
    // HTML, so assert the two parts separately.)
    expect(html).toContain("S$3k");
    expect(html).toContain("S$5k");
    expect(html).toContain("/mo");
    // Coverage headline + essential coverage caption.
    expect(html).toContain("covers");
    expect(html).toContain("65%");
    expect(html).toContain("of your monthly retirement spending");
    expect(html).toContain("90%");
    expect(html).toContain("of your essential spending");
  });

  it("says not calculable yet instead of zero bars when a figure is missing", () => {
    const html = renderToString(
      <PassiveIncomeChart
        monthlyPassiveIncome={null}
        monthlyExpenses={5000}
        coverage={null}
        essentialCoverage={null}
      />,
    );
    expect(html).toContain("Not calculable yet");
    expect(html).not.toContain("<rect");
    expect(html).not.toContain("0%");
  });
});
