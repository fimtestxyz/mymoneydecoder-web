/**
 * Group A results insights — equivalence and lever-quantification tests.
 *
 * The core promises under test:
 *  1. A what-if at zero delta is exactly the base engine result
 *     (maths unchanged) for all three calculators.
 *  2. Lever quantification matches a direct engine re-run with the
 *     same modified inputs (no parallel maths).
 *  3. Ranked actions are capped at three and every link is a real
 *     article slug in content/articles or a real tool route.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  calculateBasicFreedomCheck,
  type BasicFreedomCheckInput,
} from "./basic-freedom-check";
import {
  calculateFreedomScoreV2,
  type FreedomScoreV2Inputs,
} from "./freedom-score-v2";
import { calculateBlueprint } from "./blueprint-engine/engine";
import { baseInputs as blueprintBaseInputs } from "./blueprint-engine/test-fixtures";
import {
  applyBasicWhatIfA,
  applyFullWhatIfA,
  basicLeversA,
  basicRankedActionsA,
  basicWhatIfResultA,
  blueprintLeversA,
  blueprintRankedActionsA,
  blueprintWhatIfResultA,
  clampBlueprintAgeShiftA,
  formatMonthsEarlierA,
  fullLeversA,
  fullRankedActionsA,
  fullWhatIfResultA,
  topLeverHeadlineA,
  BASIC_WHAT_IF_ZERO_A,
  BLUEPRINT_WHAT_IF_ZERO_A,
  FULL_WHAT_IF_ZERO_A,
  type RankedActionA,
} from "./result-insights-a";

const basicInput: BasicFreedomCheckInput = {
  age: 40,
  monthlySavingsSurplus: 2000,
  investableAssets: 300_000,
  monthlyRetirementExpenses: 5000,
  withdrawalRate: 0.04,
  annualReturn: 0.05,
  inflation: 0.025,
};

function fullInputs(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return {
    currentAge: 45,
    targetFreedomAge: 60,
    longevityAge: 90,
    annualIncomeAfterTax: 180_000,
    monthlyInvestmentContribution: 3000,
    annualRetirementExpenses: 72_000,
    annualEssentialExpenses: 48_000,
    annualCurrentExpenses: 96_000,
    cash: 50_000,
    savings: 50_000,
    fixedDeposits: 0,
    otherLiquidDeposits: 0,
    sgStocks: 200_000,
    overseasStocks: 0,
    etfs: 200_000,
    reits: 0,
    bonds: 100_000,
    unitTrusts: 0,
    otherMarketableSecurities: 0,
    cpf: {
      oa: 100_000,
      sa: 80_000,
      ra: 0,
      ma: 40_000,
      lifeMonthlyPayout: null,
      lifeCommencementAge: null,
    },
    properties: [],
    otherAssets: 0,
    otherLiabilities: 0,
    monthlyDebtPayments: 0,
    bankInterest: 1000,
    bondInterest: 3000,
    sustainableDividends: 6000,
    sustainableReitDistributions: 0,
    otherRecurringPassiveIncome: 0,
    grossDistributions: null,
    returnOfCapital: null,
    withdrawalRate: 0.04,
    realReturnBeforeFreedom: 0.03,
    scenarioIncomes: { "complete-retirement": 0 },
    selectedScenario: "complete-retirement",
    ...overrides,
  };
}

function expectLinksReal(actions: RankedActionA[]) {
  expect(actions.length).toBeGreaterThan(0);
  expect(actions.length).toBeLessThanOrEqual(3);
  for (const action of actions) {
    if (action.href.startsWith("/articles/")) {
      const slug = action.href.replace("/articles/", "");
      expect(
        existsSync(join(process.cwd(), "content/articles", `${slug}.mdx`)),
        action.href,
      ).toBe(true);
    } else {
      expect(action.href.startsWith("/tools/"), action.href).toBe(true);
      const tool = action.href.replace("/tools/", "");
      expect(
        existsSync(join(process.cwd(), "app/tools", tool, "page.tsx")),
        action.href,
      ).toBe(true);
    }
  }
}

describe("formatMonthsEarlierA", () => {
  it("speaks in months under a year and years above it", () => {
    expect(formatMonthsEarlierA(7)).toBe("about 7 months earlier");
    expect(formatMonthsEarlierA(30)).toBe("about 2.5 years earlier");
    expect(formatMonthsEarlierA(0)).toBe("no change to the projected date");
    expect(formatMonthsEarlierA(null)).toBe("no projected date either way");
  });
});

describe("Basic Freedom Check insights", () => {
  const base = calculateBasicFreedomCheck(basicInput);

  it("what-if at zero delta equals the base result exactly", () => {
    expect(basicWhatIfResultA(basicInput, BASIC_WHAT_IF_ZERO_A)).toEqual(base);
    expect(applyBasicWhatIfA(basicInput, BASIC_WHAT_IF_ZERO_A)).toEqual(
      basicInput,
    );
  });

  it("lever quantification matches a direct engine re-run", () => {
    const levers = basicLeversA(basicInput, base);
    const save = levers.find((l) => l.id === "save-more");
    const direct = calculateBasicFreedomCheck({
      ...basicInput,
      monthlySavingsSurplus: basicInput.monthlySavingsSurplus + 500,
    });
    expect(save?.monthsEarlier).toBe(
      (base.projectedFreedom?.monthsToFreedom ?? 0) -
        (direct.projectedFreedom?.monthsToFreedom ?? 0),
    );
    expect(save?.monthsEarlier).toBeGreaterThan(0);

    const spend = levers.find((l) => l.id === "spend-less");
    // S$500/mo less at a 4% withdrawal rate lowers the number by
    // 500 × 12 ÷ 0.04 = S$150,000 exactly.
    expect(spend?.targetReduction).toBe(150_000);
    expect(spend?.detail).toContain("S$150,000");
  });

  it("ranks the biggest lever first and headlines it", () => {
    const levers = basicLeversA(basicInput, base);
    const months = levers.map((l) => l.monthsEarlier ?? -1);
    expect(months).toEqual([...months].sort((a, b) => b - a));
    expect(topLeverHeadlineA(levers)).toContain("Your biggest lever you control:");
    expectLinksReal(basicRankedActionsA(levers, base));
  });

  it("already-covered: spending lever wins on target reduction", () => {
    const covered = { ...basicInput, investableAssets: 2_000_000 };
    const coveredBase = calculateBasicFreedomCheck(covered);
    const levers = basicLeversA(covered, coveredBase);
    expect(levers[0].id).toBe("spend-less");
    expect(levers[0].targetReduction).toBe(150_000);
  });

  it("what-if sliders move the headline in the right direction", () => {
    const more = basicWhatIfResultA(basicInput, {
      ...BASIC_WHAT_IF_ZERO_A,
      extraMonthlySaving: 1000,
    });
    expect(more.projectedFreedom?.monthsToFreedom).toBeLessThan(
      base.projectedFreedom?.monthsToFreedom ?? Infinity,
    );
    const lessSpending = basicWhatIfResultA(basicInput, {
      ...BASIC_WHAT_IF_ZERO_A,
      monthlySpendingCut: 1000,
    });
    expect(lessSpending.freedomNumber).toBe((base.freedomNumber ?? 0) - 300_000);
  });
});

describe("Full Freedom Score insights", () => {
  const inputs = fullInputs();
  const base = calculateFreedomScoreV2(inputs);

  it("what-if at zero delta returns base inputs and base result", () => {
    expect(applyFullWhatIfA(inputs, base, FULL_WHAT_IF_ZERO_A)).toBe(inputs);
    const zero = fullWhatIfResultA(inputs, base, FULL_WHAT_IF_ZERO_A);
    expect(zero?.projectedFreedomAge).toEqual(base.projectedFreedomAge);
    expect(zero?.freedomNumber).toEqual(base.freedomNumber);
    expect(zero?.score.total).toBe(base.score.total);
  });

  it("lever quantification matches a direct engine re-run", () => {
    const levers = fullLeversA(inputs, base);
    const spend = levers.find((l) => l.id === "spend-less");
    const direct = calculateFreedomScoreV2({
      ...inputs,
      annualRetirementExpenses: (inputs.annualRetirementExpenses ?? 0) - 6000,
    });
    expect(spend?.targetReduction).toBe(
      (base.freedomNumber.value ?? 0) - (direct.freedomNumber.value ?? 0),
    );
    // S$6,000/yr less at 4% = S$150,000 off the Freedom Number.
    expect(spend?.targetReduction).toBe(150_000);
    expect(spend?.monthsEarlier).toBe(
      ((base.projectedFreedomAge.age ?? 0) -
        (direct.projectedFreedomAge.age ?? 0)) *
        12,
    );
    expectLinksReal(fullRankedActionsA(levers));
  });

  it("omits levers whose base figure was never provided", () => {
    const sparse = fullInputs({
      annualRetirementExpenses: null,
      realReturnBeforeFreedom: null,
    });
    const sparseBase = calculateFreedomScoreV2(sparse);
    const levers = fullLeversA(sparse, sparseBase);
    expect(levers.map((l) => l.id)).toEqual(["save-more", "extra-income"]);
  });

  it("combined what-if moves projected age earlier or holds it", () => {
    const scenario = fullWhatIfResultA(inputs, base, {
      ...FULL_WHAT_IF_ZERO_A,
      extraMonthlySaving: 1000,
      monthlySpendingCut: 500,
    });
    expect(scenario).not.toBeNull();
    expect(scenario?.projectedFreedomAge.age ?? Infinity).toBeLessThanOrEqual(
      base.projectedFreedomAge.age ?? Infinity,
    );
    expect(scenario?.freedomNumber.value).toBe(
      (base.freedomNumber.value ?? 0) - 150_000,
    );
  });
});

describe("Freedom Footprint insights", () => {
  const inputs = blueprintBaseInputs();
  // Give the plan a return so dates actually move with the levers.
  inputs.assumptions.returnBefore = 0.05;
  inputs.assumptions.returnDuring = 0.04;
  inputs.assumptions.inflation = 0.02;
  const outcome = calculateBlueprint(inputs);

  it("baseline calculates", () => {
    expect(outcome.ok).toBe(true);
  });

  it("what-if at zero delta equals the base result", () => {
    if (!outcome.ok) throw new Error("baseline failed");
    const zero = blueprintWhatIfResultA(inputs, BLUEPRINT_WHAT_IF_ZERO_A);
    expect(zero?.freedomDateLabel).toBe(outcome.result.freedomDateLabel);
    expect(zero?.freedomMonthsFromAsOf).toBe(
      outcome.result.freedomMonthsFromAsOf,
    );
    expect(zero?.fiTargetDesired).toBe(outcome.result.fiTargetDesired);
    expect(zero?.score.total).toBe(outcome.result.score.total);
  });

  it("lever quantification matches the Accelerator engine re-run", () => {
    if (!outcome.ok) throw new Error("baseline failed");
    const levers = blueprintLeversA(inputs);
    const spend = levers.find((l) => l.id === "spend-less");
    // Desired 5,000, essential 3,000: a S$500 cut is feasible, and at
    // a 4% withdrawal rate the desired target falls 500×12÷0.04.
    expect(spend?.targetReduction).toBe(150_000);
    const save = levers.find((l) => l.id === "save-more");
    const direct = blueprintWhatIfResultA(inputs, {
      ...BLUEPRINT_WHAT_IF_ZERO_A,
      extraMonthlySaving: 500,
    });
    expect(save?.monthsEarlier).toBe(
      (outcome.result.freedomMonthsFromAsOf ?? 0) -
        (direct?.freedomMonthsFromAsOf ?? 0),
    );
    expectLinksReal(blueprintRankedActionsA(levers));
  });

  it("age-shift clamp respects validator bounds", () => {
    // Person: age 40, target 60, longevity 90.
    expect(clampBlueprintAgeShiftA(inputs, -50)).toBe(-20);
    expect(clampBlueprintAgeShiftA(inputs, 50)).toBe(30);
    expect(clampBlueprintAgeShiftA(inputs, 2)).toBe(2);
  });

  it("combined what-if does not push the Freedom Date later", () => {
    if (!outcome.ok) throw new Error("baseline failed");
    const scenario = blueprintWhatIfResultA(inputs, {
      extraMonthlySaving: 500,
      monthlySpendingCut: 500,
      targetAgeShiftYears: 0,
    });
    expect(scenario).not.toBeNull();
    if (
      outcome.result.freedomMonthsFromAsOf !== null &&
      scenario?.freedomMonthsFromAsOf !== null &&
      scenario?.freedomMonthsFromAsOf !== undefined
    ) {
      expect(scenario.freedomMonthsFromAsOf).toBeLessThanOrEqual(
        outcome.result.freedomMonthsFromAsOf,
      );
    }
    expect(scenario?.fiTargetDesired).toBe(
      outcome.result.fiTargetDesired - 150_000,
    );
  });
});
