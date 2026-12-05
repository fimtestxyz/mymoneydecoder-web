/**
 * Freedom Score Transparency — parity, component-sum and strongest tests.
 *
 * (i) Hero vs full calculator: the hero mapping (lib/hero-freedom-score.ts)
 * fed into calculateFreedomScoreV2 must give the identical score, Freedom
 * Number and projected age as the engine run directly on the same inputs.
 * (ii) Component sum: ROUND(Σ dimension score × weight) equals the overall
 * score — including with a provisional (null) dimension and with
 * accumulation not-applicable (zero income).
 * (iii) First-load example: the hero's first-load figures for the defaults
 * equal the v2 engine's output for those defaults — no hardcoded scores.
 * (iv) Strongest dimension: the engine returns the highest-scoring
 * complete dimension alongside `weakest`.
 */
import { describe, expect, it } from "vitest";
import {
  calculateFreedomScoreV2,
  type FreedomScoreV2Inputs,
} from "./freedom-score-v2";
import {
  HERO_MINI_DEFAULTS,
  heroInputsForV2,
  heroResultV2,
  heroSnapshot,
} from "./hero-freedom-score";

function componentSum(result: ReturnType<typeof calculateFreedomScoreV2>) {
  return Math.round(
    result.dimensions.reduce((sum, d) => sum + (d.score ?? 0) * d.weight, 0),
  );
}

describe("hero vs full calculator parity", () => {
  it("hero mapping gives the same score, Freedom Number and projected age as the engine", () => {
    const cases = [
      // defaults: S$5,000/mo spending, age 35, S$3,000/mo savings
      { spending: 5_000, age: 35, savings: 3_000 },
      { spending: 8_000, age: 40, savings: 5_000 },
      { spending: 2_000, age: 25, savings: 0 },
      { spending: 20_000, age: 54, savings: 12_000 },
    ];
    for (const c of cases) {
      const inputs = heroInputsForV2(c.spending * 12, c.age, c.savings);
      const direct = calculateFreedomScoreV2(inputs);
      const snap = heroSnapshot(c.spending * 12, c.age, c.savings);
      expect(snap.score).toBe(direct.score.total);
      expect(snap.freedomNumber).toBe(direct.freedomNumber.value);
      expect(snap.freedomAge).toBe(direct.projectedFreedomAge.age);
    }
  });

  it("first-load example equals the v2 engine output for the defaults (provisional 8 / S$1,500,000 / no projected age)", () => {
    // Calc-fix (2026-12-05): the hero no longer fabricates a S$500,000
    // asset balance or zero balances for inputs it never asks about,
    // so the first-load figures changed legitimately: only
    // Accumulation is calculable (37.5% savings rate → 75 × 10% = 8),
    // the FI status is Insufficient Information and there is no
    // projected Freedom Age until assets are provided.
    const snap = heroSnapshot(
      HERO_MINI_DEFAULTS.monthlySpending * 12,
      HERO_MINI_DEFAULTS.currentAge,
      HERO_MINI_DEFAULTS.monthlySavings,
    );
    expect(snap.score).toBe(8);
    expect(snap.freedomNumber).toBe(1_500_000);
    expect(snap.freedomAge).toBeNull();
    // …and the full engine agrees with the snapshot, not just the constants.
    const direct = heroResultV2(
      HERO_MINI_DEFAULTS.monthlySpending * 12,
      HERO_MINI_DEFAULTS.currentAge,
      HERO_MINI_DEFAULTS.monthlySavings,
    );
    expect(snap.score).toBe(direct.score.total);
    expect(direct.score.band.label).toBe("Early Financial Journey");
    expect(direct.score.provisional).toBe(true);
    expect(direct.score.definitive).toBe(false);
    expect(direct.fiStatus.status).toBe("insufficient-information");
    expect(
      direct.dimensions.filter((d) => d.status === "complete").map((d) => d.id),
    ).toEqual(["accumulation"]);
  });

  it("hero defaults document the five mapping defaults", () => {
    const inputs = heroInputsForV2(60_000, 35, 3_000);
    // Retirement = essential = current spending.
    expect(inputs.annualRetirementExpenses).toBe(60_000);
    expect(inputs.annualEssentialExpenses).toBe(60_000);
    expect(inputs.annualCurrentExpenses).toBe(60_000);
    // Calc-fix: no asset balance is fabricated — every asset, CPF,
    // debt and passive-income input the hero never asks about is
    // MISSING (null), not zero and not a S$500,000 lump sum.
    expect(inputs.cash).toBeNull();
    expect(inputs.etfs).toBeNull();
    expect(inputs.cpf.oa).toBeNull();
    expect(inputs.bankInterest).toBeNull();
    expect(inputs.otherLiabilities).toBeNull();
    expect(inputs.monthlyDebtPayments).toBeNull();
    // Monthly savings is the monthly investment contribution.
    expect(inputs.monthlyInvestmentContribution).toBe(3_000);
    // Withdrawal rate 4%.
    expect(inputs.withdrawalRate).toBe(0.04);
    // Real return ≈ 2.91% (6% nominal less 3% inflation).
    expect(inputs.realReturnBeforeFreedom).toBeCloseTo(0.029126, 5);
    // No scenario income is provided, so Flexibility is provisional.
    expect(inputs.selectedScenario).toBe("complete-retirement");
    expect(inputs.scenarioIncomes["complete-retirement"]).toBeUndefined();
  });
});

describe("component sum equals the overall score", () => {
  it("sums to the total for the hero defaults (only accumulation calculable)", () => {
    const result = heroResultV2(60_000, 35, 3_000);
    expect(componentSum(result)).toBe(result.score.total);
    // 75 × 0.10 = 7.5 → 8; every other dimension is provisional (null).
    const contributions = Object.fromEntries(
      result.dimensions.map((d) => [d.id, (d.score ?? 0) * d.weight]),
    );
    expect(contributions["financial-progress"]).toBe(0);
    expect(contributions["accumulation"]).toBeCloseTo(7.5, 1);
    expect(result.score.total).toBe(8);
  });

  it("sums to the total with a provisional (null) dimension contributing 0", () => {
    const inputs: FreedomScoreV2Inputs = {
      ...heroInputsForV2(60_000, 35, 3_000),
      // No liquid assets or listed investments provided → Financial
      // Progress provisional (null), everything else complete.
      cash: null,
      savings: null,
      fixedDeposits: null,
      otherLiquidDeposits: null,
      etfs: null,
    };
    const result = calculateFreedomScoreV2(inputs);
    const fp = result.dimensions.find((d) => d.id === "financial-progress");
    expect(fp?.score).toBeNull();
    expect(fp?.status).toBe("provisional");
    expect(result.score.provisional).toBe(true);
    expect(componentSum(result)).toBe(result.score.total);
  });

  it("sums to the total with accumulation not-applicable (zero income, fully-covered retiree caps at 90)", () => {
    const inputs: FreedomScoreV2Inputs = {
      ...heroInputsForV2(60_000, 50, 0),
      annualIncomeAfterTax: 0,
      annualCurrentExpenses: 60_000,
      // Fully covered: accessible capital far above the Freedom Number,
      // passive income covering all spending, 12+ months of reserves.
      // Scenario income is supplied explicitly here: the hero mapping
      // no longer provides it (calc-fix), so this test states its own
      // premise instead of inheriting it from the hero.
      scenarioIncomes: { "complete-retirement": 0 },
      cash: 60_000,
      savings: 60_000,
      fixedDeposits: 60_000,
      otherLiquidDeposits: 60_000,
      etfs: 2_000_000,
      bankInterest: 60_000,
    };
    const result = calculateFreedomScoreV2(inputs);
    const acc = result.dimensions.find((d) => d.id === "accumulation");
    expect(acc?.status).toBe("not-applicable");
    expect(acc?.score).toBeNull();
    expect(result.score.total).toBe(90);
    expect(componentSum(result)).toBe(result.score.total);
  });
});

describe("strongest dimension", () => {
  it("returns the highest-scoring complete dimension alongside weakest", () => {
    const result = heroResultV2(60_000, 35, 3_000);
    // Calc-fix: only Accumulation is calculable for the hero defaults,
    // so it is both the strongest and the weakest complete dimension.
    expect(result.score.strongest?.id).toBe("accumulation");
    expect(result.score.strongest?.score).toBeCloseTo(75, 5);
    expect(result.score.weakest?.id).toBe("accumulation");
    expect(result.score.weakest?.score).toBeCloseTo(75, 5);
  });

  it("is null when no dimension is calculable", () => {
    const inputs: FreedomScoreV2Inputs = {
      ...heroInputsForV2(60_000, 35, 3_000),
      annualRetirementExpenses: null,
      annualEssentialExpenses: null,
      annualCurrentExpenses: null,
      annualIncomeAfterTax: null,
      cash: null,
      savings: null,
      fixedDeposits: null,
      otherLiquidDeposits: null,
      etfs: null,
      bankInterest: null,
      bondInterest: null,
      sustainableDividends: null,
      sustainableReitDistributions: null,
      otherRecurringPassiveIncome: null,
      scenarioIncomes: {},
    };
    const result = calculateFreedomScoreV2(inputs);
    expect(result.score.strongest).toBeNull();
    expect(result.score.weakest).toBeNull();
  });
});
