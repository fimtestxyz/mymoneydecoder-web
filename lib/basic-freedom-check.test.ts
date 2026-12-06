import { describe, expect, it } from "vitest";
import {
  BASIC_FREEDOM_CHECK_DEFAULTS,
  BASIC_FREEDOM_CHECK_RETIREMENT_AGE,
  calculateBasicFreedomCheck,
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
      "monthly retirement expenses",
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
