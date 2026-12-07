/**
 * Scenario comparison — pure-function tests (WP3, spec 3.9).
 *
 * Every override is a copy: the base inputs are never mutated, and
 * the Base column is byte-identical after changing A/B. Bounds are
 * handled honestly — an impossible scenario renders "Not calculable
 * yet" (null here) instead of a silently clamped figure.
 */
import { describe, expect, it } from "vitest";
import {
  calculateFreedomScoreV2,
  type FreedomScoreV2Inputs,
} from "./freedom-score-v2";
import {
  applyScenarioAdjustment,
  capitalFundingGap,
  compareFiProfiles,
  DEFAULT_SCENARIO_A,
  DEFAULT_SCENARIO_B,
  fiChangeSummary,
  freedomAgeRangeText,
  freedomAgeText,
  recomputeFromInputs,
  recomputeScenarioResult,
  scenarioLabel,
  type ScenarioAdjustment,
} from "./freedom-score-scenarios";

/** Minimal valid inputs — mirrors the engine test's baseInputs. */
function baseInputs(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return {
    currentAge: 40,
    targetFreedomAge: 55,
    longevityAge: 90,
    annualIncomeAfterTax: null,
    annualRetirementExpenses: null,
    annualEssentialExpenses: null,
    annualCurrentExpenses: null,
    cash: null,
    savings: null,
    fixedDeposits: null,
    otherLiquidDeposits: null,
    sgStocks: null,
    overseasStocks: null,
    etfs: null,
    reits: null,
    bonds: null,
    unitTrusts: null,
    otherMarketableSecurities: null,
    cpf: {
      oa: null,
      sa: null,
      ra: null,
      ma: null,
      lifeMonthlyPayout: null,
      lifeCommencementAge: null,
    },
    properties: [],
    otherAssets: null,
    otherLiabilities: null,
    monthlyDebtPayments: null,
    bankInterest: null,
    bondInterest: null,
    sustainableDividends: null,
    sustainableReitDistributions: null,
    otherRecurringPassiveIncome: null,
    grossDistributions: null,
    returnOfCapital: null,
    withdrawalRate: 0.04,
    realReturnBeforeFreedom: 0.03,
    scenarioIncomes: {},
    selectedScenario: "complete-retirement",
    ...overrides,
  };
}

/** Engine Scenario C (affluent investor) — the same figures the
 *  calculator's ?demo=scenario-c loads. */
function scenarioCInputs(): FreedomScoreV2Inputs {
  return baseInputs({
    currentAge: 50,
    annualIncomeAfterTax: 300_000,
    annualCurrentExpenses: 200_000,
    annualRetirementExpenses: 150_000,
    annualEssentialExpenses: 120_000,
    cash: 200_000,
    savings: 300_000,
    fixedDeposits: 500_000,
    sgStocks: 800_000,
    overseasStocks: 700_000,
    etfs: 600_000,
    reits: 200_000,
    bonds: 200_000,
    cpf: {
      oa: 200_000,
      sa: 120_000,
      ra: 0,
      ma: 80_000,
      lifeMonthlyPayout: null,
      lifeCommencementAge: null,
    },
    properties: [
      {
        type: "investment",
        marketValue: 1_200_000,
        mortgageOutstanding: 300_000,
        monthlyGrossRent: 5_000,
        monthlyOperatingExpenses: 1_500,
      },
    ],
    otherAssets: 50_000,
    otherLiabilities: 0,
    monthlyDebtPayments: 2_000,
    bankInterest: 20_000,
    sustainableDividends: 60_000,
    sustainableReitDistributions: 25_000,
    grossDistributions: 40_000,
    returnOfCapital: 15_000,
    scenarioIncomes: { "complete-retirement": 0 },
  });
}

describe("applyScenarioAdjustment", () => {
  it("retires earlier and later by changing only the target age", () => {
    const base = baseInputs();
    const earlier = applyScenarioAdjustment(base, {
      kind: "target-age",
      direction: "down",
      amount: 5,
    });
    expect(earlier.inputs.targetFreedomAge).toBe(50);
    expect(earlier.applicable).toBe(true);
    expect(earlier.clamped).toBe(false);
    const later = applyScenarioAdjustment(base, {
      kind: "target-age",
      direction: "up",
      amount: 5,
    });
    expect(later.inputs.targetFreedomAge).toBe(60);
    // The base object is never mutated.
    expect(base.targetFreedomAge).toBe(55);
  });

  it("never mutates the base inputs, for any kind", () => {
    const base = scenarioCInputs();
    const before = JSON.stringify(base);
    const kinds: ScenarioAdjustment[] = [
      { kind: "target-age", direction: "down", amount: 5 },
      { kind: "contribution", direction: "up", amount: 500 },
      { kind: "passive-income", direction: "up", amount: 12_000 },
      { kind: "retirement-spending", direction: "down", amount: 12_000 },
      { kind: "real-return", direction: "up", amount: 1 },
    ];
    for (const adj of kinds) applyScenarioAdjustment(base, adj);
    expect(JSON.stringify(base)).toBe(before);
  });

  it("starts a contribution from null and floors it at zero, flagged", () => {
    const base = baseInputs({ monthlyInvestmentContribution: null });
    const started = applyScenarioAdjustment(base, {
      kind: "contribution",
      direction: "up",
      amount: 500,
    });
    expect(started.inputs.monthlyInvestmentContribution).toBe(500);
    expect(started.clamped).toBe(false);

    const floored = applyScenarioAdjustment(
      baseInputs({ monthlyInvestmentContribution: 100 }),
      { kind: "contribution", direction: "down", amount: 500 },
    );
    expect(floored.inputs.monthlyInvestmentContribution).toBe(0);
    expect(floored.clamped).toBe(true);
  });

  it("adds a contribution on top of the derived surplus, never replacing it", () => {
    // Scenario C never entered a monthly contribution, so the engine
    // assumes the whole surplus (S$247,000 a year). "S$500 more a
    // month" must add to that — setting the contribution to S$500
    // outright would make the projection two years WORSE.
    const base = scenarioCInputs();
    const baseResult = calculateFreedomScoreV2(base);
    expect(baseResult.annualNetInvestment).toBe(247_000);
    const applied = applyScenarioAdjustment(
      base,
      { kind: "contribution", direction: "up", amount: 500 },
      baseResult,
    );
    expect(applied.inputs.monthlyInvestmentContribution).toBeCloseTo(
      247_000 / 12 + 500,
      6,
    );
    const result = recomputeScenarioResult(
      base,
      { kind: "contribution", direction: "up", amount: 500 },
      baseResult,
    );
    // Investing more never pushes the Freedom Age later.
    expect(result?.projectedFreedomAge.age).toBeLessThanOrEqual(
      baseResult.projectedFreedomAge.age ?? 100,
    );
  });

  it("starts passive income from null and floors it at zero, flagged", () => {
    const base = baseInputs({ otherRecurringPassiveIncome: null });
    const started = applyScenarioAdjustment(base, {
      kind: "passive-income",
      direction: "up",
      amount: 12_000,
    });
    expect(started.inputs.otherRecurringPassiveIncome).toBe(12_000);

    const floored = applyScenarioAdjustment(
      baseInputs({ otherRecurringPassiveIncome: 5_000 }),
      { kind: "passive-income", direction: "down", amount: 12_000 },
    );
    expect(floored.inputs.otherRecurringPassiveIncome).toBe(0);
    expect(floored.clamped).toBe(true);
  });

  it("changes retirement spending only, never current spending", () => {
    const base = scenarioCInputs();
    const applied = applyScenarioAdjustment(base, {
      kind: "retirement-spending",
      direction: "down",
      amount: 12_000,
    });
    expect(applied.inputs.annualRetirementExpenses).toBe(138_000);
    expect(applied.inputs.annualCurrentExpenses).toBe(200_000);
    expect(applied.applicable).toBe(true);
  });

  it("is not applicable when the base figure it changes was never provided", () => {
    const noSpending = applyScenarioAdjustment(
      baseInputs({ annualRetirementExpenses: null }),
      { kind: "retirement-spending", direction: "down", amount: 12_000 },
    );
    expect(noSpending.applicable).toBe(false);
    const noReturn = applyScenarioAdjustment(
      baseInputs({ realReturnBeforeFreedom: null }),
      { kind: "real-return", direction: "up", amount: 1 },
    );
    expect(noReturn.applicable).toBe(false);
  });

  it("adjusts the real return in percentage points and clamps to the band, flagged", () => {
    const base = baseInputs({ realReturnBeforeFreedom: 0.03 });
    const up = applyScenarioAdjustment(base, {
      kind: "real-return",
      direction: "up",
      amount: 1,
    });
    expect(up.inputs.realReturnBeforeFreedom).toBeCloseTo(0.04, 10);
    expect(up.clamped).toBe(false);

    const capped = applyScenarioAdjustment(base, {
      kind: "real-return",
      direction: "up",
      amount: 30,
    });
    expect(capped.inputs.realReturnBeforeFreedom).toBeCloseTo(0.15, 10);
    expect(capped.clamped).toBe(true);
  });
});

describe("recomputeScenarioResult", () => {
  it("returns a real result for the defaults and leaves the base result identical", () => {
    const base = scenarioCInputs();
    const baseResult = calculateFreedomScoreV2(base);
    const a = recomputeScenarioResult(base, DEFAULT_SCENARIO_A, baseResult);
    const b = recomputeScenarioResult(base, DEFAULT_SCENARIO_B, baseResult);
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    // The Base column is byte-identical after changing A/B: the base
    // inputs object is untouched, so a fresh base recompute matches.
    const baseAgain = calculateFreedomScoreV2(base);
    expect(baseAgain).toEqual(baseResult);
    // Retiring 4 years earlier moves Coast FI: the coast age (53) is
    // past the new target (51), so it flips from achieved.
    expect(baseResult.fiProfile.coast.status).toBe("achieved");
    expect(a?.fiProfile.coast.status).toBe("not-yet-achieved");
    // Investing S$500 more a month never pushes the Freedom Age later.
    expect(b?.projectedFreedomAge.age).toBeLessThanOrEqual(
      baseResult.projectedFreedomAge.age ?? 100,
    );
  });

  it("returns null for an impossible target age instead of clamping it", () => {
    const base = baseInputs({ currentAge: 50, targetFreedomAge: 55 });
    expect(
      recomputeScenarioResult(base, {
        kind: "target-age",
        direction: "down",
        amount: 10,
      }),
    ).toBeNull();
    expect(
      recomputeScenarioResult(base, {
        kind: "target-age",
        direction: "up",
        amount: 60,
      }),
    ).toBeNull();
  });

  it("returns null when spending would fall to zero or below", () => {
    const base = baseInputs({
      annualRetirementExpenses: 10_000,
      annualCurrentExpenses: 10_000,
    });
    expect(
      recomputeScenarioResult(base, {
        kind: "retirement-spending",
        direction: "down",
        amount: 12_000,
      }),
    ).toBeNull();
  });

  it("returns null when the adjustment cannot be applied", () => {
    const base = baseInputs({
      annualRetirementExpenses: null,
      realReturnBeforeFreedom: null,
    });
    expect(
      recomputeScenarioResult(base, {
        kind: "retirement-spending",
        direction: "down",
        amount: 12_000,
      }),
    ).toBeNull();
    expect(
      recomputeScenarioResult(base, {
        kind: "real-return",
        direction: "up",
        amount: 1,
      }),
    ).toBeNull();
  });

  it("recomputeFromInputs returns null on invalid inputs and never throws", () => {
    const invalid = baseInputs({ currentAge: 10 });
    expect(recomputeFromInputs(invalid)).toBeNull();
  });
});

describe("comparison helpers", () => {
  it("capitalFundingGap is the Freedom Number minus accessible assets", () => {
    const result = calculateFreedomScoreV2(scenarioCInputs());
    const gap = capitalFundingGap(result);
    expect(gap).not.toBeNull();
    expect(gap).toBeCloseTo(
      (result.freedomNumber.value ?? 0) -
        (result.accessibleInvestableAssets ?? 0),
      6,
    );
    // Scenario C: Freedom Number S$3,750,000 (S$150,000 ÷ 4%) minus
    // S$3,500,000 accessible assets = S$250,000 to go.
    expect(gap).toBe(250_000);
  });

  it("freedomAgeRangeText gives the ±1pp range, or null when it cannot be computed", () => {
    // A long horizon, so ±1pp of real return moves the projected
    // year: the range is a real spread, not one year twice.
    const longHorizon = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 28,
        targetFreedomAge: 60,
        annualIncomeAfterTax: 120_000,
        annualCurrentExpenses: 60_000,
        annualRetirementExpenses: 72_000,
        annualEssentialExpenses: 48_000,
        cash: 30_000,
        savings: 20_000,
        etfs: 80_000,
        bankInterest: 1_000,
        sustainableDividends: 2_000,
        scenarioIncomes: { "complete-retirement": 0 },
      }),
    );
    const range = freedomAgeRangeText(longHorizon);
    expect(range).toMatch(/^\d+–\d+$/);
    const [low, high] = (range as string).split("–").map(Number);
    expect(low).toBeLessThan(high);

    // Scenario C's ±1pp scenarios all land on the same year, so
    // there is no range to show — just the age.
    expect(freedomAgeRangeText(calculateFreedomScoreV2(scenarioCInputs()))).toBeNull();
    const noReturn = calculateFreedomScoreV2(
      baseInputs({ realReturnBeforeFreedom: null }),
    );
    expect(freedomAgeRangeText(noReturn)).toBeNull();
  });

  it("freedomAgeText uses the same wording as the Sensitivity table", () => {
    const result = calculateFreedomScoreV2(scenarioCInputs());
    const text = freedomAgeText(result.projectedFreedomAge);
    expect(text).toMatch(/^Age \d+$/);
    expect(
      freedomAgeText({
        age: null,
        status: "not-projected",
        reason: "x",
        assumptions: result.projectedFreedomAge.assumptions,
      }),
    ).toBe("Not yet projected");
  });

  it("compareFiProfiles detects changes and fiChangeSummary words them", () => {
    const base = calculateFreedomScoreV2(scenarioCInputs());
    const scenario = calculateFreedomScoreV2(
      applyScenarioAdjustment(scenarioCInputs(), {
        kind: "retirement-spending",
        direction: "up",
        amount: 100_000,
      }).inputs,
    );
    const changes = compareFiProfiles(base.fiProfile, scenario.fiProfile);
    expect(changes).toHaveLength(6);
    expect(changes.every((c) => typeof c.changed === "boolean")).toBe(true);
    const moved = changes.filter((c) => c.changed);
    expect(moved.length).toBeGreaterThan(0);
    const summary = fiChangeSummary(changes, "Scenario A");
    expect(summary).toContain("Scenario A moves");
    expect(summary).toContain(moved[0].label);

    const unchanged = compareFiProfiles(base.fiProfile, base.fiProfile);
    expect(fiChangeSummary(unchanged, "Scenario A")).toBe(
      "No classification changes.",
    );
  });

  it("scenarioLabel states the assumption in plain words", () => {
    const base = scenarioCInputs();
    expect(
      scenarioLabel(
        { kind: "target-age", direction: "down", amount: 4 },
        base,
      ),
    ).toBe("Retire 4 years earlier — at age 51");
    expect(
      scenarioLabel(
        { kind: "contribution", direction: "up", amount: 500 },
        base,
        calculateFreedomScoreV2(base),
      ),
    ).toBe("S$500 more invested each month");
    expect(
      scenarioLabel(
        { kind: "contribution", direction: "up", amount: 500 },
        baseInputs({ monthlyInvestmentContribution: null }),
      ),
    ).toBe("Invest S$500 a month");
    expect(
      scenarioLabel(
        { kind: "real-return", direction: "up", amount: 1 },
        base,
      ),
    ).toBe("Real return 1pp higher");
    expect(
      scenarioLabel(DEFAULT_SCENARIO_A, base),
    ).toBe("Retire 4 years earlier — at age 51");
    expect(
      scenarioLabel(DEFAULT_SCENARIO_B, base, calculateFreedomScoreV2(base)),
    ).toBe("S$500 more invested each month");
  });
});
