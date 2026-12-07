/**
 * CapitalProgressChart — render test.
 *
 * Both bars are drawn on a shared absolute S$ scale starting at 0,
 * with the exact values written out as text next to each bar and the
 * absolute gap written out below. A figure that cannot be calculated
 * says so instead of showing zero bars. Rendered with
 * react-dom/server so no browser is needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import CapitalProgressChart from "./CapitalProgressChart";

function barWidths(html: string): number[] {
  return [...html.matchAll(/<rect[^>]*width="([\d.]+)"/g)].map((m) =>
    parseFloat(m[1]),
  );
}

describe("CapitalProgressChart", () => {
  it("draws both bars on a shared 0-based scale with the gap written out", () => {
    const html = renderToString(
      <CapitalProgressChart
        accessibleAssets={850_000}
        freedomNumber={1_500_000}
        freedomRatio={850_000 / 1_500_000}
      />,
    );
    expect(html).toContain('role="img"');
    expect(html).toContain("accessible investable assets");
    // Bars proportional to values: 850k / 1.5m.
    const widths = barWidths(html);
    expect(widths).toHaveLength(2);
    expect(widths[0] / widths[1]).toBeCloseTo(850_000 / 1_500_000, 2);
    // Exact values as text, never tooltip-only.
    expect(html).toContain("S$850k");
    expect(html).toContain("S$1.5m");
    // Absolute gap, not just a ratio.
    expect(html).toContain("S$650,000 to go.");
  });

  it("says covered when accessible assets exceed the Freedom Number", () => {
    const html = renderToString(
      <CapitalProgressChart
        accessibleAssets={1_600_000}
        freedomNumber={1_500_000}
        freedomRatio={1_600_000 / 1_500_000}
      />,
    );
    expect(html).toContain(
      "Covered — your accessible assets exceed your Freedom Number.",
    );
  });

  it("says not calculable yet instead of zero bars when a figure is missing", () => {
    const html = renderToString(
      <CapitalProgressChart
        accessibleAssets={null}
        freedomNumber={1_500_000}
        freedomRatio={null}
      />,
    );
    expect(html).toContain("Not calculable yet");
    expect(html).not.toContain("<rect");
    expect(html).not.toContain("0%");
  });
});
