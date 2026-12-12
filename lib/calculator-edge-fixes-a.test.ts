/**
 * Calculator edge fixes A1-A10 — regression tests.
 *
 * Each block pins one audit defect: zero essential expenses (A1),
 * projected age with no positive flow (A2), zero retirement
 * spending (A3), corrupted draft (A4), Basic check real-terms
 * projection (A5), quick passive total including rent (A6),
 * scenario passive-less against total passive (A7), age-80/99
 * dead end (A8), carry-forward parser bounds (A9) and rounding
 * display (A10).
 */
import { describe, expect, it } from "vitest";
import {
  calculateFreedomScoreV2,
  dimensionScoresV2,
  emergencyFundMonthsV2,
  freedomFiStatusV2,
  freedomNumberV2,
  lifestyleCoverageV2,
  validateFreedomScoreV2Inputs,
  type FreedomScoreV2Inputs,
} from "./freedom-score-v2";
import {
  calculateBasicFreedomCheck,
  projectedFreedomAge,
  type BasicFreedomCheckInput,
} from "./basic-freedom-check";
import {
  applyScenarioAdjustment,
  recomputeScenarioResult,
} from "./freedom-score-scenarios";
import { parseFreedomScoreCarryForward } from "./freedom-score-carryforward";
import {
  CALCULATOR_AGE_LIMITS,
  capDisplayRatio,
  displayDimensionScore,
  formatCoverage,
  formatPct,
  formatSGD,
  netRentalAnnualFromProperties,
  normalizeAgeTriple,
  parseFreedomDraft,
  passiveTotalAnnualWithRent,
  passiveTotalPatchWithRent,
} from "@/components/FreedomCalculator";

function baseInputs(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return {
    currentAge: 42,
    targetFreedomAge: 55,
    longevityAge: 90,
    annualIncomeAfterTax: null,
    monthlyInvestmentContribution: null,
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

function dimension(
  result: ReturnType<typeof calculateFreedomScoreV2>,
  id: string,
) {
  const d = result.dimensions.find((x) => x.id === id);
  if (!d) throw new Error(`missing dimension ${id}`);
  return d;
}

/** Fully-populated inputs: every dimension calculable. */
function completeInputs(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return baseInputs({
    annualIncomeAfterTax: 120_000,
    annualCurrentExpenses: 60_000,
    annualRetirementExpenses: 60_000,
    annualEssentialExpenses: 48_000,
    cash: 48_000,
    otherMarketableSecurities: 0,
    otherRecurringPassiveIncome: 12_000,
    scenarioIncomes: { "complete-retirement": 0 },
    ...overrides,
  });
}

describe("A1: essential expenses of S$0", () => {
  it("gives a full resilience buffer when liquid assets are above zero", () => {
    const result = calculateFreedomScoreV2(
      completeInputs({ annualEssentialExpenses: 0, cash: 1_000 }),
    );
    const resilience = dimension(result, "resilience");
    expect(resilience.score).toBe(100);
    expect(resilience.status).toBe("complete");
    expect(result.emergencyFundMonths).toBe(12);
    expect(result.fiProfile.resilience.status).toBe("achieved");
    expect(result.score.definitive).toBe(true);
  });

  it("scores resilience 0 (complete) when liquid assets are also zero", () => {
    const result = calculateFreedomScoreV2(
      completeInputs({ annualEssentialExpenses: 0, cash: 0 }),
    );
    const resilience = dimension(result, "resilience");
    expect(resilience.score).toBe(0);
    expect(resilience.status).toBe("complete");
    expect(result.emergencyFundMonths).toBe(0);
    expect(result.fiProfile.resilience.status).toBe("not-yet-achieved");
  });

  it("is monotonic: essential S$0 -> S$1 never raises the score", () => {
    const atZero = calculateFreedomScoreV2(
      completeInputs({ annualEssentialExpenses: 0, cash: 0.1 }),
    );
    const atOne = calculateFreedomScoreV2(
      completeInputs({ annualEssentialExpenses: 1, cash: 0.1 }),
    );
    expect(dimension(atZero, "resilience").score).toBe(100);
    expect(dimension(atOne, "resilience").score).toBeLessThan(100);
    expect(emergencyFundMonthsV2(0, 0)).toBe(0);
    expect(emergencyFundMonthsV2(100, 0)).toBe(12);
  });

  it("never reports complete with a null score", () => {
    const dimensions = dimensionScoresV2(completeInputs(), {
      accessibleInvestableAssets: 48_000,
      liquidAssets: 48_000,
      sustainablePassiveIncome: 12_000,
      freedomNumber: 1_500_000,
      lifestyleCoverage: 0.2,
      emergencyFundMonths: null, // inconsistent derived value
      savingsRate: 0.5,
    });
    for (const d of dimensions) {
      if (d.status === "complete") expect(d.score).not.toBeNull();
    }
    expect(dimensions.find((d) => d.id === "resilience")?.status).toBe(
      "provisional",
    );
  });
});

describe("A2: projected Freedom Age with no positive flow", () => {
  const nearTarget = (contribution: number) =>
    baseInputs({
      monthlyInvestmentContribution: contribution,
      annualRetirementExpenses: 60_000, // Freedom Number S$1,500,000
      annualCurrentExpenses: 60_000,
      annualIncomeAfterTax: 0,
      sgStocks: 1_400_000,
      cash: 0,
      otherRecurringPassiveIncome: 0,
    });

  it("projects on growth alone with zero contribution, agreeing with Coast", () => {
    const zero = calculateFreedomScoreV2(nearTarget(0));
    // 1,400,000 x 1.03^3 = 1,529,818 >= 1,500,000 at age 42 + 3.
    expect(zero.projectedFreedomAge.status).toBe("projected");
    expect(zero.projectedFreedomAge.age).toBe(45);
    expect(zero.fiProfile.coast.status).toBe("achieved");
    const oneDollar = calculateFreedomScoreV2(nearTarget(1));
    expect(oneDollar.projectedFreedomAge.age).toBe(45);
  });

  it("projects despite a negative derived flow when growth still wins", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        annualRetirementExpenses: 60_000,
        annualCurrentExpenses: 10_000,
        annualIncomeAfterTax: 0,
        sgStocks: 1_400_000,
        cash: 0,
        otherRecurringPassiveIncome: 0,
      }),
    );
    expect(result.projectedFreedomAge.status).toBe("projected");
    expect(result.projectedFreedomAge.age).not.toBeNull();
  });

  it("stays not-projected only when genuinely unreachable, with honest reason", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        monthlyInvestmentContribution: 0,
        annualRetirementExpenses: 60_000,
        annualCurrentExpenses: 60_000,
        annualIncomeAfterTax: 0,
        sgStocks: 100_000,
        cash: 0,
        otherRecurringPassiveIncome: 0,
        realReturnBeforeFreedom: 0,
      }),
    );
    expect(result.projectedFreedomAge.status).toBe("not-projected");
    expect(result.projectedFreedomAge.age).toBeNull();
    expect(result.projectedFreedomAge.reason).toMatch(/not reached by age 90/);
    expect(result.projectedFreedomAge.reason).not.toMatch(/does not close/);
  });
});

describe("A3: zero retirement spending is not calculable", () => {
  it("nulls the Freedom Number and coverage instead of fabricating 0/100%", () => {
    expect(
      freedomNumberV2(baseInputs({ annualRetirementExpenses: 0 })),
    ).toBeNull();
    expect(lifestyleCoverageV2(10_000, 0)).toBeNull();
    expect(lifestyleCoverageV2(0, 0)).toBeNull();
    const status = freedomFiStatusV2(2_000_000, 0, 0.04);
    expect(status.status).toBe("insufficient-information");
    expect(status.freedomNumber).toBeNull();
    expect(status.freedomRatio).toBeNull();
    expect(status.reason).toMatch(/above S\$0/);
  });

  it("marks FP/PI/Flexibility provisional and blocks a definitive score", () => {
    const result = calculateFreedomScoreV2(
      completeInputs({ annualRetirementExpenses: 0, cash: 500_000 }),
    );
    expect(result.freedomNumber.value).toBeNull();
    for (const id of ["financial-progress", "passive-income", "flexibility"]) {
      const d = dimension(result, id);
      expect(d.status).toBe("provisional");
      expect(d.score).toBeNull();
      expect(d.missingInputs.join(" ")).toMatch(/above S\$0/);
    }
    expect(result.score.definitive).toBe(false);
    expect(result.fiStatus.status).toBe("insufficient-information");
    expect(result.fiProfile.passiveIncome.status).toBe(
      "insufficient-information",
    );
    expect(result.fiProfile.partial.status).toBe("insufficient-information");
    expect(result.fiProfile.coast.status).toBe("insufficient-information");
    expect(result.projectedFreedomAge.status).toBe("not-projected");
    expect(result.projectedFreedomAge.reason).toMatch(/above S\$0/);
  });

  it("all-zero inputs score 0 provisional, not 35 definitive", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        annualIncomeAfterTax: 0,
        annualCurrentExpenses: 0,
        annualRetirementExpenses: 0,
        annualEssentialExpenses: 0,
        cash: 0,
        otherRecurringPassiveIncome: 0,
        scenarioIncomes: { "complete-retirement": 0 },
      }),
    );
    expect(result.score.total).toBe(0);
    expect(result.score.definitive).toBe(false);
    expect(result.score.provisional).toBe(true);
    expect(dimension(result, "resilience").score).toBe(0);
    expect(dimension(result, "accumulation").status).toBe("not-applicable");
  });
});

describe("A4: corrupted draft degrades to defaults, never throws", () => {
  it("sanitises properties, categories, money fields and enums per field", () => {
    const raw = JSON.stringify({
      version: 1,
      step: 2.5,
      form: {
        currentAge: 40.5,
        targetFreedomAge: "55",
        longevityAge: 900,
        cash: "123000",
        annualIncomeAfterTax: -5,
        bankInterest: 2_000,
        country: "Atlantis",
        incomePeriod: "weekly",
        expenseMode: "guess",
        selectedScenario: "lottery",
        withdrawalRate: 0.09,
        nominalReturn: 5,
        inflation: -1,
        categories: { food: "999", housing: 1_000, bogus: 5 },
        scenarioIncomes: { "complete-retirement": "100", bogus: 1 },
        properties: [
          null,
          {
            id: "x",
            type: "castle",
            marketValue: "500000",
            monthlyGrossRent: 1_000,
            monthlyOperatingExpenses: null,
            saleEnabled: "yes",
            plannedAge: 12.5,
          },
          "not-an-object",
        ],
      },
    });
    const draft = parseFreedomDraft(raw);
    expect(draft).not.toBeNull();
    const form = draft!.form;
    expect(draft!.step).toBe(1);
    expect(form.currentAge).toBe(42); // default, fractional rejected
    expect(form.targetFreedomAge).toBe(55);
    expect(form.longevityAge).toBe(90);
    expect(form.cash).toBeNull(); // string money never reaches the form
    expect(form.annualIncomeAfterTax).toBeNull(); // negative rejected
    expect(form.bankInterest).toBe(2_000); // valid fields survive
    expect(form.country).toBe("Singapore");
    expect(form.incomePeriod).toBe("monthly");
    expect(form.expenseMode).toBe("known");
    expect(form.selectedScenario).toBe("complete-retirement");
    expect(form.withdrawalRate).toBe(0.04);
    expect(form.categories.food).toBeNull(); // no string concatenation
    expect(form.categories.housing).toBe(1_000);
    expect(form.categories.bogus).toBeUndefined();
    expect(form.scenarioIncomes["complete-retirement"]).toBeNull();
    expect(form.properties).toHaveLength(1); // null/garbage entries dropped
    expect(form.properties[0].type).toBe("owner-occupied");
    expect(form.properties[0].marketValue).toBeNull();
    expect(form.properties[0].monthlyGrossRent).toBe(1_000);
    expect(form.properties[0].saleEnabled).toBe(false);
    expect(form.properties[0].plannedAge).toBeNull();
  });

  it("rejects only a wrong envelope", () => {
    expect(parseFreedomDraft(null)).toBeNull();
    expect(parseFreedomDraft("not json")).toBeNull();
    expect(parseFreedomDraft(JSON.stringify({ version: 2, form: {} }))).toBeNull();
    expect(
      parseFreedomDraft(JSON.stringify({ version: 1, form: null })),
    ).toBeNull();
    const empty = parseFreedomDraft(
      JSON.stringify({ version: 1, step: "results", form: {} }),
    );
    expect(empty?.step).toBe("results");
    expect(empty?.form.properties).toHaveLength(1);
  });
});

describe("A5: Basic check projected age in real terms", () => {
  const basic = (
    overrides: Partial<BasicFreedomCheckInput> = {},
  ): BasicFreedomCheckInput => ({
    age: 40,
    monthlySavingsSurplus: 2_000,
    investableAssets: 200_000,
    monthlyRetirementExpenses: 5_000,
    withdrawalRate: 0.04,
    annualReturn: 0.05,
    inflation: 0.025,
    ...overrides,
  });

  it("moves later when inflation rises (it previously did not move at all)", () => {
    const low = projectedFreedomAge(basic({ inflation: 0 }));
    const mid = projectedFreedomAge(basic({ inflation: 0.025 }));
    const high = projectedFreedomAge(basic({ inflation: 0.05 }));
    expect(low).not.toBeNull();
    expect(mid).not.toBeNull();
    expect(high).not.toBeNull();
    expect(mid!.monthsToFreedom).toBeGreaterThan(low!.monthsToFreedom);
    expect(high!.monthsToFreedom).toBeGreaterThan(mid!.monthsToFreedom);
    // Derived: real return 1.05/1.025-1, first crossing month 365.
    expect(mid!.monthsToFreedom).toBe(365);
    expect(mid!.ageAtFreedom).toBe(70.4);
  });

  it("keeps the age-65 wealth projection nominal and separate", () => {
    const result = calculateBasicFreedomCheck(basic());
    expect(result.projectedWealthNominal).toBe(1_887_278);
    expect(result.projectedFreedom?.ageAtFreedom).toBe(70.4);
  });
});

describe("A6: quick passive total includes net rent", () => {
  const properties = [
    {
      id: 1,
      type: "investment" as const,
      marketValue: 1_000_000,
      mortgageOutstanding: 0,
      monthlyMortgagePayment: null,
      monthlyGrossRent: 3_000,
      monthlyOperatingExpenses: 500,
      saleEnabled: false,
      salePrice: null,
      transactionCosts: null,
      plannedAge: null,
    },
  ]; // net rent (3,000 - 500) x 12 = S$30,000 a year

  it("displays buckets plus rent, and editing subtracts rent back out", () => {
    expect(netRentalAnnualFromProperties(properties)).toBe(30_000);
    expect(passiveTotalAnnualWithRent([10_000, null], properties)).toBe(
      40_000,
    );
    expect(passiveTotalAnnualWithRent([null, null], properties)).toBe(30_000);
    const patch = passiveTotalPatchWithRent(40_000, 30_000);
    expect(patch.otherRecurringPassiveIncome).toBe(10_000);
    // Engine total after the edit = bucket 10,000 + rent 30,000 = typed.
    const result = calculateFreedomScoreV2(
      baseInputs({
        otherRecurringPassiveIncome: patch.otherRecurringPassiveIncome,
        properties: [
          {
            type: "investment",
            marketValue: 1_000_000,
            mortgageOutstanding: 0,
            monthlyGrossRent: 3_000,
            monthlyOperatingExpenses: 500,
          },
        ],
      }),
    );
    expect(result.passiveIncome.sustainablePassiveIncome).toBe(40_000);
  });

  it("floors the bucket at 0 when the typed total is below the rent", () => {
    const patch = passiveTotalPatchWithRent(10_000, 30_000);
    expect(patch.otherRecurringPassiveIncome).toBe(0);
    expect(passiveTotalPatchWithRent(null, 30_000).otherRecurringPassiveIncome)
      .toBeNull();
  });
});

describe("A7: scenario passive-less applies against total passive", () => {
  it("bites when passive income sits in dividends, not the other bucket", () => {
    const base = completeInputs({
      sustainableDividends: 60_000,
      otherRecurringPassiveIncome: null,
    });
    const baseResult = calculateFreedomScoreV2(base);
    expect(baseResult.passiveIncome.sustainablePassiveIncome).toBe(60_000);
    const applied = applyScenarioAdjustment(
      base,
      { kind: "passive-income", direction: "down", amount: 12_000 },
      baseResult,
    );
    expect(applied.clamped).toBe(false);
    expect(applied.inputs.otherRecurringPassiveIncome).toBe(-12_000);
    const result = recomputeScenarioResult(
      base,
      { kind: "passive-income", direction: "down", amount: 12_000 },
      baseResult,
    );
    expect(result?.passiveIncome.sustainablePassiveIncome).toBe(48_000);
  });

  it("bites when passive income is net rent, and clamps honestly at zero total", () => {
    const base = completeInputs({
      otherRecurringPassiveIncome: null,
      properties: [
        {
          type: "investment",
          marketValue: 1_000_000,
          mortgageOutstanding: 0,
          monthlyGrossRent: 1_000,
          monthlyOperatingExpenses: 0,
        },
      ],
    }); // total passive = S$12,000 rent
    const applied = applyScenarioAdjustment(base, {
      kind: "passive-income",
      direction: "down",
      amount: 20_000,
    });
    expect(applied.clamped).toBe(true); // only 12,000 available to remove
    const result = recomputeScenarioResult(base, {
      kind: "passive-income",
      direction: "down",
      amount: 20_000,
    });
    expect(result?.passiveIncome.sustainablePassiveIncome).toBe(0);
  });
});

describe("A8: age limits have no dead end", () => {
  it("normalises current 80 and carried 81-99 into valid triples", () => {
    expect(normalizeAgeTriple(80, 80, 90)).toEqual({
      currentAge: 80,
      targetFreedomAge: 81,
      longevityAge: 90,
    });
    for (const age of [81, 90, 98, 99]) {
      const ages = normalizeAgeTriple(age, 55, 90);
      expect(ages.currentAge).toBe(age);
      expect(ages.targetFreedomAge).toBeGreaterThan(age);
      expect(ages.longevityAge).toBeGreaterThan(ages.targetFreedomAge);
      // The engine accepts the normalised triple.
      const errors = validateFreedomScoreV2Inputs(
        baseInputs({ ...ages }),
      );
      expect(errors).toEqual([]);
    }
    expect(normalizeAgeTriple(99, 55, 90)).toEqual({
      currentAge: 99,
      targetFreedomAge: 100,
      longevityAge: 101,
    });
  });

  it("slider mins never exceed maxes at the extremes", () => {
    const { current, target, longevity } = CALCULATOR_AGE_LIMITS;
    expect(Math.max(target.min, current.max + 1)).toBeLessThanOrEqual(
      target.max,
    );
    expect(Math.max(longevity.min, target.max + 1)).toBeLessThanOrEqual(
      longevity.max,
    );
  });
});

describe("A9: carry-forward parser bounds", () => {
  const payload = (overrides: Record<string, unknown> = {}) =>
    JSON.stringify({
      source: "basic-freedom-check",
      age: 40,
      investableAssets: { allocation: "not-yet-split", total: 100_000 },
      retirementExpensesAnnual: 60_000,
      withdrawalRate: { value: 0.04, source: "homepage-check" },
      realReturn: { value: 0.05, source: "homepage-check" },
      inflation: { value: 0.025, source: "homepage-check" },
      basicFreeResults: {
        freedomNumber: 1_500_000,
        fiProgress: 0.07,
        projectedWealthAt65: 900_000,
        projectedFreedomAge: "Around age 70",
      },
      ...overrides,
    });

  it("accepts a valid payload intact", () => {
    const parsed = parseFreedomScoreCarryForward(payload());
    expect(parsed?.age).toBe(40);
    expect(parsed?.withdrawalRate?.value).toBe(0.04);
    expect(parsed?.basicFreeResults?.freedomNumber).toBe(1_500_000);
  });

  it("drops fractional age and out-of-bound assumptions field by field", () => {
    const parsed = parseFreedomScoreCarryForward(
      payload({
        age: 40.5,
        withdrawalRate: { value: 0.25, source: "homepage-check" },
        realReturn: { value: 0.5, source: "homepage-check" },
        inflation: { value: 0.5, source: "homepage-check" },
      }),
    );
    expect(parsed?.age).toBeUndefined();
    expect(parsed?.withdrawalRate).toBeUndefined();
    expect(parsed?.realReturn).toBeUndefined();
    expect(parsed?.inflation).toBeUndefined();
    // Boundary values survive; zero withdrawal does not.
    const edge = parseFreedomScoreCarryForward(
      payload({
        age: 99,
        withdrawalRate: { value: 0.2, source: "homepage-check" },
        realReturn: { value: 0.3, source: "homepage-check" },
        inflation: { value: 0.2, source: "homepage-check" },
      }),
    );
    expect(edge?.age).toBe(99);
    expect(edge?.withdrawalRate?.value).toBe(0.2);
    expect(edge?.realReturn?.value).toBe(0.3);
    expect(edge?.inflation?.value).toBe(0.2);
    const zeroWithdrawal = parseFreedomScoreCarryForward(
      payload({
        withdrawalRate: { value: 0, source: "homepage-check" },
      }),
    );
    expect(zeroWithdrawal?.withdrawalRate).toBeUndefined();
  });

  it("drops basicFreeResults with negative figures", () => {
    for (const bad of [
      { freedomNumber: -1, fiProgress: 0.1, projectedWealthAt65: 1, projectedFreedomAge: "x" },
      { freedomNumber: 1, fiProgress: -0.1, projectedWealthAt65: 1, projectedFreedomAge: "x" },
      { freedomNumber: 1, fiProgress: 0.1, projectedWealthAt65: -1, projectedFreedomAge: "x" },
    ]) {
      const parsed = parseFreedomScoreCarryForward(
        payload({ basicFreeResults: bad }),
      );
      expect(parsed?.basicFreeResults).toBeUndefined();
    }
  });
});

describe("A10: rounding display never overstates", () => {
  it("caps coverage at 99% until the ratio reaches 1", () => {
    expect(formatCoverage(0.9996)).toBe("99%");
    expect(formatCoverage(0.995)).toBe("99%");
    expect(formatCoverage(1)).toBe("100%");
    expect(formatCoverage(1.25)).toBe("125%");
    expect(capDisplayRatio(0.9996)).toBe(0.99);
    expect(capDisplayRatio(1)).toBe(1);
    expect(displayDimensionScore(99.96)).toBe(99);
    expect(displayDimensionScore(100)).toBe(100);
  });

  it("engine reason text caps at 99% below full coverage", () => {
    const status = freedomFiStatusV2(1_499_400, 60_000, 0.04); // ratio 0.9996
    expect(status.status).toBe("approaching");
    expect(status.reason).toContain("99%");
    expect(status.reason).not.toContain("100%");
  });

  it("floors savings-rate display and never shows S$-0", () => {
    expect(formatPct(-95999)).toBe("below -100%");
    expect(formatPct(-0.5)).toBe("-50%");
    expect(formatPct(0.04)).toBe("4%");
    expect(formatSGD(-0.4)).toBe("S$0");
    expect(formatSGD(-1.4)).toBe("-S$1");
  });
});
