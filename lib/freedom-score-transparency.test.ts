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

  it("first-load example equals the v2 engine output for the defaults (19 / S$1,500,000 / 51)", () => {
    const snap = heroSnapshot(
      HERO_MINI_DEFAULTS.monthlySpending * 12,
      HERO_MINI_DEFAULTS.currentAge,
      HERO_MINI_DEFAULTS.monthlySavings,
    );
    expect(snap.score).toBe(19);
    expect(snap.freedomNumber).toBe(1_500_000);
    expect(snap.freedomAge).toBe(51);
    // …and the full engine agrees with the snapshot, not just the constants.
    const direct = heroResultV2(
      HERO_MINI_DEFAULTS.monthlySpending * 12,
      HERO_MINI_DEFAULTS.currentAge,
      HERO_MINI_DEFAULTS.monthlySavings,
    );
    expect(snap.score).toBe(direct.score.total);
    expect(direct.score.band.label).toBe("Early Financial Journey");
    expect(direct.dimensions.every((d) => d.status === "complete")).toBe(
      true,
    );
  });

  it("hero defaults document the five mapping defaults", () => {
    const inputs = heroInputsForV2(60_000, 35, 3_000);
    // Retirement = essential = current spending.
    expect(inputs.annualRetirementExpenses).toBe(60_000);
    expect(inputs.annualEssentialExpenses).toBe(60_000);
    expect(inputs.annualCurrentExpenses).toBe(60_000);
    // S$500,000 lump assigned to the ETFs bucket, display-only.
    expect(inputs.etfs).toBe(500_000);
    // Withdrawal rate 4%.
    expect(inputs.withdrawalRate).toBe(0.04);
    // Real return ≈ 2.91% (6% nominal less 3% inflation).
    expect(inputs.realReturnBeforeFreedom).toBeCloseTo(0.029126, 5);
    // Complete-retirement scenario, S$0.
    expect(inputs.selectedScenario).toBe("complete-retirement");
    expect(inputs.scenarioIncomes["complete-retirement"]).toBe(0);
  });
});

describe("component sum equals the overall score", () => {
  it("sums to the total for the hero defaults (all dimensions complete)", () => {
    const result = heroResultV2(60_000, 35, 3_000);
    expect(componentSum(result)).toBe(result.score.total);
    // 33.33 × 0.35 + 0 × 0.25 + 0 × 0.20 + 75 × 0.10 + 0 × 0.10 = 19.17 → 19
    const contributions = Object.fromEntries(
      result.dimensions.map((d) => [d.id, (d.score ?? 0) * d.weight]),
    );
    expect(contributions["financial-progress"]).toBeCloseTo(11.67, 1);
    expect(contributions["accumulation"]).toBeCloseTo(7.5, 1);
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
    // Accumulation 75 is the highest; Passive Income 0 the lowest.
    expect(result.score.strongest?.id).toBe("accumulation");
    expect(result.score.strongest?.score).toBeCloseTo(75, 5);
    expect(result.score.weakest?.id).toBe("passive-income");
    expect(result.score.weakest?.score).toBe(0);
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
