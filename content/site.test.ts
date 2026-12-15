import { describe, expect, it } from "vitest";
import {
  PILLARS,
  PILLAR_FAQS,
  PILLAR_START_HERE,
  SIDE_TOOL_GROUPS,
  TOOLS,
} from "@/content/site";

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

/**
 * Pillar "Start here" paths (Journey Phase 3A, 2026-12-15): every
 * pillar gets one numbered path of 3–4 steps in reading order,
 * ending in a live tool. Article steps must be unique across
 * pillars (an article belongs to one pillar, so it can only be on
 * that pillar's path); tool steps may only point at live TOOLS.
 */
describe("pillar start-here paths", () => {
  it("every pillar has a 3–4 step path ending in a live tool", () => {
    const liveHrefs = new Set(TOOLS.map((t) => t.href));
    for (const pillar of PILLARS) {
      const steps = PILLAR_START_HERE[pillar.slug];
      expect(steps.length).toBeGreaterThanOrEqual(3);
      expect(steps.length).toBeLessThanOrEqual(4);
      expect(steps[0].kind).toBe("article");
      expect(steps[steps.length - 1].kind).toBe("tool");
      for (const step of steps) {
        expect(step.why.split(/\s+/).length).toBeLessThanOrEqual(12);
        if (step.kind === "tool") {
          expect(liveHrefs.has(step.href)).toBe(true);
        }
      }
    }
  });

  it("article steps never repeat across pillars", () => {
    const slugs = PILLARS.flatMap((pillar) =>
      PILLAR_START_HERE[pillar.slug]
        .filter((step) => step.kind === "article")
        .map((step) => (step.kind === "article" ? step.slug : "")),
    );
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("pillar FAQ answers stay trimmed (Phase 3A copy cut)", () => {
    for (const pillar of PILLARS) {
      for (const faq of PILLAR_FAQS[pillar.slug]) {
        expect(faq.answer.split(/\s+/).length).toBeLessThanOrEqual(40);
      }
    }
  });
});
