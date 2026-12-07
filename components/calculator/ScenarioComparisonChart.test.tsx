// @vitest-environment jsdom

/**
 * ScenarioComparisonChart — render + tooltip interaction test (WP3).
 *
 * Three lines as percentages of each scenario's Freedom Number, with
 * a dashed 100% line. The same values are written out in the summary
 * lines below, so no information is tooltip-only. A column that
 * cannot be drawn is skipped; the chart as a whole says "Not
 * calculable yet" only when nothing can be drawn. Runs in jsdom via
 * @testing-library/react.
 */
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import ScenarioComparisonChart, {
  type ScenarioChartColumn,
} from "./ScenarioComparisonChart";

// This vitest setup has no auto-cleanup, so unmount each render
// explicitly — otherwise earlier tests' charts stay in the document
// and later queries find duplicates.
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

const COLUMNS: ScenarioChartColumn[] = [
  {
    label: "Base Case",
    series: [
      { age: 50, portfolio: 3_500_000 },
      { age: 51, portfolio: 3_900_000 },
      { age: 55, portfolio: 4_600_000 },
    ],
    freedomNumber: 3_750_000,
    freedomAge: 51,
  },
  {
    label: "Scenario A",
    series: [
      { age: 50, portfolio: 3_500_000 },
      { age: 51, portfolio: 3_850_000 },
      { age: 55, portfolio: 4_400_000 },
    ],
    freedomNumber: 3_750_000,
    freedomAge: 52,
  },
  {
    label: "Scenario B",
    series: [
      { age: 50, portfolio: 3_500_000 },
      { age: 51, portfolio: 3_950_000 },
      { age: 55, portfolio: 4_800_000 },
    ],
    freedomNumber: 3_750_000,
    freedomAge: 51,
  },
];

function renderChart(columns: ScenarioChartColumn[] = COLUMNS) {
  const { container } = render(
    <ScenarioComparisonChart
      columns={columns}
      currentAge={50}
      longevityAge={90}
    />,
  );
  return container;
}

describe("ScenarioComparisonChart", () => {
  it("draws three lines on a percentage scale with the 100% line and a text summary", () => {
    const html = renderToString(
      <ScenarioComparisonChart
        columns={COLUMNS}
        currentAge={50}
        longevityAge={90}
      />,
    );
    expect(html).toContain('role="img"');
    // Three scenario lines (stroke-width 2.5) plus the dashed 100% line.
    const paths = [...html.matchAll(/<path[^>]*>/g)];
    expect(paths).toHaveLength(3);
    expect(html).toContain("100% of Freedom Number");
    // Legend.
    expect(html).toContain("Base Case");
    expect(html).toContain("Scenario A");
    expect(html).toContain("Scenario B");
    // Text summary — the same values the tooltip shows, always visible.
    expect(html).toContain(
      "Base Case reaches your Freedom Number at 51.",
    );
    expect(html).toContain(
      "Scenario A reaches your Freedom Number at 52.",
    );
  });

  it("shows the tooltip values for the nearest age on pointer move", () => {
    const container = renderChart();
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    // Age 51 sits at x ≈ 56 + (1/5) × 572 ≈ 170 in viewBox units;
    // jsdom reports a zero bounding rect, so the chart falls back to
    // the viewBox width and clientX maps straight across.
    pointerAt(svg as SVGSVGElement, "pointermove", 170);
    const tooltip = container.querySelector('[role="tooltip"]');
    expect(tooltip).not.toBeNull();
    expect(tooltip?.textContent).toContain("Age 51");
    expect(tooltip?.textContent).toContain("Base Case 104%");
    expect(tooltip?.textContent).toContain("Scenario A 103%");
    expect(tooltip?.textContent).toContain("Scenario B 105%");
  });

  it("says not calculable yet instead of zero lines when nothing can be drawn", () => {
    const html = renderToString(
      <ScenarioComparisonChart
        columns={[
          { label: "Base Case", series: [], freedomNumber: null, freedomAge: null },
          { label: "Scenario A", series: [], freedomNumber: null, freedomAge: null },
          { label: "Scenario B", series: [], freedomNumber: null, freedomAge: null },
        ]}
        currentAge={50}
        longevityAge={90}
      />,
    );
    expect(html).toContain("Not calculable yet");
    expect(html).not.toContain("<path");
    expect(html).not.toContain("<svg");
  });

  it("draws the calculable lines and says so for the one that cannot be drawn", () => {
    const html = renderToString(
      <ScenarioComparisonChart
        columns={[
          COLUMNS[0],
          COLUMNS[1],
          { label: "Scenario B", series: [], freedomNumber: null, freedomAge: null },
        ]}
        currentAge={50}
        longevityAge={90}
      />,
    );
    const paths = [...html.matchAll(/<path[^>]*>/g)];
    expect(paths).toHaveLength(2);
    expect(html).toContain("Scenario B cannot be drawn yet.");
    expect(html).toContain("Base Case reaches your Freedom Number at 51.");
  });

  it("says a scenario does not reach it when its Freedom Age is null", () => {
    const html = renderToString(
      <ScenarioComparisonChart
        columns={[
          {
            ...COLUMNS[0],
            freedomAge: null,
          },
          COLUMNS[1],
          COLUMNS[2],
        ]}
        currentAge={50}
        longevityAge={90}
      />,
    );
    expect(html).toContain("Base Case does not reach it by 90.");
  });
});
