import { describe, expect, it } from "vitest";
import {
  RESIDENT_TAX_BANDS,
  SRS_ILLUSTRATIVE_RETURN,
  SRS_LIMITS,
  SRS_PRESCRIBED_AGE,
  SRS_RELIEF_CAP,
  marginalRateAt,
  srsDecision,
  taxOnChargeableIncome,
  type SrsInputs,
} from "./srs-calculator";

/**
 * Audit sample inputs (audit §4, hand-verified): IRAS bands
 * YA2024+, caps S$15,300 citizen/PR and S$35,700 foreigner,
 * S$80,000 relief cap, prescribed age 64, 50% taxable withdrawals,
 * 5% early penalty. Tax on S$100,000 = S$5,650.
 */
function inputs(overrides: Partial<SrsInputs> = {}): SrsInputs {
  return {
    age: 40,
    status: "citizenPR",
    annualIncome: 120_000,
    chargeableIncome: 100_000,
    existingReliefs: 0,
    contribution: 15_300,
    targetFireAge: 50,
    monthlyExpenses: 5_000,
    investableAssets: 500_000,
    ...overrides,
  };
}

describe("constants (IRAS-verified fact sheet)", () => {
  it("carries the caps, prescribed age and illustrative return", () => {
    expect(SRS_LIMITS.citizenPR).toBe(15_300);
    expect(SRS_LIMITS.foreigner).toBe(35_700);
    expect(SRS_RELIEF_CAP).toBe(80_000);
    expect(SRS_PRESCRIBED_AGE).toBe(64);
    expect(SRS_ILLUSTRATIVE_RETURN).toBe(0.05);
    expect(RESIDENT_TAX_BANDS[0]).toEqual({ upTo: 20_000, rate: 0 });
    expect(RESIDENT_TAX_BANDS[RESIDENT_TAX_BANDS.length - 1]).toEqual({
      upTo: Number.POSITIVE_INFINITY,
      rate: 0.24,
    });
  });
});

describe("taxOnChargeableIncome (full rate table, never marginal x relief)", () => {
  it("matches the IRAS cross-check: tax on S$100,000 is S$5,650", () => {
    // 10,000 x 2% + 10,000 x 3.5% + 40,000 x 7% + 20,000 x 11.5%
    // = 200 + 350 + 2,800 + 2,300 = S$5,650.
    expect(taxOnChargeableIncome(100_000)).toBe(5_650);
  });

  it("sums each band exactly", () => {
    expect(taxOnChargeableIncome(0)).toBe(0);
    expect(taxOnChargeableIncome(20_000)).toBe(0);
    // 20,000–30,000 at 2%: 10,000 x 2% = S$200.
    expect(taxOnChargeableIncome(30_000)).toBe(200);
    // Full table to S$320,000: 200 + 350 + 2,800 + 4,600 + 6,000
    // + 7,200 + 7,600 + 7,800 + 8,000 = S$44,550.
    expect(taxOnChargeableIncome(320_000)).toBe(44_550);
  });

  it("clamps negative chargeable income to zero", () => {
    expect(taxOnChargeableIncome(-5_000)).toBe(0);
  });
});

describe("marginalRateAt", () => {
  it("returns the rate on the next dollar", () => {
    expect(marginalRateAt(0)).toBe(0);
    expect(marginalRateAt(20_000)).toBe(0.02);
    expect(marginalRateAt(100_000)).toBe(0.115);
    expect(marginalRateAt(200_000)).toBe(0.19);
    expect(marginalRateAt(500_000)).toBe(0.23);
    expect(marginalRateAt(1_000_000)).toBe(0.24);
  });
});

describe("srsDecision — the audit sample", () => {
  it("saves S$1,759.50 at 11.5% on the full S$15,300", () => {
    const result = srsDecision(inputs());
    // Tax-with vs tax-without on the full table:
    // 5,650 − 3,890.50 = S$1,759.50 (not 15,300 x 11.5% by
    // coincidence — the whole contribution sits in the 11.5% band).
    expect(result.taxWithoutSrs).toBe(5_650);
    expect(result.taxWithSrs).toBeCloseTo(3_890.5, 2);
    expect(result.taxSaving).toBeCloseTo(1_759.5, 2);
    expect(result.averageRate).toBeCloseTo(0.115, 6);
    expect(result.marginalRate).toBe(0.115);
    expect(result.statusCap).toBe(15_300);
    expect(result.capRoom).toBe(80_000);
    expect(result.contributedAmount).toBe(15_300);
    expect(result.effectiveContribution).toBe(15_300);
  });

  it("projects the contribution to age 64 at 5% a year", () => {
    const result = srsDecision(inputs());
    // 15,300 x 1.05^24 = S$49,344.03; 24 years to the prescribed age.
    expect(result.yearsToPrescribedAge).toBe(24);
    expect(result.futureValueAt64).toBeCloseTo(49_344.03, 2);
  });

  it("measures the liquidity and bridge position", () => {
    const result = srsDecision(inputs());
    // 15,300 / 5,000 = 3.06 months of expenses; 3.06% of assets.
    expect(result.monthsOfExpenses).toBeCloseTo(3.06, 2);
    expect(result.pctOfInvestable).toBeCloseTo(0.0306, 4);
    expect(result.remainingInvestable).toBe(484_700);
    // Bridge from FIRE at 50 to 64: 14 years x 12 x 5,000 = S$840,000,
    // not funded by the S$484,700 left over.
    expect(result.bridgeYears).toBe(14);
    expect(result.bridgeCost).toBe(840_000);
    expect(result.bridgeFunded).toBe(false);
  });

  it("suggests a partial contribution — the average rate is below 15%", () => {
    const result = srsDecision(inputs());
    // 11.5% < 15% and the bridge is unfunded, so the verdict is
    // partial, not maximise. The comfortable bound is
    // min(3 x 5,000, 15% x 500,000) = S$15,000.
    expect(result.verdict).toBe("partial");
    expect(result.suggestedPartial).toBe(15_000);
  });

  it("caps the saving at 24% — at most S$3,672 on S$15,300", () => {
    // At a chargeable income of S$1,100,000 the whole contribution
    // sits in the 24% band: 15,300 x 24% = S$3,672. (At exactly
    // S$1,000,000 it would sit in the 23% band instead — S$3,519.)
    const result = srsDecision(
      inputs({ chargeableIncome: 1_100_000, annualIncome: 1_200_000 }),
    );
    expect(result.taxSaving).toBeCloseTo(3_672, 2);
    expect(result.averageRate).toBeCloseTo(0.24, 6);
  });
});

describe("srsDecision — verdicts", () => {
  it("maximises when the rate is high, the horizon is long and the bridge is funded", () => {
    // Chargeable S$200,000: saving 21,150 − 18,396 = S$2,754,
    // average rate 18% — above the 15% bar — with 24 years to 64
    // and a FIRE age of 65, so no bridge is needed.
    const result = srsDecision(
      inputs({ chargeableIncome: 200_000, targetFireAge: 65 }),
    );
    expect(result.taxSaving).toBe(2_754);
    expect(result.averageRate).toBeCloseTo(0.18, 6);
    expect(result.marginalRate).toBe(0.19);
    expect(result.verdict).toBe("maximise");
  });

  it("prioritises liquidity when the contribution strains the buffer", () => {
    // S$15,300 is 7.65 months of S$2,000 expenses and 76.5% of
    // S$20,000 investable assets — both over the liquidity bounds.
    const result = srsDecision(
      inputs({ monthlyExpenses: 2_000, investableAssets: 20_000 }),
    );
    expect(result.verdict).toBe("liquidity");
    expect(result.monthsOfExpenses).toBeCloseTo(7.65, 2);
    expect(result.suggestedPartial).toBe(3_000);
  });

  it("gives a no-benefit verdict when there is no relief-cap room", () => {
    // B5 fix: zero tax saving is a no-benefit verdict (it outranks
    // the liquidity wording so the reason states the actual problem).
    const result = srsDecision(inputs({ existingReliefs: 80_000 }));
    expect(result.capRoom).toBe(0);
    expect(result.effectiveContribution).toBe(0);
    expect(result.taxSaving).toBe(0);
    expect(result.suggestedPartial).toBe(0);
    expect(result.verdict).toBe("no-benefit");
  });

  it("clips a foreigner's contribution to the S$35,700 cap", () => {
    const result = srsDecision(
      inputs({ status: "foreigner", contribution: 40_000 }),
    );
    expect(result.statusCap).toBe(35_700);
    expect(result.contributedAmount).toBe(35_700);
  });

  it("asks for an amount when nothing is contributed", () => {
    const result = srsDecision(inputs({ contribution: 0 }));
    expect(result.verdict).toBe("partial");
    expect(result.reasons[0]).toContain("No contribution entered yet");
  });
});
