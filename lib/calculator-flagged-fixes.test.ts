/**
 * Flagged-items regression tests (2026-12-12, second pass).
 *
 * Covers the audit's flagged-not-fixed list: debt in the score,
 * threshold cliffs, provisional/definitive contradiction, net-worth
 * bound direction, Partial FI future CPF LIFE, partial component
 * sums, longevity-age projection, and the money-input cap.
 * Expected values are hand-computed from the documented formulas.
 */
import { describe, expect, it } from "vitest";
import {
  calculateFreedomScoreV2,
  partialFiClassification,
  validateFreedomScoreV2Inputs,
  type FreedomScoreV2Inputs,
} from "./freedom-score-v2";
import { calculateBlueprint, EMERGENCY_MONTHS_CAP } from "./blueprint-engine/engine";
import { baseInputs as blueprintBase } from "./blueprint-engine/test-fixtures";
import { clampMoneyInput, MAX_MONEY_INPUT } from "./money-limits";
import { validateBasicFreedomCheckInput } from "./basic-freedom-check";

function base(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return {
    currentAge: 42,
    targetFreedomAge: 55,
    longevityAge: 90,
    annualIncomeAfterTax: 120_000,
    monthlyInvestmentContribution: null,
    annualRetirementExpenses: 60_000, // FN at 4% = S$1,500,000
    annualEssentialExpenses: 36_000,
    annualCurrentExpenses: 60_000,
    cash: 100_000,
    savings: null,
    fixedDeposits: null,
    otherLiquidDeposits: null,
    sgStocks: null,
    overseasStocks: null,
    etfs: null,
    reits: null,
    bonds: null,
    unitTrusts: null,
    otherMarketableSecurities: 400_000,
    cpf: {
      oa: null,
      sa: null,
      ra: null,
      ma: null,
      lifeMonthlyPayout: null,
      lifeCommencementAge: null,
    },
    properties: [],
    otherAssets: 0,
    otherLiabilities: 0,
    monthlyDebtPayments: 0,
    bankInterest: null,
    bondInterest: null,
    sustainableDividends: null,
    sustainableReitDistributions: null,
    otherRecurringPassiveIncome: 12_000,
    grossDistributions: null,
    returnOfCapital: null,
    withdrawalRate: 0.04,
    realReturnBeforeFreedom: 0.03,
    scenarioIncomes: { "complete-retirement": 0 },
    selectedScenario: "complete-retirement",
    ...overrides,
  };
}

function dim(result: ReturnType<typeof calculateFreedomScoreV2>, id: string) {
  const d = result.dimensions.find((x) => x.id === id);
  if (!d) throw new Error(`missing dimension ${id}`);
  return d;
}

describe("debt in the score (net accessible capital)", () => {
  it("no debt: FP = 500k/1.5m = 33.33, definitive, not provisional", () => {
    const r = calculateFreedomScoreV2(base());
    expect(r.netAccessibleInvestableAssets).toBe(500_000);
    expect(dim(r, "financial-progress").score).toBeCloseTo(100 / 3, 6);
    expect(r.score.definitive).toBe(true);
    expect(r.score.provisional).toBe(false);
  });

  it("S$200k unsecured debt: FP = 300k/1.5m = 20, total falls by 4.67pts of FP weight", () => {
    const clean = calculateFreedomScoreV2(base());
    const indebted = calculateFreedomScoreV2(
      base({ otherLiabilities: 200_000 }),
    );
    expect(indebted.netAccessibleInvestableAssets).toBe(300_000);
    expect(dim(indebted, "financial-progress").score).toBeCloseTo(20, 6);
    // FP contribution: 33.33*.35=11.67 -> 20*.35=7; total drops ~5.
    expect(clean.score.total - indebted.score.total).toBeGreaterThanOrEqual(4);
    expect(dim(indebted, "financial-progress").reason).toMatch(
      /net of S\$200,000 of other liabilities/,
    );
    expect(indebted.fiStatus.freedomRatio).toBeCloseTo(0.2, 6);
  });

  it("S$5m liabilities cannot score like none: FP 0, FI not achieved", () => {
    const r = calculateFreedomScoreV2(
      base({ cash: 1_500_000, otherMarketableSecurities: 0, otherLiabilities: 5_000_000 }),
    );
    expect(r.netAccessibleInvestableAssets).toBe(-3_500_000);
    expect(dim(r, "financial-progress").score).toBe(0);
    expect(r.fiStatus.status).toBe("building");
    expect(r.fiStatus.reason).toMatch(/net of S\$5,000,000/);
    // The projection does not forgive the debt either: starting at
    // -S$3.5m, the Freedom Number is not reached by longevity.
    expect(r.projectedFreedomAge.age).toBeNull();
  });

  it("mortgage is not double-counted: home + mortgage leaves FP unchanged", () => {
    const r = calculateFreedomScoreV2(
      base({
        properties: [
          {
            type: "owner-occupied",
            marketValue: 1_200_000,
            mortgageOutstanding: 800_000,
          },
        ],
      }),
    );
    expect(dim(r, "financial-progress").score).toBeCloseTo(100 / 3, 6);
    expect(r.propertyEquity.total).toBe(400_000);
  });

  it("missing otherLiabilities is disclosed, treated as S$0", () => {
    const r = calculateFreedomScoreV2(base({ otherLiabilities: null }));
    expect(r.otherLiabilitiesProvided).toBe(false);
    expect(r.netAccessibleInvestableAssets).toBe(500_000);
    expect(dim(r, "financial-progress").reason).toMatch(
      /before any non-property debt/,
    );
  });

  it("projection starts from net capital: debt delays the Freedom Age", () => {
    const clean = calculateFreedomScoreV2(base());
    const indebted = calculateFreedomScoreV2(
      base({ otherLiabilities: 400_000 }),
    );
    expect(indebted.projectedFreedomAge.assumptions.startingAccessibleCapital).toBe(100_000);
    const a = clean.projectedFreedomAge.age ?? 999;
    const b = indebted.projectedFreedomAge.age ?? 999;
    expect(b).toBeGreaterThan(a);
  });
});

describe("threshold cliffs smoothed", () => {
  it("income S$1 with S$0 expenses no longer earns +10", () => {
    const r = calculateFreedomScoreV2(
      base({ annualIncomeAfterTax: 1, annualCurrentExpenses: 0 }),
    );
    const acc = dim(r, "accumulation");
    expect(acc.score).not.toBeNull();
    expect(acc.score as number).toBeLessThan(0.1);
    expect(acc.reason).toMatch(/phase-in/);
  });

  it("income at the S$12,000 phase-in earns the full savings-rate score", () => {
    const r = calculateFreedomScoreV2(
      base({ annualIncomeAfterTax: 12_000, annualCurrentExpenses: 6_000 }),
    );
    // Savings rate 50% -> 100, phase-in factor 1.
    expect(dim(r, "accumulation").score).toBeCloseTo(100, 6);
  });

  it("flexibility blank scenario scores identically to S$0 scenario", () => {
    const blank = calculateFreedomScoreV2(base({ scenarioIncomes: {} }));
    const zero = calculateFreedomScoreV2(base());
    expect(dim(blank, "flexibility").score).toBe(
      dim(zero, "flexibility").score,
    );
    expect(blank.score.total).toBe(zero.score.total);
    // Blank stays provisional as a dimension but does not block definitive.
    expect(dim(blank, "flexibility").status).toBe("provisional");
    expect(blank.score.definitive).toBe(true);
    expect(blank.score.provisional).toBe(false);
    expect(dim(blank, "flexibility").reason).toMatch(/S\$0 is assumed/);
  });
});

describe("provisional is exactly not-definitive", () => {
  it("zero-income retiree: definitive true AND provisional false (90 cap kept)", () => {
    const r = calculateFreedomScoreV2(
      base({
        annualIncomeAfterTax: 0,
        cash: 500_000,
        otherMarketableSecurities: 1_000_000,
        otherRecurringPassiveIncome: 60_000,
      }),
    );
    expect(r.score.definitive).toBe(true);
    expect(r.score.provisional).toBe(false);
    expect(r.score.total).toBeLessThanOrEqual(90);
  });
});

describe("partial component sums are not complete", () => {
  it("cash-only: FP scored but provisional, definitive blocked", () => {
    const r = calculateFreedomScoreV2(
      base({ otherMarketableSecurities: null }),
    );
    const fp = dim(r, "financial-progress");
    expect(fp.score).toBeCloseTo((100_000 / 1_500_000) * 100, 6);
    expect(fp.status).toBe("provisional");
    expect(fp.missingInputs.join(" ")).toMatch(/listed investments total/);
    expect(r.score.definitive).toBe(false);
    expect(r.score.provisional).toBe(true);
  });

  it("explicit S$0 investments completes FP", () => {
    const r = calculateFreedomScoreV2(
      base({ otherMarketableSecurities: 0 }),
    );
    expect(dim(r, "financial-progress").status).toBe("complete");
  });
});

describe("net-worth bound direction", () => {
  it("renter with everything else provided: exact, complete", () => {
    const r = calculateFreedomScoreV2(
      base({
        cpf: {
          oa: 100_000,
          sa: null,
          ra: null,
          ma: null,
          lifeMonthlyPayout: null,
          lifeCommencementAge: null,
        },
      }),
    );
    expect(r.netWorth.missingComponents).not.toContain("propertyEquity");
    expect(r.netWorth.complete).toBe(true);
    expect(r.netWorth.bound).toBe("exact");
  });

  it("renter with one empty property row (wizard default): not incomplete", () => {
    const r = calculateFreedomScoreV2(
      base({
        properties: [
          { type: "owner-occupied", marketValue: null, mortgageOutstanding: null },
        ],
        cpf: {
          oa: 100_000,
          sa: null,
          ra: null,
          ma: null,
          lifeMonthlyPayout: null,
          lifeCommencementAge: null,
        },
      }),
    );
    expect(r.netWorth.missingComponents).not.toContain("propertyEquity");
    expect(r.netWorth.complete).toBe(true);
  });

  it("value without mortgage: equity unknown, not full value", () => {
    const r = calculateFreedomScoreV2(
      base({
        properties: [
          { type: "owner-occupied", marketValue: 1_200_000, mortgageOutstanding: null },
        ],
      }),
    );
    expect(r.properties[0].equity).toBeNull();
    expect(r.netWorth.missingComponents).toContain("propertyEquity");
    expect(r.netWorth.complete).toBe(false);
  });

  it("missing liabilities only: upper bound", () => {
    const r = calculateFreedomScoreV2(
      base({
        otherLiabilities: null,
        cpf: {
          oa: 100_000,
          sa: null,
          ra: null,
          ma: null,
          lifeMonthlyPayout: null,
          lifeCommencementAge: null,
        },
      }),
    );
    expect(r.netWorth.bound).toBe("upper-bound");
  });

  it("missing assets only: lower bound; both sides: unknown", () => {
    const lower = calculateFreedomScoreV2(base({ otherAssets: null }));
    // CPF also missing here, liabilities provided -> lower bound.
    expect(lower.netWorth.bound).toBe("lower-bound");
    const both = calculateFreedomScoreV2(
      base({ otherAssets: null, otherLiabilities: null }),
    );
    expect(both.netWorth.bound).toBe("unknown");
  });
});

describe("Partial FI counts only CPF LIFE in payment", () => {
  it("future CPF LIFE (42, from 65) does not make Partial FI achieved today", () => {
    const r = calculateFreedomScoreV2(
      base({
        otherRecurringPassiveIncome: 0,
        cpf: {
          oa: null,
          sa: null,
          ra: null,
          ma: null,
          lifeMonthlyPayout: 5_000, // S$60k/yr = full expenses, from 65
          lifeCommencementAge: 65,
        },
      }),
    );
    expect(r.fiProfile.partial.status).not.toBe("achieved");
    expect(r.fiProfile.partial.coverage).toBe(0);
    expect(r.fiProfile.partial.reason).toMatch(
      /not counted in today's coverage/,
    );
  });

  it("CPF LIFE in payment counts", () => {
    const p = partialFiClassification(0, 60_000, 60_000, {
      currentAge: 66,
      cpfLifeCommencementAge: 65,
    });
    expect(p.status).toBe("achieved");
    expect(p.coverage).toBe(1);
  });

  it("no timing provided: payout treated as future, not today's coverage", () => {
    const p = partialFiClassification(30_000, 30_000, 60_000);
    expect(p.coverage).toBeCloseTo(0.5, 6);
    expect(p.reason).toMatch(/not counted/);
  });
});

describe("projection tests the longevity age itself", () => {
  it("reaching the Freedom Number exactly at longevity age counts", () => {
    // Capital S$1,000,000, FN S$1,500,000, no flow, real return chosen
    // so growth alone reaches FN in exactly 10 years: 1.5^(1/10)-1.
    const r = calculateFreedomScoreV2(
      base({
        currentAge: 80,
        targetFreedomAge: 85,
        longevityAge: 90,
        annualIncomeAfterTax: 0,
        annualCurrentExpenses: 60_000,
        cash: 1_000_000,
        otherMarketableSecurities: 0,
        otherRecurringPassiveIncome: 0,
        monthlyInvestmentContribution: 0,
        realReturnBeforeFreedom: Math.pow(1.5, 0.1) - 1,
      }),
    );
    expect(r.projectedFreedomAge.status).toBe("projected");
    expect(r.projectedFreedomAge.age).toBe(90);
  });
});

describe("money-input cap", () => {
  it("v2 validation rejects fields above S$1 billion", () => {
    const errors = validateFreedomScoreV2Inputs(
      base({ cash: 1e308 }),
    );
    expect(errors.join(" ")).toMatch(/S\$1 billion/);
  });

  it("clampMoneyInput bounds and sanitises", () => {
    expect(clampMoneyInput(1e308)).toBe(MAX_MONEY_INPUT);
    expect(clampMoneyInput(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampMoneyInput(-5)).toBe(0);
    expect(clampMoneyInput(123)).toBe(123);
  });

  it("Basic check validation caps money fields", () => {
    const errors = validateBasicFreedomCheckInput({
      age: 42,
      monthlySavingsSurplus: 2_000,
      investableAssets: 1e308,
      monthlyRetirementExpenses: 5_000,
      withdrawalRate: 0.04,
      annualReturn: 0.05,
      inflation: 0.025,
    });
    expect(errors.investableAssets).toMatch(/S\$1 billion/);
  });
});

describe("Freedom plan debt netting + emergency cap", () => {
  it("non-mortgage debt reduces FI progress; mortgage does not", () => {
    const clean = calculateBlueprint(blueprintBase());
    if (!clean.ok) throw new Error(JSON.stringify(clean.errors));
    const withCard = blueprintBase();
    withCard.liabilities = [
      ...withCard.liabilities,
      {
        id: "card",
        owner: withCard.persons[0].id,
        kind: "credit-card",
        balance: 150_000,
        annualRate: 0.24,
        monthlyRepayment: 5_000,
        remainingMonths: 36,
      },
    ];
    const indebted = calculateBlueprint(withCard);
    if (!indebted.ok) throw new Error(JSON.stringify(indebted.errors));
    // Base: accessible 300k, target 1.5m -> 0.2. Net of 150k -> 0.1.
    expect(clean.result.fiProgressDesired).toBeCloseTo(0.2, 6);
    expect(indebted.result.nonMortgageLiabilities).toBe(150_000);
    expect(indebted.result.netRetirementAccessibleAssets).toBe(150_000);
    expect(indebted.result.fiProgressDesired).toBeCloseTo(0.1, 6);
    expect(indebted.result.score.total).toBeLessThan(clean.result.score.total);
  });

  it("emergency months are capped and serialisable at essential S$0", () => {
    const inputs = blueprintBase();
    inputs.expenses = inputs.expenses.map((e) => ({ ...e, monthlyEssential: 0 }));
    const outcome = calculateBlueprint(inputs);
    if (!outcome.ok) throw new Error(JSON.stringify(outcome.errors));
    expect(outcome.result.emergencyMonths).toBe(EMERGENCY_MONTHS_CAP);
    expect(JSON.parse(JSON.stringify(outcome.result)).emergencyMonths).toBe(
      EMERGENCY_MONTHS_CAP,
    );
  });
});
