/**
 * Freedom Score calc-fix — regression tests (2026-12-05).
 *
 * The spec's five scenarios (A–E) plus the guards: MISSING is never
 * zero, component contributions sum to the total, weights are never
 * redistributed, and the hero mapping returns the new missing-asset
 * states. Every expected value below is computed BY HAND from the
 * formulas in lib/freedom-score-v2.ts.
 *
 * Shared base for scenarios A–C: income S$28,000/month (S$336,000 a
 * year), expenses S$14,000/month (S$168,000 a year) — so the monthly
 * surplus is S$14,000, the savings rate is 50% and the annual surplus
 * is S$168,000. Retirement expenses are the S$168,000 a year, so the
 * Freedom Number at the 4% withdrawal rate is S$4,200,000.
 */
import { describe, expect, it } from "vitest";
import {
  calculateFreedomScoreV2,
  FI_APPROACHING_THRESHOLD,
  type FreedomScoreV2Inputs,
} from "./freedom-score-v2";
import { heroResultV2, heroSnapshot } from "./hero-freedom-score";

const PROJECTED_AGE_MISSING_CAPITAL_MESSAGE =
  "Unable to calculate projected Freedom Age — please provide current accessible investable assets";

function baseInputs(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return {
    currentAge: 40,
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

/** The A/B/C shared inputs: S$28,000/mo income, S$14,000/mo expenses. */
function abcInputs(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return baseInputs({
    annualIncomeAfterTax: 336_000,
    annualCurrentExpenses: 168_000,
    annualRetirementExpenses: 168_000,
    annualEssentialExpenses: 168_000,
    ...overrides,
  });
}

function dimension(
  result: ReturnType<typeof calculateFreedomScoreV2>,
  id: string,
) {
  const d = result.dimensions.find((x) => x.id === id);
  if (!d) throw new Error(`missing dimension ${id}`);
  return d;
}

describe("scenario A: missing assets → Insufficient Information, no definitive score", () => {
  const result = calculateFreedomScoreV2(abcInputs());

  it("computes a 50% savings rate from S$28,000 income and S$14,000 expenses", () => {
    expect(result.savingsRate).toBeCloseTo(0.5, 10);
    expect(result.flow.monthlySurplus).toBe(14_000);
    expect(result.flow.annualSurplus).toBe(168_000);
  });

  it("exposes the annual surplus and a prompt to provide assets before any FI assessment", () => {
    expect(result.flow.assetsMissingMessage).toContain("S$168,000");
    expect(result.flow.assetsMissingMessage).toMatch(
      /shows you can build assets/,
    );
    expect(result.flow.assetsMissingMessage).toMatch(
      /Add your cash and investments/,
    );
  });

  it("reports FI status Insufficient Information — the surplus is not an FI verdict", () => {
    expect(result.fiStatus.status).toBe("insufficient-information");
    expect(result.fiStatus.label).toBe("Insufficient Information");
    expect(result.fiStatus.freedomRatio).toBeNull();
    expect(result.accessibleInvestableAssets).toBeNull();
    // The Freedom Number itself IS calculable (expenses provided)…
    expect(result.freedomNumber.value).toBe(4_200_000);
    // …but without assets there is no ratio and no status beyond
    // "insufficient information".
    expect(result.fiStatus.freedomNumber).toBe(4_200_000);
  });

  it("has no definitive score: only accumulation is complete", () => {
    expect(result.score.definitive).toBe(false);
    expect(result.score.provisional).toBe(true);
    expect(result.score.completeness.missingRequiredDimensions).toEqual([
      "financial-progress",
      "passive-income",
      "resilience",
    ]);
    const statuses = Object.fromEntries(
      result.dimensions.map((d) => [d.id, d.completeness]),
    );
    expect(statuses).toEqual({
      "financial-progress": "incomplete",
      "passive-income": "incomplete",
      resilience: "incomplete",
      accumulation: "complete",
      flexibility: "incomplete",
    });
    // Only accumulation contributes: 100 × 10% = 10.
    expect(result.score.total).toBe(10);
  });

  it("has no projected Freedom Age, with the exact missing-capital message", () => {
    expect(result.projectedFreedomAge.age).toBeNull();
    expect(result.projectedFreedomAge.status).toBe("not-projected");
    expect(result.projectedFreedomAge.reason).toBe(
      PROJECTED_AGE_MISSING_CAPITAL_MESSAGE,
    );
  });
});

describe("scenario B: same inputs, S$100,000 assets → Building, not Achieved", () => {
  const result = calculateFreedomScoreV2(abcInputs({ cash: 100_000, otherMarketableSecurities: 0 }));

  it("computes Financial Progress against the Freedom Number", () => {
    // 100,000 / 4,200,000 × 100 = 2.38.
    expect(result.freedomNumber.value).toBe(4_200_000);
    expect(result.accessibleInvestableAssets).toBe(100_000);
    expect(result.fiStatus.freedomRatio).toBeCloseTo(0.0238, 3);
    expect(dimension(result, "financial-progress").score).toBeCloseTo(
      2.381,
      2,
    );
  });

  it("does NOT classify a high savings rate alone as financial independence", () => {
    expect(result.savingsRate).toBeCloseTo(0.5, 10);
    expect(dimension(result, "accumulation").score).toBe(100);
    expect(result.fiStatus.status).toBe("building");
    expect(result.fiStatus.label).toBe("Not Yet Achieved");
    expect(result.fiStatus.status).not.toBe("achieved");
  });

  it("still has no definitive score while passive income is missing", () => {
    expect(result.score.definitive).toBe(false);
    expect(
      result.score.completeness.missingRequiredDimensions,
    ).toContain("passive-income");
  });
});

describe("scenario C: same inputs, S$5,000,000 assets → Achieved", () => {
  const result = calculateFreedomScoreV2(abcInputs({ cash: 5_000_000, otherMarketableSecurities: 0 }));

  it("assesses the assets against the Freedom Number and finds them sufficient", () => {
    // 5,000,000 / 4,200,000 = 1.19 — above the Freedom Number.
    expect(result.fiStatus.freedomRatio).toBeCloseTo(1.1905, 3);
    expect(result.fiStatus.status).toBe("achieved");
    expect(result.fiStatus.label).toBe("Achieved");
    expect(dimension(result, "financial-progress").score).toBe(100);
  });

  it("is Achieved subject to the assumptions, not as a guarantee", () => {
    expect(result.fiStatus.reason).toMatch(/subject to the assumptions/);
    expect(result.fiStatus.reason).not.toMatch(/you can safely retire/);
    expect(result.fiStatus.reason).not.toMatch(/guaranteed/);
  });

  it("reports already-covered for the projected Freedom Age", () => {
    expect(result.projectedFreedomAge.age).toBe(40);
    expect(result.projectedFreedomAge.status).toBe("already-covered");
  });
});

describe("scenario D: zero income, assets and passive income sufficient → not penalised", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      currentAge: 55,
      targetFreedomAge: 60,
      annualIncomeAfterTax: 0,
      annualCurrentExpenses: 100_000,
      annualRetirementExpenses: 100_000,
      annualEssentialExpenses: 72_000,
      cash: 300_000,
      etfs: 2_600_000,
      sustainableDividends: 80_000,
      bankInterest: 30_000,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("does not penalise zero income: accumulation is not-applicable, not zero", () => {
    const acc = dimension(result, "accumulation");
    expect(acc.status).toBe("not-applicable");
    expect(acc.completeness).toBe("not-applicable");
    expect(acc.score).toBeNull();
    expect(acc.contribution).toBe(0);
  });

  it("assesses FI by assets and passive income, not by income", () => {
    // Freedom Number 100,000 / 0.04 = 2,500,000; assets 2,900,000.
    expect(result.freedomNumber.value).toBe(2_500_000);
    expect(result.fiStatus.freedomRatio).toBeCloseTo(1.16, 2);
    expect(result.fiStatus.status).toBe("achieved");
    expect(dimension(result, "passive-income").score).toBe(100);
  });

  it("is definitive: accumulation not-applicable does not block it, and the 10% is not redistributed", () => {
    expect(result.score.definitive).toBe(true);
    expect(result.score.completeness.requiredDimensions).toEqual([
      "financial-progress",
      "passive-income",
      "resilience",
      "flexibility",
    ]);
    expect(
      result.score.completeness.supplementaryIncompleteDimensions,
    ).toEqual(["accumulation"]);
    // 35 + 25 + 20 + 0 (N/A) + 10 = 90 — the missing 10% caps the
    // score instead of being re-weighted onto the other dimensions.
    expect(result.score.total).toBe(90);
  });
});

describe("scenario E: zero surplus, assets sufficient → FI does not need positive savings", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      annualIncomeAfterTax: 168_000,
      annualCurrentExpenses: 168_000,
      annualRetirementExpenses: 168_000,
      annualEssentialExpenses: 120_000,
      cash: 5_000_000,
      otherMarketableSecurities: 0,
      bankInterest: 0,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("has a zero savings rate and a zero accumulation score — complete, not missing", () => {
    expect(result.savingsRate).toBe(0);
    expect(result.flow.monthlySurplus).toBe(0);
    expect(result.flow.annualSurplus).toBe(0);
    const acc = dimension(result, "accumulation");
    expect(acc.status).toBe("complete");
    expect(acc.score).toBe(0);
  });

  it("may still achieve FI from assets alone", () => {
    expect(result.fiStatus.status).toBe("achieved");
    expect(result.fiStatus.freedomRatio).toBeCloseTo(1.1905, 3);
  });

  it("is definitive with all five dimensions complete", () => {
    expect(result.score.definitive).toBe(true);
    expect(result.score.completeness.missingRequiredDimensions).toEqual(
      [],
    );
    // 35 (FP 100) + 0 (PI 0) + 20 (Res 100) + 0 (Acc 0) + 0 (Flex 0) = 55.
    expect(result.score.total).toBe(55);
  });
});

describe("MISSING is never zero", () => {
  it("a missing asset balance must not produce the same result as an explicit zero asset balance", () => {
    const missing = calculateFreedomScoreV2(abcInputs());
    const explicitZero = calculateFreedomScoreV2(
      abcInputs({
        cash: 0,
        savings: 0,
        fixedDeposits: 0,
        otherLiquidDeposits: 0,
        sgStocks: 0,
        overseasStocks: 0,
        etfs: 0,
        reits: 0,
        bonds: 0,
        unitTrusts: 0,
        otherMarketableSecurities: 0,
      }),
    );
    // Missing: no accessible capital at all, no FI verdict, no age.
    expect(missing.accessibleInvestableAssets).toBeNull();
    expect(missing.fiStatus.status).toBe("insufficient-information");
    expect(missing.projectedFreedomAge.age).toBeNull();
    expect(missing.projectedFreedomAge.reason).toBe(
      PROJECTED_AGE_MISSING_CAPITAL_MESSAGE,
    );
    expect(dimension(missing, "financial-progress").status).toBe(
      "provisional",
    );
    // Explicit zero: a real answer — zero capital, Building, FP 0
    // complete, and a projected age simulated from zero capital.
    expect(explicitZero.accessibleInvestableAssets).toBe(0);
    expect(explicitZero.fiStatus.status).toBe("building");
    expect(explicitZero.fiStatus.freedomRatio).toBe(0);
    expect(dimension(explicitZero, "financial-progress").status).toBe(
      "complete",
    );
    expect(dimension(explicitZero, "financial-progress").score).toBe(0);
    expect(explicitZero.projectedFreedomAge.age).not.toBeNull();
    expect(explicitZero.projectedFreedomAge.status).toBe("projected");
  });

  it("a missing monthly investment contribution is not a zero contribution", () => {
    const missing = calculateFreedomScoreV2(abcInputs());
    expect(missing.flow.monthlyInvestmentContribution).toBeNull();
    expect(missing.flow.contributionMismatch.status).toBe("not-provided");
    // The simulation falls back to the derived annual net investment
    // (S$168,000 a year) only when the contribution is missing.
    expect(
      missing.projectedFreedomAge.assumptions.annualNetInvestmentAtStart,
    ).toBe(168_000);
    const zero = calculateFreedomScoreV2(
      abcInputs({ monthlyInvestmentContribution: 0 }),
    );
    expect(zero.flow.monthlyInvestmentContribution).toBe(0);
    expect(zero.flow.contributionMismatch.status).toBe(
      "part-of-surplus-not-invested",
    );
    expect(
      zero.projectedFreedomAge.assumptions.annualNetInvestmentAtStart,
    ).toBe(0);
    // Investing nothing each year: the gap never closes.
    expect(zero.projectedFreedomAge.age).toBeNull();
  });
});

describe("contribution vs surplus mismatch", () => {
  it("flags investing more than the surplus", () => {
    const result = calculateFreedomScoreV2(
      abcInputs({ monthlyInvestmentContribution: 20_000 }),
    );
    expect(result.flow.monthlySurplus).toBe(14_000);
    const mismatch = result.flow.contributionMismatch;
    expect(mismatch.status).toBe("investing-more-than-surplus");
    expect(mismatch.monthlyDifference).toBe(6_000);
    expect(mismatch.explanation).toMatch(/more than the surplus/);
  });

  it("flags part of the surplus not invested", () => {
    const result = calculateFreedomScoreV2(
      abcInputs({ monthlyInvestmentContribution: 5_000 }),
    );
    const mismatch = result.flow.contributionMismatch;
    expect(mismatch.status).toBe("part-of-surplus-not-invested");
    expect(mismatch.monthlyDifference).toBe(-9_000);
    expect(mismatch.explanation).toMatch(/not invested/);
  });

  it("reports a match when the contribution equals the surplus", () => {
    const result = calculateFreedomScoreV2(
      abcInputs({ monthlyInvestmentContribution: 14_000 }),
    );
    expect(result.flow.contributionMismatch.status).toBe("match");
    expect(result.flow.contributionMismatch.monthlyDifference).toBe(0);
  });

  it("is not comparable when income or expenses are missing", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        annualRetirementExpenses: 168_000,
        monthlyInvestmentContribution: 5_000,
      }),
    );
    expect(result.flow.contributionMismatch.status).toBe("not-comparable");
    expect(result.flow.contributionMismatch.monthlyDifference).toBeNull();
  });
});

describe("projected Freedom Age uses the contribution, not the surplus", () => {
  // Assets S$100,000, Freedom Number S$4,200,000, real return 3%.
  // Surplus-derived flow would be S$168,000 a year; a S$5,000/month
  // contribution is only S$60,000 a year, so the projection must be
  // later — and a contribution equal to the surplus must match the
  // no-contribution fallback exactly.
  const withSmallContribution = calculateFreedomScoreV2(
    abcInputs({ cash: 100_000, monthlyInvestmentContribution: 5_000 }),
  );
  const withFullContribution = calculateFreedomScoreV2(
    abcInputs({ cash: 100_000, monthlyInvestmentContribution: 14_000 }),
  );
  const withoutContribution = calculateFreedomScoreV2(
    abcInputs({ cash: 100_000, otherMarketableSecurities: 0 }),
  );

  it("projects later when the stated contribution is smaller than the surplus", () => {
    expect(withSmallContribution.projectedFreedomAge.age).not.toBeNull();
    expect(withFullContribution.projectedFreedomAge.age).not.toBeNull();
    expect(withSmallContribution.projectedFreedomAge.age).toBeGreaterThan(
      withFullContribution.projectedFreedomAge.age as number,
    );
  });

  it("matches the derived fallback when the contribution equals the surplus", () => {
    expect(withFullContribution.projectedFreedomAge.age).toBe(
      withoutContribution.projectedFreedomAge.age,
    );
  });

  it("records the contribution actually used in the projection assumptions", () => {
    expect(
      withSmallContribution.projectedFreedomAge.assumptions
        .monthlyInvestmentContribution,
    ).toBe(5_000);
    expect(
      withSmallContribution.projectedFreedomAge.assumptions
        .annualNetInvestmentAtStart,
    ).toBe(60_000);
  });
});

describe("FI status thresholds", () => {
  it("uses Freedom Ratio ≥ 0.5 for Approaching and below for Building", () => {
    expect(FI_APPROACHING_THRESHOLD).toBe(0.5);
    // Exactly half the Freedom Number: 2,100,000 / 4,200,000 = 0.5.
    const half = calculateFreedomScoreV2(abcInputs({ cash: 2_100_000 }));
    expect(half.fiStatus.freedomRatio).toBeCloseTo(0.5, 10);
    expect(half.fiStatus.status).toBe("approaching");
    // Just below half: Building.
    const belowHalf = calculateFreedomScoreV2(
      abcInputs({ cash: 2_099_999 }),
    );
    expect(belowHalf.fiStatus.status).toBe("building");
    // Just below the Freedom Number: still Approaching, not Achieved.
    const almost = calculateFreedomScoreV2(
      abcInputs({ cash: 4_199_999 }),
    );
    expect(almost.fiStatus.status).toBe("approaching");
  });

  it("is Insufficient Information when retirement expenses are missing, even with assets", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        annualIncomeAfterTax: 336_000,
        annualCurrentExpenses: 168_000,
        cash: 5_000_000,
      }),
    );
    expect(result.fiStatus.status).toBe("insufficient-information");
    expect(result.fiStatus.freedomRatio).toBeNull();
  });
});

describe("score completeness and weights", () => {
  it("component contributions still sum to the total when complete", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        annualIncomeAfterTax: 168_000,
        annualCurrentExpenses: 168_000,
        annualRetirementExpenses: 168_000,
        annualEssentialExpenses: 120_000,
        cash: 5_000_000,
        otherMarketableSecurities: 0,
        bankInterest: 0,
        scenarioIncomes: { "complete-retirement": 0 },
      }),
    );
    expect(result.score.definitive).toBe(true);
    const sum = result.dimensions.reduce((s, d) => s + d.contribution, 0);
    expect(Math.round(sum)).toBe(result.score.total);
    // 35 + 0 + 20 + 0 + 0 = 55.
    expect(
      Object.fromEntries(
        result.dimensions.map((d) => [d.id, d.contribution]),
      ),
    ).toEqual({
      "financial-progress": 35,
      "passive-income": 0,
      resilience: 20,
      accumulation: 0,
      flexibility: 0,
    });
  });

  it("weights are never redistributed: a missing dimension contributes 0 and the total is flagged provisional", () => {
    const result = calculateFreedomScoreV2(abcInputs());
    const fp = dimension(result, "financial-progress");
    expect(fp.score).toBeNull();
    expect(fp.contribution).toBe(0);
    expect(fp.weight).toBe(0.35);
    // The 35% is not re-weighted onto accumulation: the total is just
    // accumulation's 100 × 10% = 10, and it is provisional.
    expect(result.score.total).toBe(10);
    expect(result.score.provisional).toBe(true);
    expect(result.score.definitive).toBe(false);
    const sum = result.dimensions.reduce((s, d) => s + d.contribution, 0);
    expect(Math.round(sum)).toBe(result.score.total);
  });
});

describe("hero mapping returns the missing-asset states", () => {
  it("passes MISSING for every asset/capital input it does not ask about", () => {
    const result = heroResultV2(60_000, 35, 3_000);
    expect(result.accessibleInvestableAssets).toBeNull();
    expect(result.liquidAssets).toBeNull();
    expect(result.listedInvestments).toBeNull();
    expect(result.cpf.total).toBeNull();
    expect(result.passiveIncome.sustainablePassiveIncome).toBeNull();
    // Monthly savings is the monthly investment contribution.
    expect(result.flow.monthlyInvestmentContribution).toBe(3_000);
    // …and it matches the derived surplus, so there is no mismatch.
    expect(result.flow.monthlySurplus).toBe(3_000);
    expect(result.flow.contributionMismatch.status).toBe("match");
  });

  it("returns a provisional score, Insufficient Information, and an uncalculable projected age", () => {
    const result = heroResultV2(60_000, 35, 3_000);
    // Only accumulation is calculable: 37.5% savings rate → 75 × 10%.
    expect(result.score.total).toBe(8);
    expect(result.score.provisional).toBe(true);
    expect(result.score.definitive).toBe(false);
    expect(result.fiStatus.status).toBe("insufficient-information");
    expect(result.projectedFreedomAge.age).toBeNull();
    expect(result.projectedFreedomAge.reason).toBe(
      PROJECTED_AGE_MISSING_CAPITAL_MESSAGE,
    );
    // The Freedom Number is still calculable from the spending asked.
    expect(result.freedomNumber.value).toBe(1_500_000);
  });

  it("snapshot agrees with the full engine result", () => {
    const snap = heroSnapshot(60_000, 35, 3_000);
    const direct = heroResultV2(60_000, 35, 3_000);
    expect(snap.score).toBe(direct.score.total);
    expect(snap.freedomNumber).toBe(direct.freedomNumber.value);
    expect(snap.freedomAge).toBe(direct.projectedFreedomAge.age);
    expect(snap.freedomAge).toBeNull();
  });
});

describe("completeness percentage", () => {
  it("is 25% in scenario A: only accumulation of the four required dimensions is complete", () => {
    const result = calculateFreedomScoreV2(abcInputs());
    expect(result.score.completeness.requiredDimensions).toEqual([
      "financial-progress",
      "passive-income",
      "resilience",
      "accumulation",
    ]);
    expect(result.score.completeness.completenessPercent).toBe(25);
    expect(result.score.definitive).toBe(false);
  });

  it("is 75% in scenario B: passive income is the only missing required dimension", () => {
    const result = calculateFreedomScoreV2(abcInputs({ cash: 100_000, otherMarketableSecurities: 0 }));
    expect(result.score.completeness.missingRequiredDimensions).toEqual([
      "passive-income",
    ]);
    expect(result.score.completeness.completenessPercent).toBe(75);
    expect(result.score.definitive).toBe(false);
  });

  it("is 100% in scenario D: zero income does not block it and the total still caps at 90", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 55,
        targetFreedomAge: 60,
        annualIncomeAfterTax: 0,
        annualCurrentExpenses: 100_000,
        annualRetirementExpenses: 100_000,
        annualEssentialExpenses: 72_000,
        cash: 300_000,
        etfs: 2_600_000,
        sustainableDividends: 80_000,
        bankInterest: 30_000,
        scenarioIncomes: { "complete-retirement": 0 },
      }),
    );
    expect(result.score.completeness.requiredDimensions).toEqual([
      "financial-progress",
      "passive-income",
      "resilience",
      "flexibility",
    ]);
    expect(result.score.completeness.completenessPercent).toBe(100);
    expect(result.score.definitive).toBe(true);
    expect(result.score.total).toBe(90);
  });

  it("is 100% in scenario E: all five dimensions complete", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        annualIncomeAfterTax: 168_000,
        annualCurrentExpenses: 168_000,
        annualRetirementExpenses: 168_000,
        annualEssentialExpenses: 120_000,
        cash: 5_000_000,
        otherMarketableSecurities: 0,
        bankInterest: 0,
        scenarioIncomes: { "complete-retirement": 0 },
      }),
    );
    expect(result.score.completeness.requiredDimensions).toEqual([
      "financial-progress",
      "passive-income",
      "resilience",
      "accumulation",
      "flexibility",
    ]);
    expect(result.score.completeness.completenessPercent).toBe(100);
    expect(result.score.definitive).toBe(true);
  });

  it("counts flexibility as required once scenario income is provided", () => {
    // Scenario A inputs plus a provided scenario income: flexibility
    // becomes a fifth required dimension, so the same single complete
    // dimension (accumulation) is 1 of 5, not 1 of 4.
    const result = calculateFreedomScoreV2(
      abcInputs({ scenarioIncomes: { "complete-retirement": 0 } }),
    );
    expect(result.score.completeness.requiredDimensions).toEqual([
      "financial-progress",
      "passive-income",
      "resilience",
      "accumulation",
      "flexibility",
    ]);
    expect(result.score.completeness.completenessPercent).toBe(20);
    expect(result.score.definitive).toBe(false);
  });
});
