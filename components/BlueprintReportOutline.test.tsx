/**
 * BlueprintReportOutline — render test.
 *
 * The outline names the five future report contents, labels the report
 * as coming later (not available yet), and carries no price, buy button
 * or payment language. Rendered with react-dom/server so no browser is
 * needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import BlueprintReportOutline from "./BlueprintReportOutline";

describe("BlueprintReportOutline", () => {
  it("lists the five future report contents and labels the report as not yet available", () => {
    const html = renderToString(<BlueprintReportOutline />);
    expect(html).toContain("Inside the future Freedom plan report");
    expect(html).toContain("Coming later");
    expect(html).toContain("not available yet");
    expect(html).toContain("Scenarios");
    expect(html).toContain("Projections");
    expect(html).toContain("Sensitivity analysis");
    expect(html).toContain("Checklist");
    expect(html).toContain("Methodology");
    expect(html).toContain("individual plans first");
    expect(html).toContain("no payment");
    // Email waitlist capture disabled 2026-12-22: no notify promise.
    expect(html).not.toContain("Notify me");
    expect(html).not.toContain("blueprint-report-notify");
    expect(html).not.toContain("Buy");
    expect(html).not.toContain("Checkout");
  });
});
