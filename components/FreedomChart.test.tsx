// @vitest-environment jsdom

/**
 * FreedomChart — render + tooltip interaction test.
 *
 * The chart is pure SVG: the portfolio line, the dashed Freedom
 * Number line, the current-age and projected-Freedom-Age markers, and
 * the text summary line are all rendered as text, so no information
 * is tooltip-only. The tooltip is pointer-driven local state —
 * moving (or tapping) over the chart highlights the nearest series
 * point. Runs in jsdom via @testing-library/react.
 */
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import FreedomChart from "./FreedomChart";

// This vitest setup has no auto-cleanup (no `globals: true`), so
// unmount each render explicitly — otherwise earlier tests' charts
// stay in the document and later queries find duplicates.
afterEach(cleanup);

// jsdom has no PointerEvent, so fireEvent.pointerMove drops clientX
// and the handler cannot find the nearest point. Dispatch a
// MouseEvent typed as a pointer event instead — React reads clientX
// off the native event, and the type name is what routes it to the
// onPointerMove handler. Wrapped in act() because pointermove is a
// continuous event in React and its state update is not flushed
// synchronously otherwise.
function pointerAt(svg: SVGSVGElement, type: string, clientX: number) {
  act(() => {
    svg.dispatchEvent(
      new window.MouseEvent(type, { bubbles: true, clientX }),
    );
  });
}

const SERIES = [
  { age: 52, portfolio: 850_000 },
  { age: 55, portfolio: 1_000_000 },
  { age: 58, portfolio: 1_200_000 },
  { age: 61, portfolio: 1_600_000 },
  { age: 65, portfolio: 2_100_000 },
];

function renderChart(props: Partial<Parameters<typeof FreedomChart>[0]> = {}) {
  const { container } = render(
    <FreedomChart
      series={SERIES}
      freedomNumber={1_500_000}
      currentAge={52}
      targetFreedomAge={60}
      freedomAge={58}
      {...props}
    />,
  );
  return container;
}

describe("FreedomChart", () => {
  it("renders the line, the dashed Freedom Number line and the age markers", () => {
    const container = renderChart();
    const svg = container.querySelector('svg[role="img"]');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("aria-label")).toContain(
      "projected portfolio by age",
    );
    // Dashed Freedom Number line + its label.
    expect(
      container.querySelector('line[stroke-dasharray="6 4"]'),
    ).not.toBeNull();
    expect(screen.getByText("Freedom Number S$1.5m")).toBeTruthy();
    // Age markers in the legend.
    expect(screen.getByText("Projected Freedom Age: 58")).toBeTruthy();
    expect(screen.getByText("Target freedom age: 60")).toBeTruthy();
    expect(screen.getByText("You are here (age 52)")).toBeTruthy();
  });

  it("writes the key values out as a text summary line", () => {
    renderChart();
    expect(screen.getByText(/Starting S\$850k at age 52/)).toBeTruthy();
    expect(
      screen.getByText(/projected to reach your Freedom Number at age 58/),
    ).toBeTruthy();
    expect(screen.getByText(/S\$2.1m at age 65/)).toBeTruthy();
  });

  it("says plainly when the Freedom Number is not projected to be reached", () => {
    renderChart({ freedomAge: null });
    expect(screen.queryByText(/Projected Freedom Age:/)).toBeNull();
    expect(
      screen.getByText(/not projected to reach your Freedom Number by age 65/),
    ).toBeTruthy();
  });

  it("shows a tooltip for the nearest point on pointer move, and clears it on leave", () => {
    const container = renderChart();
    const svg = container.querySelector("svg") as SVGSVGElement;
    expect(screen.queryByRole("tooltip")).toBeNull();

    // Age 58 sits at SVG x = 320 of 640 (first age 52, last 65, PL 56,
    // PR 12) — in jsdom the bounding rect is 0, so clientX maps
    // directly onto the viewBox width.
    pointerAt(svg, "pointermove", 320);
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("Age 58");
    expect(tooltip.textContent).toContain("S$1.2m");
    expect(tooltip.textContent).toContain("S$300k below your Freedom Number");

    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("pins the point on pointer down (tap)", () => {
    const container = renderChart();
    const svg = container.querySelector("svg") as SVGSVGElement;
    // Age 65 sits at the right edge: x = 628 of 640.
    pointerAt(svg, "pointerdown", 628);
    expect(screen.getByRole("tooltip").textContent).toContain("Age 65");
  });

  it("renders the not-calculable state instead of an empty chart", () => {
    renderChart({ series: [] });
    expect(screen.getByText("Not calculable yet")).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
  });
});
