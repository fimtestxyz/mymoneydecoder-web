/**
 * LiveFeedback — render test (WP4).
 *
 * The strip is prop-driven: the parent computes the ratios and passes
 * them in. Rendered with react-dom/server so no browser is needed.
 * The strip must never render a score or total — the final Freedom
 * Score appears only on the results page.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import LiveFeedback from "./LiveFeedback";

describe("LiveFeedback", () => {
  it("renders each indicator's sentence and figures", () => {
    // renderToString inserts <!-- --> between JSX expressions; strip
    // them so the assertions read the visible text as the user sees it.
    const html = renderToString(
      <LiveFeedback
        passiveIncomeCoverage={{
          ratio: 0.375,
          sustainableAnnual: 36000,
          currentAnnual: 96000,
        }}
        essentialShare={{
          share: 0.7,
          essentialAnnual: 67200,
          currentAnnual: 96000,
        }}
        assetsRatio={{
          ratio: 0.55,
          accessible: 550000,
          freedomNumber: 1000000,
          withdrawalRate: 0.04,
        }}
      />,
    ).replace(/<!-- -->/g, "");
    expect(html).toContain(
      "Your passive income currently covers",
    );
    expect(html).toContain("38%");
    expect(html).toContain("S$36,000 a year of sustainable passive income");
    expect(html).toContain("S$96,000 a year of current spending");
    expect(html).toContain(
      "Your essential expenses account for",
    );
    expect(html).toContain("70%");
    expect(html).toContain("discretionary 30%");
    expect(html).toContain(
      "Your current accessible investment assets represent",
    );
    expect(html).toContain("55%");
    expect(html).toContain("S$550,000 of accessible assets");
    expect(html).toContain("S$1,000,000 Freedom Number");
    expect(html).toContain("withdrawal rate 4%");
    expect(html).toContain("Preliminary");
    expect(html).toContain("not your final score");
  });

  it("renders hints when an indicator is not computable, and no box for it", () => {
    const html = renderToString(
      <LiveFeedback hints={["Add your passive income on the previous step."]} />,
    );
    expect(html).toContain(
      "Add your passive income on the previous step.",
    );
    expect(html).not.toContain("Your passive income currently covers");
    expect(html).not.toContain(
      "Your current accessible investment assets represent",
    );
  });

  it("renders nothing when there are no indicators and no hints", () => {
    expect(renderToString(<LiveFeedback />)).toBe("");
  });

  it("never renders a score or total", () => {
    const html = renderToString(
      <LiveFeedback
        passiveIncomeCoverage={{
          ratio: 1.25,
          sustainableAnnual: 120000,
          currentAnnual: 96000,
        }}
      />,
    );
    expect(html).not.toContain("/100");
    expect(html).not.toContain("out of 100");
    expect(html).not.toContain("Your Freedom Score is");
    expect(html).not.toContain("Total score");
  });
});
