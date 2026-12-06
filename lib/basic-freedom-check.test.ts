import { describe, expect, it } from "vitest";
import {
  BASIC_FREEDOM_CHECK_DEFAULTS,
  BASIC_FREEDOM_CHECK_RETIREMENT_AGE,
  calculateBasicFreedomCheck,
  projectedFreedomAge,
  projectWealth,
  validateBasicFreedomCheckInput,
  type BasicFreedomCheckInput,
} from "./basic-freedom-check";

function input(
  overrides: Partial<BasicFreedomCheckInput> = {},
): BasicFreedomCheckInput {
  return {
    age: 40,
    monthlySavingsSurplus: 2_000,
    investableAssets: 200_000,
    monthlyRetirementExpenses: 5_000,
    withdrawalRate: BASIC_FREEDOM_CHECK_DEFAULTS.withdrawalRate,
    annualReturn: BASIC_FREEDOM_CHECK_DEFAULTS.annualReturn,
    inflation: BASIC_FREEDOM_CHECK_DEFAULTS.inflation,
    ...overrides,
  };
}

describe("calculateBasicFreedomCheck — Freedom Number (spec §3.3 A–B)", () => {
  it("computes annual expenses × 12 ÷ withdrawal rate", () => {
    const result = calculateBasicFreedomCheck(input());
    expect(result.annualRetirementExpenses).toBe(60_000);
    // 60,000 ÷ 3.5% = 1,714,285.71… → 1,714,286
    expect(result.freedomNumber).toBe(1_714_286);
  });

  it("computes the Freedom Number at other expense levels and rates", () => {
    expect(
      calculateBasicFreedomCheck(
        input({ monthlyRetirementExpenses: 8_000, withdrawalRate: 0.04 }),
      ).freedomNumber,
    ).toBe(2_400_000);
    expect(
      calculateBasicFreedomCheck(
        input({ monthlyRetirementExpenses: 2_000, withdrawalRate: 0.03 }),
      ).freedomNumber,
    ).toBe(800_000);
  });

  it("returns a null Freedom Number with a reason when expenses are S$0 — and still projects wealth", () => {
    const result = calculateBasicFreedomCheck(
      input({ monthlyRetirementExpenses: 0 }),
    );
    expect(result.freedomNumber).toBeNull();
    expect(result.fiProgressRatio).toBeNull();
    expect(result.cannotCalculateReason).toContain(
      "monthly lifestyle expenses",
    );
    // The projection does not depend on expenses, so it still runs.
    expect(result.projectedWealthNominal).toBeGreaterThan(0);
  });
});

describe("calculateBasicFreedomCheck — FI progress (spec §3.3 C)", () => {
  it("divides assets by the Freedom Number and preserves the uncapped ratio", () => {
    const result = calculateBasicFreedomCheck(
      input({ investableAssets: 500_000 }),
    );
    // 500,000 ÷ 1,714,286 ≈ 0.2917 — the UI caps the display at 100%,
    // the ratio itself stays uncapped here.
    expect(result.fiProgressRatio).toBeCloseTo(0.2917, 4);
  });

  it("preserves a ratio above 1 instead of capping it", () => {
    const result = calculateBasicFreedomCheck(
      input({ investableAssets: 2_000_000 }),
    );
    expect(result.fiProgressRatio).toBeCloseTo(1.1667, 4);
  });

  it("is null when the Freedom Number cannot be calculated", () => {
    expect(
      calculateBasicFreedomCheck(input({ monthlyRetirementExpenses: 0 }))
        .fiProgressRatio,
    ).toBeNull();
  });
});

describe("calculateBasicFreedomCheck — wealth gap (Final Requirements §3)", () => {
  it("is the Freedom Number minus current assets", () => {
    // 1,714,286 − 200,000 = 1,514,286.
    expect(calculateBasicFreedomCheck(input()).wealthGap).toBe(1_514_286);
  });

  it("is S$0 when assets already cover the Freedom Number", () => {
    expect(
      calculateBasicFreedomCheck(input({ investableAssets: 2_000_000 }))
        .wealthGap,
    ).toBe(0);
    expect(
      calculateBasicFreedomCheck(input({ investableAssets: 1_714_286 }))
        .wealthGap,
    ).toBe(0);
  });

  it("is null when the Freedom Number cannot be calculated", () => {
    expect(
      calculateBasicFreedomCheck(input({ monthlyRetirementExpenses: 0 }))
        .wealthGap,
    ).toBeNull();
  });
});

describe("projectedFreedomAge — illustrative age to FI (Final Requirements §3)", () => {
  it("solves month by month for when projected wealth first reaches the Freedom Number", () => {
    // Age 40, S$200,000 + S$2,000/month at 5%, target S$1,714,286.
    // Closed form, same model as projectWealth (monthly rate
    // r = 0.05/12): 200,000·g + 2,000·(g−1)/r = 1,714,286 with
    // g = (1+r)^n gives g ≈ 3.2269, n ≈ 281.7 months — so the first
    // month at or above the target is month 282, age 40 + 23.5 = 63.5.
    // Cross-check: projectWealth at 281 months is S$1,707,454 (below),
    // at 282 months S$1,716,569 (above).
    const result = projectedFreedomAge(input());
    expect(result).not.toBeNull();
    expect(result?.monthsToFreedom).toBe(282);
    expect(result?.ageAtFreedom).toBe(63.5);
  });

  it("reaches the target on assets alone when there is no surplus", () => {
    // S$100,000 at 5%, no surplus: 100,000·g = 1,714,286 gives
    // g ≈ 17.1429, n ≈ 683.4 months — first month at or above is
    // month 684, age 40 + 57 = 97. Cross-check: projectWealth at 683
    // months is S$1,711,441 (below), at 684 months S$1,718,572 (above).
    const result = projectedFreedomAge(
      input({ investableAssets: 100_000, monthlySavingsSurplus: 0 }),
    );
    expect(result).not.toBeNull();
    expect(result?.monthsToFreedom).toBe(684);
    expect(result?.ageAtFreedom).toBe(97);
  });

  it("is already reached when assets cover the Freedom Number", () => {
    const result = projectedFreedomAge(
      input({ investableAssets: 2_000_000 }),
    );
    expect(result).toEqual({ monthsToFreedom: 0, ageAtFreedom: 40 });
  });

  it("is null when the target is not reached by age 100", () => {
    // Age 99 leaves only 12 months to age 100 — far short of the
    // ~282 months the standard case needs.
    expect(projectedFreedomAge(input({ age: 99 }))).toBeNull();
  });

  it("is null when wealth cannot grow to the target", () => {
    // No assets, no surplus, no growth: wealth stays S$0 forever.
    expect(
      projectedFreedomAge(
        input({
          investableAssets: 0,
          monthlySavingsSurplus: 0,
          annualReturn: 0,
        }),
      ),
    ).toBeNull();
  });

  it("is null when the Freedom Number cannot be calculated", () => {
    expect(
      projectedFreedomAge(input({ monthlyRetirementExpenses: 0 })),
    ).toBeNull();
    expect(
      calculateBasicFreedomCheck(input({ monthlyRetirementExpenses: 0 }))
        .projectedFreedom,
    ).toBeNull();
  });

  it("throws on invalid input instead of returning a figure", () => {
    expect(() => projectedFreedomAge(input({ age: 12 }))).toThrow();
    expect(() =>
      projectedFreedomAge(input({ monthlySavingsSurplus: -500 })),
    ).toThrow();
  });
});

describe("projectWealth — monthly compounding (spec §3.3 D)", () => {
  it("projects to age 65 by default", () => {
    const result = calculateBasicFreedomCheck(input());
    expect(result.projectionYears).toBe(
      BASIC_FREEDOM_CHECK_RETIREMENT_AGE - 40,
    );
  });

  it("compounds assets and monthly surplus at the assumed return", () => {
    // Age 45, 20 years, S$1,000/month at 5%, no starting assets.
    expect(projectWealth(0, 1_000, 0.05, 20)).toBe(411_034);
    // Age 40, 25 years, S$200,000 plus S$2,000/month at 5%.
    expect(projectWealth(200_000, 2_000, 0.05, 25)).toBe(1_887_278);
  });

  it("handles a zero return: contributions simply add up", () => {
    // S$100,000 + S$1,000 × 240 months, no growth.
    expect(projectWealth(100_000, 1_000, 0, 20)).toBe(340_000);
  });

  it("handles a zero surplus: assets still compound", () => {
    expect(projectWealth(100_000, 0, 0.05, 20)).toBeGreaterThan(100_000);
  });

  it("returns current assets with no horizon (already 65 or older)", () => {
    expect(projectWealth(250_000, 1_500, 0.05, 0)).toBe(250_000);
    expect(
      calculateBasicFreedomCheck(input({ age: 70 })).projectionYears,
    ).toBe(0);
    expect(
      calculateBasicFreedomCheck(input({ age: 70 })).projectedWealthNominal,
    ).toBe(200_000);
  });

  it("deflates the nominal projection by inflation for today's dollars", () => {
    // S$411,034 nominal in 20 years at 2.5% inflation.
    const result = calculateBasicFreedomCheck(
      input({
        age: 45,
        monthlySavingsSurplus: 1_000,
        investableAssets: 0,
        monthlyRetirementExpenses: 5_000,
      }),
    );
    expect(result.projectedWealthNominal).toBe(411_034);
    expect(result.projectedWealthTodayDollars).toBe(250_842);
    expect(result.projectedWealthTodayDollars).toBeLessThan(
      result.projectedWealthNominal,
    );
  });

  it("rejects invalid projection inputs instead of returning a figure", () => {
    expect(() => projectWealth(-1, 1_000, 0.05, 20)).toThrow();
    expect(() => projectWealth(100_000, -1, 0.05, 20)).toThrow();
    expect(() => projectWealth(100_000, 1_000, -0.05, 20)).toThrow();
    expect(() => projectWealth(100_000, 1_000, 0.05, -1)).toThrow();
    expect(() => projectWealth(Number.NaN, 1_000, 0.05, 20)).toThrow();
  });
});

describe("validateBasicFreedomCheckInput", () => {
  it("accepts the defaults and a zero surplus", () => {
    expect(validateBasicFreedomCheckInput(input())).toEqual({});
    expect(
      validateBasicFreedomCheckInput(input({ monthlySavingsSurplus: 0 })),
    ).toEqual({});
  });

  it("rejects ages outside 18–99", () => {
    expect(
      validateBasicFreedomCheckInput(input({ age: 17 })).age,
    ).toBeDefined();
    expect(
      validateBasicFreedomCheckInput(input({ age: 100 })).age,
    ).toBeDefined();
    expect(validateBasicFreedomCheckInput(input({ age: 18 })).age).toBeUndefined();
    expect(validateBasicFreedomCheckInput(input({ age: 99 })).age).toBeUndefined();
  });

  it("rejects negative money and a zero withdrawal rate", () => {
    expect(
      validateBasicFreedomCheckInput(input({ monthlySavingsSurplus: -1 }))
        .monthlySavingsSurplus,
    ).toBeDefined();
    expect(
      validateBasicFreedomCheckInput(input({ investableAssets: -1 }))
        .investableAssets,
    ).toBeDefined();
    expect(
      validateBasicFreedomCheckInput(input({ monthlyRetirementExpenses: -1 }))
        .monthlyRetirementExpenses,
    ).toBeDefined();
    expect(
      validateBasicFreedomCheckInput(input({ withdrawalRate: 0 }))
        .withdrawalRate,
    ).toBeDefined();
  });

  it("rejects a negative return or inflation", () => {
    expect(
      validateBasicFreedomCheckInput(input({ annualReturn: -0.01 }))
        .annualReturn,
    ).toBeDefined();
    expect(
      validateBasicFreedomCheckInput(input({ inflation: -0.01 })).inflation,
    ).toBeDefined();
  });

  it("calculate throws on invalid input instead of returning a figure", () => {
    expect(() => calculateBasicFreedomCheck(input({ age: 12 }))).toThrow();
    expect(() =>
      calculateBasicFreedomCheck(input({ withdrawalRate: 0 })),
    ).toThrow();
    expect(() =>
      calculateBasicFreedomCheck(input({ monthlySavingsSurplus: -500 })),
    ).toThrow();
  });
});
