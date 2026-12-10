import { describe, expect, it } from "vitest";
import {
  calculatePassiveIncome,
  coveragePercent,
  monthlyGapOrSurplus,
  monthlyInvestmentIncome,
  portfolioNeededForFullCoverage,
  sanitizePassiveIncomeInputs,
  totalMonthlyPassiveIncome,
  yearsCovered,
  type PassiveIncomeInputs,
} from "./passive-income-calculator";

/**
 * Audit sample inputs (audit §4, hand-verified): S$500,000
 * portfolio, 4% yield, S$5,000 a month needed, no other passive
 * income — monthly income S$1,666.67, coverage 33.33%, gap
 * −S$3,333.33, years covered 10.34, portfolio needed S$1,500,000.
 */
function inputs(
  overrides: Partial<PassiveIncomeInputs> = {},
): PassiveIncomeInputs {
  return {
    investablePortfolio: 500_000,
    annualYield: 0.04,
    otherMonthlyPassiveIncome: 0,
    monthlyIncomeNeed: 5_000,
    ...overrides,
  };
}

describe("monthly income and coverage", () => {
  it("computes the audit sample exactly", () => {
    // 500,000 x 4% / 12 = S$1,666.67 a month.
    expect(monthlyInvestmentIncome(inputs())).toBeCloseTo(1_666.67, 2);
    expect(totalMonthlyPassiveIncome(inputs())).toBeCloseTo(1_666.67, 2);
    // 1,666.67 / 5,000 = 33.33%.
    expect(coveragePercent(inputs())).toBeCloseTo(0.3333, 4);
    // 1,666.67 − 5,000 = −S$3,333.33 a month.
    expect(monthlyGapOrSurplus(inputs())).toBeCloseTo(-3_333.33, 2);
  });

  it("adds other monthly passive income to the total", () => {
    const withRent = inputs({ otherMonthlyPassiveIncome: 2_000 });
    expect(totalMonthlyPassiveIncome(withRent)).toBeCloseTo(3_666.67, 2);
    expect(coveragePercent(withRent)).toBeCloseTo(0.7333, 4);
    expect(monthlyGapOrSurplus(withRent)).toBeCloseTo(-1_333.33, 2);
  });

  it("returns null coverage when there is no need to cover", () => {
    expect(coveragePercent(inputs({ monthlyIncomeNeed: 0 }))).toBeNull();
  });
});

describe("yearsCovered", () => {
  it("uses the depletion formula for the audit sample", () => {
    // t = −ln(1 − P·r/A) ÷ ln(1+r), P = 500,000, r = 4%,
    // A = S$60,000 a year: −ln(1 − 1/3) ÷ ln(1.04) = 10.338...,
    // i.e. 10.34 years.
    expect(yearsCovered(inputs())).toBeCloseTo(10.34, 2);
  });

  it("is null when the yield alone covers the need (never drawn down)", () => {
    // 1,500,000 x 4% = S$60,000 a year = the S$5,000-a-month need.
    expect(
      yearsCovered(inputs({ investablePortfolio: 1_500_000 })),
    ).toBeNull();
  });

  it("is 0 with no portfolio and P/A when the yield is 0", () => {
    expect(yearsCovered(inputs({ investablePortfolio: 0 }))).toBe(0);
    // 500,000 / 60,000 = 8.33 years at a 0% yield.
    expect(yearsCovered(inputs({ annualYield: 0 }))).toBeCloseTo(8.33, 2);
  });

  it("is null when there is no need", () => {
    expect(yearsCovered(inputs({ monthlyIncomeNeed: 0 }))).toBeNull();
  });
});

describe("portfolioNeededForFullCoverage", () => {
  it("is S$1,500,000 for the audit sample", () => {
    // 5,000 x 12 / 4% = S$1,500,000.
    expect(portfolioNeededForFullCoverage(inputs())).toBe(1_500_000);
  });

  it("nets off other passive income first", () => {
    // (5,000 − 2,000) x 12 / 4% = S$900,000.
    expect(
      portfolioNeededForFullCoverage(
        inputs({ otherMonthlyPassiveIncome: 2_000 }),
      ),
    ).toBe(900_000);
  });

  it("is null when the yield is 0 or the need is already covered", () => {
    expect(portfolioNeededForFullCoverage(inputs({ annualYield: 0 }))).toBeNull();
    expect(
      portfolioNeededForFullCoverage(
        inputs({ otherMonthlyPassiveIncome: 5_000 }),
      ),
    ).toBeNull();
    expect(
      portfolioNeededForFullCoverage(
        inputs({ otherMonthlyPassiveIncome: 6_000 }),
      ),
    ).toBeNull();
  });
});

describe("sanitizePassiveIncomeInputs", () => {
  it("clamps negatives to zero and the yield to 25%", () => {
    expect(
      sanitizePassiveIncomeInputs(
        inputs({ investablePortfolio: -1, annualYield: 0.5 }),
      ),
    ).toEqual(inputs({ investablePortfolio: 0, annualYield: 0.25 }));
  });
});

describe("calculatePassiveIncome", () => {
  it("returns the full audit-sample result", () => {
    const result = calculatePassiveIncome(inputs());
    expect(result.monthlyInvestmentIncome).toBeCloseTo(1_666.67, 2);
    expect(result.totalMonthlyPassiveIncome).toBeCloseTo(1_666.67, 2);
    expect(result.coveragePercent).toBeCloseTo(0.3333, 4);
    expect(result.monthlyGapOrSurplus).toBeCloseTo(-3_333.33, 2);
    expect(result.fullyCovered).toBe(false);
    // Years covered is rounded to one decimal in the full result
    // (10.338... -> 10.3); the unrounded value is 10.34.
    expect(result.yearsCovered).toBe(10.3);
    expect(result.portfolioNeededForFullCoverage).toBe(1_500_000);
    expect(result.inputs).toEqual(inputs());
  });

  it("marks full coverage when income meets the need", () => {
    const result = calculatePassiveIncome(
      inputs({ investablePortfolio: 1_500_000 }),
    );
    expect(result.coveragePercent).toBeCloseTo(1, 6);
    expect(result.fullyCovered).toBe(true);
    expect(result.monthlyGapOrSurplus).toBeCloseTo(0, 6);
    expect(result.yearsCovered).toBeNull();
  });
});
