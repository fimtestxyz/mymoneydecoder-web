import { describe, expect, it } from "vitest";
import {
  passiveTotalPatch,
  quickTotalPatch,
  sumProvided,
} from "./freedom-quick-totals";
import { calculateFreedomScoreV2 } from "./freedom-score-v2";

describe("quick totals", () => {
  it("sumProvided keeps missing distinct from zero", () => {
    expect(sumProvided([null, undefined])).toBeNull();
    expect(sumProvided([0, null])).toBe(0);
    expect(sumProvided([100, null, 50])).toBe(150);
  });

  it("a total replaces the split in one bucket, preserving the sum", () => {
    const patch = quickTotalPatch("investments", 400_000);
    expect(sumProvided(Object.values(patch))).toBe(400_000);
    expect(quickTotalPatch("liquid", null).cash).toBeNull();
    // CPF quick total (PR B): the split fields stay null — the
    // total is held separately with provenance "quick-total-only",
    // never parked in OA as a claimed 100% split.
    expect(quickTotalPatch("cpf", 250_000)).toEqual({
      cpfOa: null,
      cpfSa: null,
      cpfRa: null,
      cpfMa: null,
    });
    expect(
      sumProvided(Object.values(quickTotalPatch("cpf", 250_000))),
    ).toBeNull();
    expect(sumProvided(Object.values(passiveTotalPatch(12_000)))).toBe(12_000);
  });

  it("same totals via quick entry score identically to a detailed split", () => {
    const base = {
      currentAge: 42,
      targetFreedomAge: 55,
      longevityAge: 90,
      annualIncomeAfterTax: 144_000,
      monthlyInvestmentContribution: 3_000,
      annualRetirementExpenses: 96_000,
      annualEssentialExpenses: 67_200,
      annualCurrentExpenses: 96_000,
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
      withdrawalRate: 0.04 as const,
      realReturnBeforeFreedom: 0.02913,
      scenarioIncomes: {},
      selectedScenario: "complete-retirement" as const,
    };
    const detailed = calculateFreedomScoreV2({
      ...base,
      cash: 30_000,
      savings: 20_000,
      sgStocks: 150_000,
      etfs: 250_000,
      cpf: { ...base.cpf, oa: 150_000, sa: 60_000, ma: 40_000 },
      sustainableDividends: 9_000,
      bankInterest: 3_000,
    });
    const quick = calculateFreedomScoreV2({
      ...base,
      ...quickTotalPatch("liquid", 50_000),
      ...quickTotalPatch("investments", 400_000),
      cpf: {
        ...base.cpf,
        // Internally the quick total rides the engine's CPF bucket
        // (net-worth-only, bucket-neutral — see FreedomCalculator),
        // so the score matches the detailed split; it is never
        // displayed or carried as an OA split.
        oa: quickTotalPatch("cpf", 250_000).cpfOa ?? 250_000,
      },
      ...passiveTotalPatch(12_000),
    });
    expect(quick.score.total).toBe(detailed.score.total);
    expect(quick.freedomNumber.value).toBe(detailed.freedomNumber.value);
    expect(quick.projectedFreedomAge.age).toBe(
      detailed.projectedFreedomAge.age,
    );
  });
});
