import { describe, expect, it } from "vitest";
import { SIDE_TOOL_GROUPS, TOOLS } from "@/content/site";

/**
 * Simplified tools roadmap (2026-12-13): one main path (the three
 * steps in FreedomJourneyStrip), then side calculators grouped by
 * job. These tests pin the simplification so the list cannot drift
 * back into repeating Steps 2–3 or hiding article calculators.
 */
describe("tools roadmap", () => {
  const sideTools = SIDE_TOOL_GROUPS.flatMap((g) => g.tools);

  it("side calculators never repeat the main-path steps", () => {
    const hrefs = sideTools.map((t) => t.href);
    expect(hrefs).not.toContain("/tools/freedom-calculator");
    expect(hrefs).not.toContain("/tools/freedom-blueprint");
    expect(hrefs).not.toContain("/#basic-freedom-check");
  });

  it("every side calculator has one job, one time, one link", () => {
    expect(new Set(sideTools.map((t) => t.href)).size).toBe(sideTools.length);
    for (const tool of sideTools) {
      expect(tool.job.endsWith("?")).toBe(true);
      expect(tool.time).toMatch(/^About \d/);
      expect(tool.tool.length).toBeGreaterThan(0);
    }
  });

  it("article calculators link to their anchor inside the article", () => {
    for (const tool of sideTools.filter((t) => t.inArticle)) {
      expect(tool.href).toMatch(/^\/articles\/[a-z0-9-]+#[a-z0-9-]+$/);
    }
    expect(sideTools.filter((t) => t.inArticle)).toHaveLength(4);
  });

  it("standalone tool pages stay listed for results links", () => {
    expect(TOOLS.map((t) => t.href)).toEqual([
      "/tools/freedom-calculator",
      "/tools/freedom-blueprint",
      "/tools/net-worth",
      "/tools/fire",
      "/tools/passive-income",
    ]);
  });
});
