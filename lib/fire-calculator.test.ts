import { describe, expect, it } from "vitest";
import {
  freedomGap,
  freedomNumber,
  fundedPercent,
  portfolioAtAge,
  projectPortfolio,
  projectedFireAge,
  realReturn,
  type FireInputs,
} from "./fire-calculator";

/**
 * Audit sample inputs (audit §4, hand-verified): the shipped
 * defaults — age 40 to 50, S$500,000 assets, S$36,000 a year
 * invested, 6% return, 2.5% inflation, 4% withdrawal rate —
 * with Comfortable spending of S$120,000 a year. Mirrors
 * FIRE_DEFAULTS in config/fire-assumptions.ts and the Comfortable
 * lifestyle (S$120,000 a year) in the same file.
 */
function inputs(overrides: Partial<FireInputs> = {}): FireInputs {
  return {
    currentAge: 40,
    targetFireAge: 50,
    investableAssets: 500_000,
    annualSpending: 120_000,
    annualInvestment: 36_000,
    expectedReturn: 0.06,
    inflation: 0.025,
    withdrawalRate: 0.04,
    ...overrides,
  };
}

describe("realReturn", () => {
  it("converts a nominal return to a real return", () => {
    // (1 + 0.06) / (1 + 0.025) - 1 = 0.034146..., i.e. 3.4146%.
    expect(realReturn(0.06, 0.025)).toBeCloseTo(0.034146, 6);
    expect(realReturn(0.06, 0.025) * 100).toBeCloseTo(3.4146, 4);
    expect(realReturn(0.05, 0.05)).toBe(0);
    expect(realReturn(0, 0.025)).toBeCloseTo(-0.02439, 5);
  });
});

describe("freedomNumber", () => {
  it("is annual spending divided by the withdrawal rate", () => {
    // Comfortable S$120,000 / 4% = S$3,000,000.
    expect(freedomNumber(120_000, 0.04)).toBe(3_000_000);
    // Lean S$60,000 / 4% = S$1,500,000; Fat S$240,000 / 4% = S$6,000,000.
    expect(freedomNumber(60_000, 0.04)).toBe(1_500_000);
    expect(freedomNumber(240_000, 0.04)).toBe(6_000_000);
    // A lower rate asks for more capital: S$120,000 / 3% = S$4,000,000.
    expect(freedomNumber(120_000, 0.03)).toBe(4_000_000);
  });

  it("returns Infinity for a zero or negative withdrawal rate", () => {
    expect(freedomNumber(120_000, 0)).toBe(Number.POSITIVE_INFINITY);
    expect(freedomNumber(120_000, -0.04)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("projectPortfolio / portfolioAtAge", () => {
  it("starts at the current assets and compounds at the real return", () => {
    const points = projectPortfolio(inputs(), 50);
    // Eleven points, ages 40 to 50 inclusive; the first is today.
    expect(points).toHaveLength(11);
    expect(points[0]).toEqual({ age: 40, portfolio: 500_000 });
    // Year 1: 500,000 x 1.034146... + 36,000 = 553,073.17.
    expect(points[1].portfolio).toBeCloseTo(553_073.17, 2);
    expect(points[1].age).toBe(41);
    // Portfolio at 50: S$1,120,171 (audit hand-check).
    expect(points[10].portfolio).toBeCloseTo(1_120_171.44, 2);
    expect(portfolioAtAge(inputs(), 50)).toBeCloseTo(1_120_171.44, 2);
  });

  it("returns the current assets at or before the current age", () => {
    expect(portfolioAtAge(inputs(), 40)).toBe(500_000);
    expect(portfolioAtAge(inputs(), 39)).toBe(500_000);
  });

  it("clamps negative assets and investments to zero", () => {
    // Negative assets start at 0; ten years of S$36,000 a year at the
    // real return 3.4146% accumulates to S$420,667.76.
    expect(portfolioAtAge(inputs({ investableAssets: -100 }), 50)).toBeCloseTo(
      420_667.76,
      2,
    );
    // A negative annual investment adds nothing in year 1:
    // 500,000 x 1.034146... = S$517,073.17.
    expect(
      projectPortfolio(inputs({ annualInvestment: -5_000 }), 41)[1].portfolio,
    ).toBeCloseTo(517_073.17, 2);
  });
});

describe("freedomGap / fundedPercent", () => {
  it("measures the audit sample exactly", () => {
    // Freedom Number S$3,000,000 minus portfolio at 50 S$1,120,171.44
    // = S$1,879,828.56, i.e. S$1,879,829 rounded.
    expect(freedomGap(inputs())).toBeCloseTo(1_879_829, 0);
    // S$500,000 / S$3,000,000 = 16.67%.
    expect(fundedPercent(inputs())).toBeCloseTo(16.67, 2);
  });

  it("is negative when the number is already covered, capped at 100% funded", () => {
    const covered = inputs({ investableAssets: 3_500_000 });
    expect(freedomGap(covered)).toBeLessThan(0);
    expect(fundedPercent(covered)).toBe(100);
  });

  it("reports 0% funded when there is no Freedom Number", () => {
    expect(fundedPercent(inputs({ withdrawalRate: 0 }))).toBe(0);
  });
});

describe("projectedFireAge", () => {
  it("finds the audit sample's projected FIRE age of 69", () => {
    // Portfolio first reaches S$3,000,000 at 69 (S$3,061,084 then).
    expect(projectedFireAge(inputs())).toBe(69);
  });

  it("is the current age when the number is already covered", () => {
    expect(projectedFireAge(inputs({ investableAssets: 3_000_000 }))).toBe(40);
    expect(projectedFireAge(inputs({ investableAssets: 3_500_000 }))).toBe(40);
  });

  it("returns null when the number is never reached by the horizon", () => {
    // No new money and no return: the portfolio never grows.
    expect(
      projectedFireAge(
        inputs({ annualInvestment: 0, expectedReturn: 0, inflation: 0 }),
      ),
    ).toBeNull();
    expect(projectedFireAge(inputs({ withdrawalRate: 0 }))).toBeNull();
  });
});
