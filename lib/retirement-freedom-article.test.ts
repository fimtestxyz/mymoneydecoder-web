import { describe, expect, it } from "vitest";
import {
  HOUSEHOLD_SCENARIOS,
  INFLATION_AGES,
  SINGAPORE_BENCHMARKS,
  freedomGap,
  incomeCoveragePercent,
  inflatedMonthlySpending,
} from "./retirement-freedom-article";

describe("retirement freedom article scenarios", () => {
  it("keeps the four illustrative households and their exact Freedom Gaps", () => {
    expect(
      HOUSEHOLD_SCENARIOS.map((household) => [
        household.id,
        household.housing,
        household.investableAssets,
        household.monthlySpending,
        household.monthlyInvestmentIncome,
        freedomGap(
          household.monthlySpending,
          household.monthlyInvestmentIncome,
        ),
      ]),
    ).toEqual([
      ["A", "Fully paid HDB", 1_500_000, 4_000, 3_500, 500],
      ["B", "Fully paid private home", 2_000_000, 6_000, 5_000, 1_000],
      ["C", "Private home with mortgage", 3_000_000, 12_000, 7_000, 5_000],
      ["D", "Fully paid private home", 3_000_000, 10_000, 8_000, 2_000],
    ]);
  });

  it("calculates the Freedom Gap example as 87.5% covered and 12.5% remaining", () => {
    expect(freedomGap(8_000, 7_000)).toBe(1_000);
    expect(incomeCoveragePercent(8_000, 7_000)).toBe(87.5);
    expect(100 - incomeCoveragePercent(8_000, 7_000)).toBe(12.5);
  });

  it("matches the brief's hypothetical 3% inflation values", () => {
    expect(INFLATION_AGES.map((age) => inflatedMonthlySpending(age, 0.03))).toEqual([
      10_000, 13_439, 18_061, 24_273, 32_620, 43_839,
    ]);
  });

  it("computes the 2% and 4% alternatives from the same S$10,000 at age 45", () => {
    expect(inflatedMonthlySpending(65, 0.02)).toBe(14_859);
    expect(inflatedMonthlySpending(65, 0.04)).toBe(21_911);
    expect(inflatedMonthlySpending(95, 0.02)).toBe(26_916);
    expect(inflatedMonthlySpending(95, 0.04)).toBe(71_067);
  });
  it("keeps the verified Singapore benchmarks exact", () => {
    expect(SINGAPORE_BENCHMARKS.residentHouseholdMonthlySpend).toBe(5_931);
    expect(SINGAPORE_BENCHMARKS.retireeHouseholdMonthlySpend).toBe(2_349);
    expect(
      SINGAPORE_BENCHMARKS.spendShares.reduce((sum, item) => sum + item.percent, 0),
    ).toBeCloseTo(63.2);
    expect(
      SINGAPORE_BENCHMARKS.retireePerMemberByDwelling.map((item) => item.amount),
    ).toEqual([892.7, 1_058.3, 1_159.1, 1_464, 2_444.2, 2_840.3]);
    expect(
      SINGAPORE_BENCHMARKS.cpfTurning55In2026.map((item) => [
        item.sum,
        item.monthlyPayoutFrom65,
      ]),
    ).toEqual([
      [110_200, 950],
      [220_400, 1_780],
      [440_800, 3_440],
    ]);
    expect(SINGAPORE_BENCHMARKS.lifeExpectancyAt65).toBe(86.6);
  });
});
