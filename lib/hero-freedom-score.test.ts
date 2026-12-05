/**
 * Surplus definition at the engine boundary (§5).
 *
 * The Quick Freedom Estimate asks for "Monthly surplus available for
 * saving and investing (S$/month)": estimated monthly take-home
 * income remaining after current expenses, before investment
 * contributions. The hero mapping (lib/hero-freedom-score.ts) treats
 * that figure as the whole monthly surplus AND as the monthly
 * investment contribution: annual income is derived as spending +
 * surplus, so contribution and surplus match exactly and there is no
 * mismatch to report. These tests prove that arithmetic at the
 * boundary, and show what a different ("naive savings") reading
 * would do instead.
 */
import { describe, expect, it } from "vitest";
import {
  heroInputsForV2,
  heroResultV2,
} from "./hero-freedom-score";
import { calculateFreedomScoreV2 } from "./freedom-score-v2";

describe("quick-estimate surplus definition", () => {
  it("spending + surplus = take-home income at the engine boundary", () => {
    const monthlySpending = 5_000;
    const monthlySurplus = 3_000;
    const currentAge = 35;

    const inputs = heroInputsForV2(
      monthlySpending * 12,
      currentAge,
      monthlySurplus,
    );
    // Annual income is derived as spending + surplus.
    expect(inputs.annualIncomeAfterTax).toBe(
      (monthlySpending + monthlySurplus) * 12,
    );
    // The surplus is passed through as the monthly investment
    // contribution — the whole surplus is invested.
    expect(inputs.monthlyInvestmentContribution).toBe(monthlySurplus);
  });

  it("the estimate's flow shows the surplus with no contribution mismatch", () => {
    const result = heroResultV2(5_000 * 12, 35, 3_000);
    expect(result.flow.monthlySurplus).toBe(3_000);
    expect(result.flow.monthlyInvestmentContribution).toBe(3_000);
    expect(result.flow.contributionMismatch.status).toBe("match");
    expect(result.flow.contributionMismatch.monthlyDifference).toBe(0);
  });

  it("the estimate is always provisional: assets and passive income are not assessed", () => {
    const result = heroResultV2(5_000 * 12, 35, 3_000);
    expect(result.score.provisional).toBe(true);
    expect(result.score.definitive).toBe(false);
    expect(result.score.total).toBe(8);
    expect(result.freedomNumber.value).toBe(1_500_000);
    // No assets were provided, so no projected age can be computed.
    expect(result.projectedFreedomAge.age).toBeNull();
  });

  it("a naive 'savings' reading — investing only part of the surplus — is a mismatch, not the mapping", () => {
    // Same household (S$5,000 spending, S$8,000 take-home, S$3,000
    // surplus) but only S$1,000 a month actually invested: the
    // engine reports part of the surplus not invested. The hero
    // mapping never produces this state, because it passes the whole
    // surplus as the contribution.
    const inputs = {
      ...heroInputsForV2(5_000 * 12, 35, 1_000),
      annualIncomeAfterTax: 8_000 * 12,
    };
    const result = calculateFreedomScoreV2(inputs);
    expect(result.flow.monthlySurplus).toBe(3_000);
    expect(result.flow.monthlyInvestmentContribution).toBe(1_000);
    expect(result.flow.contributionMismatch.status).toBe(
      "part-of-surplus-not-invested",
    );
    expect(result.flow.contributionMismatch.monthlyDifference).toBe(-2_000);
  });
});
