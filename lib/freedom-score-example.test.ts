/**
 * The illustrative example must stay internally consistent: every
 * figure in the homepage section is derived from the figures above
 * it (see lib/freedom-score-example.ts). If any of these fail, the
 * section is showing numbers that disagree with each other.
 */
import { describe, expect, it } from "vitest";
import {
  FREEDOM_SCORE_EXAMPLE,
  FREEDOM_SCORE_EXAMPLE_DIMENSIONS,
  FREEDOM_SCORE_EXAMPLE_NEXT_STEPS,
  exampleDimensionPoints,
} from "./freedom-score-example";
import { freedomNumber } from "./freedom-number";

describe("illustrative example consistency", () => {
  it("dimension points weight to the overall score of 72", () => {
    const points = FREEDOM_SCORE_EXAMPLE_DIMENSIONS.map(
      exampleDimensionPoints,
    );
    expect(points).toEqual([28, 15, 14, 8, 7]);
    expect(points.reduce((sum, p) => sum + p, 0)).toBe(
      FREEDOM_SCORE_EXAMPLE.score,
    );
    expect(FREEDOM_SCORE_EXAMPLE.score).toBe(72);
  });

  it("uses the spec's five dimensions and weights (35/25/20/10/10)", () => {
    expect(
      FREEDOM_SCORE_EXAMPLE_DIMENSIONS.map((d) => d.name),
    ).toEqual([
      "Financial Progress",
      "Passive Income",
      "Financial Resilience",
      "Wealth Accumulation",
      "Lifestyle Flexibility",
    ]);
    expect(
      FREEDOM_SCORE_EXAMPLE_DIMENSIONS.map((d) => d.weight),
    ).toEqual([0.35, 0.25, 0.2, 0.1, 0.1]);
    expect(
      FREEDOM_SCORE_EXAMPLE_DIMENSIONS.reduce((s, d) => s + d.weight, 0),
    ).toBeCloseTo(1, 10);
  });

  it("Freedom Number equals the explorer formula at the example inputs", () => {
    expect(
      freedomNumber(
        FREEDOM_SCORE_EXAMPLE.monthlyRetirementExpenses,
        FREEDOM_SCORE_EXAMPLE.withdrawalRate,
      ),
    ).toBe(FREEDOM_SCORE_EXAMPLE.freedomNumber);
    expect(FREEDOM_SCORE_EXAMPLE.freedomNumber).toBe(1_500_000);
  });

  it("Financial Progress 80 is assets ÷ Freedom Number", () => {
    const progress = FREEDOM_SCORE_EXAMPLE_DIMENSIONS[0];
    expect(progress.score).toBe(
      Math.round(
        (FREEDOM_SCORE_EXAMPLE.accessibleInvestableAssets /
          FREEDOM_SCORE_EXAMPLE.freedomNumber) *
          100,
      ),
    );
  });

  it("FI progress is accessible assets ÷ Freedom Number", () => {
    expect(FREEDOM_SCORE_EXAMPLE.fiProgress).toBe(
      FREEDOM_SCORE_EXAMPLE.accessibleInvestableAssets /
        FREEDOM_SCORE_EXAMPLE.freedomNumber,
    );
    expect(FREEDOM_SCORE_EXAMPLE.fiProgress).toBe(0.8);
    expect(FREEDOM_SCORE_EXAMPLE.fiProgress).toBe(
      FREEDOM_SCORE_EXAMPLE_DIMENSIONS[0].score / 100,
    );
  });

  it("Freedom Gap is Freedom Number − accessible assets", () => {
    expect(FREEDOM_SCORE_EXAMPLE.freedomGap).toBe(
      FREEDOM_SCORE_EXAMPLE.freedomNumber -
        FREEDOM_SCORE_EXAMPLE.accessibleInvestableAssets,
    );
    expect(FREEDOM_SCORE_EXAMPLE.freedomGap).toBe(300_000);
  });

  it("Passive Income 60 is the coverage of retirement spending", () => {
    const coverage = FREEDOM_SCORE_EXAMPLE.passiveIncomeCoverage;
    expect(
      Math.round(
        (FREEDOM_SCORE_EXAMPLE.sustainablePassiveIncomeAnnual /
          (FREEDOM_SCORE_EXAMPLE.monthlyRetirementExpenses * 12)) *
          100,
      ),
    ).toBe(Math.round(coverage * 100));
    expect(
      FREEDOM_SCORE_EXAMPLE_DIMENSIONS[1].score,
    ).toBe(Math.round(coverage * 100));
  });

  it("72 sits in the 60–79 Approaching Financial Independence band", () => {
    expect(FREEDOM_SCORE_EXAMPLE.score).toBeGreaterThanOrEqual(60);
    expect(FREEDOM_SCORE_EXAMPLE.score).toBeLessThan(80);
    expect(FREEDOM_SCORE_EXAMPLE.bandLabel).toBe(
      "Approaching Financial Independence",
    );
  });

  it("shows exactly three educational next steps, none imperative", () => {
    expect(FREEDOM_SCORE_EXAMPLE_NEXT_STEPS).toHaveLength(3);
    for (const step of FREEDOM_SCORE_EXAMPLE_NEXT_STEPS) {
      // No direct imperative to the visitor ("Increase…", "Pay off…",
      // "Save more…") — the steps describe what the example illustrates.
      expect(step).not.toMatch(/^(Increase|Pay off|Save|Invest|Cut|Reduce|Build)\b/);
    }
  });
});
