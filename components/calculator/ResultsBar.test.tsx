/**
 * ResultsBar — render test.
 *
 * The percentage is always written out as text, the bar is a real
 * progressbar, and a ratio above 1 shows its full percentage while
 * the bar caps at 100%. A figure that cannot be calculated says so
 * instead of showing 0%. Rendered with react-dom/server so no
 * browser is needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import ResultsBar from "./ResultsBar";

describe("ResultsBar", () => {
  it("shows 80% with a progressbar at 80 for a 0.8 ratio", () => {
    const html = renderToString(
      <ResultsBar
        label="FI progress"
        ratio={0.8}
        caption="Accessible investable assets as a share of your Freedom Number."
      />,
    );
    expect(html).toContain("FI progress");
    expect(html).toContain("80%");
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="80"');
    expect(html).toContain("width:80%");
    expect(html).toContain(
      "Accessible investable assets as a share of your Freedom Number.",
    );
  });

  it("caps the bar at 100% while showing the full percentage above 1", () => {
    const html = renderToString(<ResultsBar label="FI progress" ratio={1.25} />);
    expect(html).toContain("125%");
    expect(html).toContain('aria-valuenow="100"');
    expect(html).toContain("width:100%");
  });

  it("says not calculable yet instead of 0% when there is no ratio", () => {
    const html = renderToString(
      <ResultsBar label="FI progress" ratio={null} caption="of your Freedom Number." />,
    );
    expect(html).toContain("Not calculable yet");
    expect(html).not.toContain('role="progressbar"');
    expect(html).not.toContain("0%");
  });
});
