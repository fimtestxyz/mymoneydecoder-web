/**
 * Freedom Score v2 — QA scenarios A–H (spec §17), plus validation and
 * score-band tests. Every expected value below is computed BY HAND from
 * the formulas in lib/freedom-score-v2.ts / docs/freedom-score-formulas.md.
 */
import { describe, expect, it } from "vitest";
import {
  calculateFreedomScoreV2,
  scoreBandForV2,
  validateFreedomScoreV2Inputs,
  FreedomScoreV2ValidationError,
  passiveIncomeFiClassification,
  partialFiClassification,
  partialFiBandForCoverage,
  resilienceClassification,
  type FreedomScoreV2Inputs,
  type FlexibilityScenarioId,
} from "./freedom-score-v2";
import {
  FREEDOM_ASPIRATIONS,
  FREEDOM_SCORE_CARRYFORWARD_KEY,
  type FreedomScoreCarryForwardPayload,
} from "./freedom-score-carryforward";

function baseInputs(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return {
    currentAge: 40,
    targetFreedomAge: 55,
    longevityAge: 90,
    annualIncomeAfterTax: null,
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

const SCENARIOS: FlexibilityScenarioId[] = [
  "full-time",
  "part-time",
  "self-employment",
  "career-break",
  "complete-retirement",
];

describe("Scenario A — young accumulating professional", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      currentAge: 28,
      annualIncomeAfterTax: 120_000,
      annualCurrentExpenses: 60_000,
      annualRetirementExpenses: 72_000,
      annualEssentialExpenses: 48_000,
      cash: 30_000,
      savings: 20_000,
      fixedDeposits: 0,
      etfs: 80_000,
      cpf: {
        oa: 40_000,
        sa: 20_000,
        ra: null,
        ma: null,
        lifeMonthlyPayout: null,
        lifeCommencementAge: null,
      },
      bankInterest: 1_000,
      sustainableDividends: 2_000,
      scenarioIncomes: {
        "full-time": 120_000,
        "part-time": 60_000,
        "self-employment": 90_000,
        "career-break": 0,
        "complete-retirement": 0,
      },
    }),
  );

  it("recognises the high savings rate (50% → accumulation 100)", () => {
    expect(result.savingsRate).toBeCloseTo(0.5, 10);
    expect(dimension(result, "accumulation").score).toBeCloseTo(100, 6);
  });

  it("does NOT classify the accumulator as financially independent", () => {
    // Freedom Number 72,000 / 0.04 = 1,800,000; accessible 130,000 → 7.2.
    expect(result.freedomNumber.value).toBe(1_800_000);
    expect(result.accessibleInvestableAssets).toBe(130_000);
    expect(dimension(result, "financial-progress").score).toBeCloseTo(
      7.222,
      2,
    );
    expect(result.score.total).toBe(34);
    expect(result.score.band.id).toBe("building-foundations");
  });

  it("scores resilience on liquid assets only (12.5 months → 100)", () => {
    expect(result.liquidAssets).toBe(50_000);
    expect(result.emergencyFundMonths).toBeCloseTo(12.5, 6);
    expect(dimension(result, "resilience").score).toBe(100);
  });

  it("projects a freedom age from the savings rate (age 47)", () => {
    expect(result.projectedFreedomAge.age).toBe(47);
    expect(result.projectedFreedomAge.status).toBe("projected");
  });

  it("returns all five scenarios with coverage flags", () => {
    expect(result.flexibility.scenarios).toHaveLength(5);
    const ids = result.flexibility.scenarios.map((s) => s.id);
    expect(ids).toEqual(SCENARIOS);
    const retired = result.flexibility.scenarios.find(
      (s) => s.id === "complete-retirement",
    );
    expect(retired?.scenarioCashFlow).toBeCloseTo(3_000 - 72_000, 6);
    expect(retired?.lifestyleCovered).toBe(false);
    expect(retired?.essentialCovered).toBe(false);
  });
});

describe("Scenario B — family with mortgage + dependants", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      currentAge: 40,
      annualIncomeAfterTax: 180_000,
      annualCurrentExpenses: 150_000,
      annualRetirementExpenses: 120_000,
      annualEssentialExpenses: 96_000,
      cash: 40_000,
      savings: 10_000,
      etfs: 150_000,
      cpf: {
        oa: 120_000,
        sa: 50_000,
        ra: 0,
        ma: 30_000,
        lifeMonthlyPayout: null,
        lifeCommencementAge: null,
      },
      properties: [
        {
          type: "owner-occupied",
          marketValue: 1_500_000,
          mortgageOutstanding: 900_000,
          monthlyMortgagePayment: 4_000,
        },
      ],
      otherAssets: 0,
      otherLiabilities: 0,
      monthlyDebtPayments: 4_500,
      sustainableDividends: 3_000,
      bankInterest: 0,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("excludes owner-occupied equity from accessible capital", () => {
    expect(result.accessibleInvestableAssets).toBe(200_000);
    expect(result.propertyEquity.ownerOccupied).toBe(600_000);
    expect(result.propertyEquity.total).toBe(600_000);
  });

  it("counts the home equity in net worth, not in freedom capital", () => {
    expect(result.netWorth.totalNetWorth).toBe(1_000_000);
    expect(result.netWorth.complete).toBe(true);
  });

  it("reflects debt and liquidity in the resilience dimension", () => {
    expect(result.emergencyFundMonths).toBeCloseTo(6.25, 6);
    expect(dimension(result, "resilience").score).toBeCloseTo(52.083, 2);
    // 4,500 / ((180,000 + 3,000) / 12) = 0.2951.
    expect(result.debtObligation.ratio).toBeCloseTo(0.2951, 3);
  });

  it("scores the plan honestly low (17, Early Financial Journey)", () => {
    expect(result.score.total).toBe(17);
    expect(result.score.band.id).toBe("early-journey");
  });

  it("projects a freedom age of 79 at the current savings rate", () => {
    expect(result.projectedFreedomAge.age).toBe(79);
  });
});

describe("Scenario C — affluent investor, S$2–5m", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      currentAge: 50,
      annualIncomeAfterTax: 300_000,
      annualCurrentExpenses: 200_000,
      annualRetirementExpenses: 150_000,
      annualEssentialExpenses: 120_000,
      cash: 200_000,
      savings: 300_000,
      fixedDeposits: 500_000,
      sgStocks: 800_000,
      overseasStocks: 700_000,
      etfs: 600_000,
      reits: 200_000,
      bonds: 200_000,
      cpf: {
        oa: 200_000,
        sa: 120_000,
        ra: 0,
        ma: 80_000,
        lifeMonthlyPayout: null,
        lifeCommencementAge: null,
      },
      properties: [
        {
          type: "investment",
          marketValue: 1_200_000,
          mortgageOutstanding: 300_000,
          monthlyGrossRent: 5_000,
          monthlyOperatingExpenses: 1_500,
        },
      ],
      otherAssets: 50_000,
      otherLiabilities: 0,
      monthlyDebtPayments: 2_000,
      bankInterest: 20_000,
      sustainableDividends: 60_000,
      sustainableReitDistributions: 25_000,
      grossDistributions: 40_000,
      returnOfCapital: 15_000,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("recognises S$3.5m of accessible capital", () => {
    expect(result.liquidAssets).toBe(1_000_000);
    expect(result.listedInvestments).toBe(2_500_000);
    expect(result.accessibleInvestableAssets).toBe(3_500_000);
    expect(dimension(result, "financial-progress").score).toBeCloseTo(
      93.333,
      2,
    );
  });

  it("excludes return of capital from sustainable passive income", () => {
    // 20k interest + 60k dividends + 25k REIT + 42k net rent = 147k.
    expect(result.passiveIncome.sustainablePassiveIncome).toBe(147_000);
    expect(result.passiveIncome.returnOfCapital).toBe(15_000);
    expect(result.passiveIncome.grossDistributions).toBe(40_000);
    expect(result.passiveIncome.netRentalIncome).toBe(42_000);
    expect(result.passiveIncome.selfReported).toBe(true);
    expect(dimension(result, "passive-income").score).toBeCloseTo(98, 6);
  });

  it("shows investment property equity separately from accessible capital", () => {
    expect(result.propertyEquity.investment).toBe(900_000);
    expect(result.netWorth.totalNetWorth).toBe(4_850_000);
  });

  it("scores 94 — Financially Strong", () => {
    expect(result.score.total).toBe(94);
    expect(result.score.band.id).toBe("financially-strong");
  });
});

describe("Scenario D — financially independent, no employment income", () => {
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
      cpf: {
        oa: 150_000,
        sa: 100_000,
        ra: null,
        ma: 50_000,
        lifeMonthlyPayout: null,
        lifeCommencementAge: null,
      },
      sustainableDividends: 80_000,
      bankInterest: 30_000,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("does NOT penalise zero income: accumulation is not-applicable, not zero", () => {
    const acc = dimension(result, "accumulation");
    expect(acc.status).toBe("not-applicable");
    expect(acc.score).toBeNull();
    expect(acc.reason).toMatch(/financially independent \/ retired/);
  });

  it("is definitive (not provisional) and does not redistribute the 10%", () => {
    // 35 + 25 + 20 + 0 (N/A) + 10 = 90 — the missing 10% is not re-weighted.
    // Provisional is exactly not-definitive: a not-applicable
    // supplementary dimension never contradicts a definitive score.
    expect(result.score.total).toBe(90);
    expect(result.score.definitive).toBe(true);
    expect(result.score.provisional).toBe(false);
    expect(result.score.provisionalDimensions).toEqual([]);
    expect(result.score.band.id).toBe("financially-strong");
  });

  it("reports already-covered for the projected freedom age", () => {
    expect(result.projectedFreedomAge.age).toBe(55);
    expect(result.projectedFreedomAge.status).toBe("already-covered");
  });
});

describe("Scenario E — property-rich, cash-poor", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      currentAge: 60,
      targetFreedomAge: 65,
      annualIncomeAfterTax: 60_000,
      annualCurrentExpenses: 48_000,
      annualRetirementExpenses: 60_000,
      annualEssentialExpenses: 36_000,
      cash: 5_000,
      etfs: 10_000,
      cpf: {
        oa: 60_000,
        sa: 40_000,
        ra: null,
        ma: null,
        lifeMonthlyPayout: null,
        lifeCommencementAge: null,
      },
      properties: [
        {
          type: "owner-occupied",
          marketValue: 2_000_000,
          mortgageOutstanding: 200_000,
        },
        {
          type: "investment",
          marketValue: 1_500_000,
          mortgageOutstanding: 500_000,
          monthlyGrossRent: 4_000,
          monthlyOperatingExpenses: 1_000,
        },
      ],
      monthlyDebtPayments: 3_000,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("has a high net worth but a low resilience score", () => {
    expect(result.netWorth.totalNetWorth).toBe(2_915_000);
    expect(result.accessibleInvestableAssets).toBe(15_000);
    expect(result.emergencyFundMonths).toBeCloseTo(1.667, 2);
    expect(dimension(result, "resilience").score).toBeLessThan(20);
  });

  it("does not let property equity lift financial progress", () => {
    expect(dimension(result, "financial-progress").score).toBeCloseTo(1, 6);
    expect(result.score.total).toBe(28);
  });
});

describe("Scenario F — CPF-heavy", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      currentAge: 35,
      annualIncomeAfterTax: 150_000,
      annualCurrentExpenses: 90_000,
      annualRetirementExpenses: 80_000,
      annualEssentialExpenses: 60_000,
      cash: 20_000,
      etfs: 30_000,
      cpf: {
        oa: 150_000,
        sa: 120_000,
        ra: 0,
        ma: 60_000,
        lifeMonthlyPayout: 2_000,
        lifeCommencementAge: 65,
      },
      sustainableDividends: 1_000,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("does NOT treat CPF as accessible early-retirement capital", () => {
    expect(result.accessibleInvestableAssets).toBe(50_000);
    expect(result.cpf.total).toBe(330_000);
    expect(dimension(result, "financial-progress").score).toBeCloseTo(2.5, 6);
  });

  it("models CPF LIFE only as future income from its commencement age", () => {
    expect(result.cpf.lifeAnnualPayout).toBe(24_000);
    expect(result.cpf.lifeCommencementAge).toBe(65);
    // CPF LIFE is not in accessible capital and not in today's passive income.
    expect(result.passiveIncome.sustainablePassiveIncome).toBe(1_000);
  });

  it("projects a freedom age of 58, before CPF LIFE starts", () => {
    expect(result.projectedFreedomAge.age).toBe(58);
    expect(result.projectedFreedomAge.status).toBe("projected");
  });
});

describe("Scenario G — return-of-capital distributions", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      currentAge: 45,
      annualIncomeAfterTax: 200_000,
      annualCurrentExpenses: 120_000,
      annualRetirementExpenses: 100_000,
      annualEssentialExpenses: 72_000,
      cash: 100_000,
      etfs: 1_000_000,
      bankInterest: 5_000,
      sustainableDividends: 30_000,
      sustainableReitDistributions: 20_000,
      grossDistributions: 80_000,
      returnOfCapital: 30_000,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("excludes return of capital from sustainable passive income", () => {
    // 5k + 30k + 20k = 55k; the 30k return of capital is not income.
    expect(result.passiveIncome.sustainablePassiveIncome).toBe(55_000);
    expect(result.passiveIncome.returnOfCapital).toBe(30_000);
    expect(result.passiveIncome.grossDistributions).toBe(80_000);
  });

  it("scores passive income on the sustainable 55k, not the gross 85k", () => {
    expect(dimension(result, "passive-income").score).toBeCloseTo(55, 6);
    expect(result.lifestyleCoverage).toBeCloseTo(0.55, 6);
  });
});

describe("Scenario H — missing information", () => {
  const result = calculateFreedomScoreV2(
    baseInputs({
      currentAge: 30,
      annualIncomeAfterTax: 90_000,
      annualCurrentExpenses: 60_000,
      scenarioIncomes: { "complete-retirement": 0 },
    }),
  );

  it("identifies the incomplete dimensions instead of auto-zeroing them", () => {
    const statuses = Object.fromEntries(
      result.dimensions.map((d) => [d.id, d.status]),
    );
    expect(statuses).toEqual({
      "financial-progress": "provisional",
      "passive-income": "provisional",
      resilience: "provisional",
      accumulation: "complete",
      flexibility: "provisional",
    });
    for (const d of result.dimensions) {
      if (d.status === "provisional") {
        expect(d.score).toBeNull();
        expect(d.missingInputs.length).toBeGreaterThan(0);
        expect(d.reason).toBeTruthy();
      }
    }
  });

  it("returns a provisional partial score, not a misleading validated one", () => {
    // Only accumulation is calculable: 33.3% savings rate → 66.7 × 10% = 6.67 → 7.
    expect(result.score.total).toBe(7);
    expect(result.score.provisional).toBe(true);
    expect(result.score.provisionalDimensions).toEqual([
      "financial-progress",
      "passive-income",
      "resilience",
      "flexibility",
    ]);
    expect(result.score.missingInputs.length).toBeGreaterThan(0);
    expect(result.score.band.id).toBe("early-journey");
  });

  it("does not invent a projected freedom age", () => {
    expect(result.projectedFreedomAge.age).toBeNull();
    expect(result.projectedFreedomAge.status).toBe("not-projected");
  });
});

describe("validation", () => {
  it("rejects negative money values", () => {
    const errors = validateFreedomScoreV2Inputs(
      baseInputs({ cash: -1, annualIncomeAfterTax: 100_000 }),
    );
    expect(errors).toContain("cash must not be negative");
    expect(() =>
      calculateFreedomScoreV2(baseInputs({ cash: -1 })),
    ).toThrow(FreedomScoreV2ValidationError);
  });

  it("rejects a withdrawal rate outside the supported options", () => {
    const errors = validateFreedomScoreV2Inputs(
      baseInputs({
        withdrawalRate: 0.05 as never,
        annualRetirementExpenses: 100_000,
      }),
    );
    expect(errors.some((e) => e.includes("withdrawalRate"))).toBe(true);
  });

  it("rejects invalid ages", () => {
    expect(
      validateFreedomScoreV2Inputs(baseInputs({ currentAge: 0 })),
    ).toContain("currentAge must be a positive number");
    expect(
      validateFreedomScoreV2Inputs(
        baseInputs({ currentAge: 50, targetFreedomAge: 50 }),
      ),
    ).toContain("targetFreedomAge must be after currentAge");
    expect(
      validateFreedomScoreV2Inputs(
        baseInputs({ targetFreedomAge: 60, longevityAge: 60 }),
      ),
    ).toContain("longevityAge must be after targetFreedomAge");
  });

  it("rejects negative property and scenario values", () => {
    const errors = validateFreedomScoreV2Inputs(
      baseInputs({
        properties: [
          {
            type: "investment",
            marketValue: 1_000_000,
            mortgageOutstanding: -5,
          },
        ],
        scenarioIncomes: { "part-time": -100 },
      }),
    );
    expect(errors).toContain(
      "properties[0].mortgageOutstanding must not be negative",
    );
    expect(errors).toContain(
      "scenarioIncomes.part-time must not be negative",
    );
  });

  it("accepts a fully valid input with no errors", () => {
    expect(
      validateFreedomScoreV2Inputs(
        baseInputs({
          annualIncomeAfterTax: 100_000,
          annualRetirementExpenses: 80_000,
          cash: 10_000,
        }),
      ),
    ).toEqual([]);
  });
});

describe("score bands (spec §11)", () => {
  it("maps every boundary to the right band", () => {
    expect(scoreBandForV2(0).id).toBe("early-journey");
    expect(scoreBandForV2(19).id).toBe("early-journey");
    expect(scoreBandForV2(20).id).toBe("building-foundations");
    expect(scoreBandForV2(39).id).toBe("building-foundations");
    expect(scoreBandForV2(40).id).toBe("growing-freedom");
    expect(scoreBandForV2(59).id).toBe("growing-freedom");
    expect(scoreBandForV2(60).id).toBe("approaching-independence");
    expect(scoreBandForV2(79).id).toBe("approaching-independence");
    expect(scoreBandForV2(80).id).toBe("financially-strong");
    expect(scoreBandForV2(99).id).toBe("financially-strong");
    expect(scoreBandForV2(100).id).toBe("independence-indicators");
  });

  it("labels the bands with the spec wording", () => {
    expect(scoreBandForV2(0).label).toBe("Early Financial Journey");
    expect(scoreBandForV2(25).label).toBe("Building Financial Foundations");
    expect(scoreBandForV2(50).label).toBe("Growing Financial Freedom");
    expect(scoreBandForV2(70).label).toBe("Approaching Financial Independence");
    expect(scoreBandForV2(90).label).toBe("Financially Strong");
    expect(scoreBandForV2(100).label).toBe(
      "Financial Independence Indicators Achieved",
    );
  });

  it("never labels 100 as 'you can safely retire'", () => {
    const band = scoreBandForV2(100);
    expect(band.description.toLowerCase()).not.toContain("safely retire");
    expect(band.description.toLowerCase()).not.toContain("you can retire");
    // The wording must instead carry the caution explicitly.
    expect(band.description.toLowerCase()).toContain("does not guarantee");
  });
});

describe("projected freedom age — not credible without a return assumption", () => {
  it("returns not-projected instead of inventing a number", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 30,
        annualIncomeAfterTax: 100_000,
        annualCurrentExpenses: 60_000,
        annualRetirementExpenses: 72_000,
        cash: 10_000,
        realReturnBeforeFreedom: null,
      }),
    );
    expect(result.projectedFreedomAge.age).toBeNull();
    expect(result.projectedFreedomAge.status).toBe("not-projected");
    expect(result.projectedFreedomAge.reason).toMatch(/real return/);
  });
});

describe("property sale plan", () => {
  it("models net sale proceeds only at the planned age", () => {
    const withSale = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 50,
        annualIncomeAfterTax: 120_000,
        annualCurrentExpenses: 100_000,
        annualRetirementExpenses: 100_000,
        annualEssentialExpenses: 60_000,
        cash: 100_000,
        properties: [
          {
            type: "other",
            marketValue: 800_000,
            mortgageOutstanding: 100_000,
            salePlan: {
              salePrice: 800_000,
              transactionCosts: 30_000,
              plannedAge: 60,
            },
          },
        ],
        scenarioIncomes: { "complete-retirement": 0 },
      }),
    );
    expect(withSale.properties[0].netSaleProceeds).toBe(670_000);
    // Without the sale the number is not reached by 89; with the 670k
    // proceeds at 60 it is reached at 82 (hand-checked: ~1,034k at 60,
    // then 3% + 20k a year reaches 2.5m in the 22nd year after 60).
    const withoutSale = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 50,
        annualIncomeAfterTax: 120_000,
        annualCurrentExpenses: 100_000,
        annualRetirementExpenses: 100_000,
        annualEssentialExpenses: 60_000,
        cash: 100_000,
        scenarioIncomes: { "complete-retirement": 0 },
      }),
    );
    expect(withoutSale.projectedFreedomAge.age).toBeNull();
    expect(withSale.projectedFreedomAge.age).toBe(82);
  });
});

/* ------------------------------------------------------------------ */
/* FI profile (Freedom Score 2.0, Phase 1)                             */
/* ------------------------------------------------------------------ */

// Shared inputs for the profile tests. These duplicate the scenario
// inputs in the describe blocks above (which keep their inline
// inputs) so every profile test below uses identical inputs. All
// expected values were computed by hand from the formulas in
// lib/freedom-score-v2.ts and cross-checked with an independent
// re-implementation of the projection loop.
const scenarioAInputs = baseInputs({
  currentAge: 28,
  annualIncomeAfterTax: 120_000,
  annualCurrentExpenses: 60_000,
  annualRetirementExpenses: 72_000,
  annualEssentialExpenses: 48_000,
  cash: 30_000,
  savings: 20_000,
  fixedDeposits: 0,
  etfs: 80_000,
  cpf: {
    oa: 40_000,
    sa: 20_000,
    ra: null,
    ma: null,
    lifeMonthlyPayout: null,
    lifeCommencementAge: null,
  },
  bankInterest: 1_000,
  sustainableDividends: 2_000,
  scenarioIncomes: {
    "full-time": 120_000,
    "part-time": 60_000,
    "self-employment": 90_000,
    "career-break": 0,
    "complete-retirement": 0,
  },
});

const scenarioBInputs = baseInputs({
  currentAge: 40,
  annualIncomeAfterTax: 180_000,
  annualCurrentExpenses: 150_000,
  annualRetirementExpenses: 120_000,
  annualEssentialExpenses: 96_000,
  cash: 40_000,
  savings: 10_000,
  etfs: 150_000,
  cpf: {
    oa: 120_000,
    sa: 50_000,
    ra: 0,
    ma: 30_000,
    lifeMonthlyPayout: null,
    lifeCommencementAge: null,
  },
  properties: [
    {
      type: "owner-occupied",
      marketValue: 1_500_000,
      mortgageOutstanding: 900_000,
      monthlyMortgagePayment: 4_000,
    },
  ],
  otherAssets: 0,
  otherLiabilities: 0,
  monthlyDebtPayments: 4_500,
  sustainableDividends: 3_000,
  bankInterest: 0,
  scenarioIncomes: { "complete-retirement": 0 },
});

const scenarioCInputs = baseInputs({
  currentAge: 50,
  annualIncomeAfterTax: 300_000,
  annualCurrentExpenses: 200_000,
  annualRetirementExpenses: 150_000,
  annualEssentialExpenses: 120_000,
  cash: 200_000,
  savings: 300_000,
  fixedDeposits: 500_000,
  sgStocks: 800_000,
  overseasStocks: 700_000,
  etfs: 600_000,
  reits: 200_000,
  bonds: 200_000,
  cpf: {
    oa: 200_000,
    sa: 120_000,
    ra: 0,
    ma: 80_000,
    lifeMonthlyPayout: null,
    lifeCommencementAge: null,
  },
  properties: [
    {
      type: "investment",
      marketValue: 1_200_000,
      mortgageOutstanding: 300_000,
      monthlyGrossRent: 5_000,
      monthlyOperatingExpenses: 1_500,
    },
  ],
  otherAssets: 50_000,
  otherLiabilities: 0,
  monthlyDebtPayments: 2_000,
  bankInterest: 20_000,
  sustainableDividends: 60_000,
  sustainableReitDistributions: 25_000,
  grossDistributions: 40_000,
  returnOfCapital: 15_000,
  scenarioIncomes: { "complete-retirement": 0 },
});

const scenarioDInputs = baseInputs({
  currentAge: 55,
  targetFreedomAge: 60,
  annualIncomeAfterTax: 0,
  annualCurrentExpenses: 100_000,
  annualRetirementExpenses: 100_000,
  annualEssentialExpenses: 72_000,
  cash: 300_000,
  etfs: 2_600_000,
  cpf: {
    oa: 150_000,
    sa: 100_000,
    ra: null,
    ma: 50_000,
    lifeMonthlyPayout: null,
    lifeCommencementAge: null,
  },
  sustainableDividends: 80_000,
  bankInterest: 30_000,
  scenarioIncomes: { "complete-retirement": 0 },
});

const scenarioEInputs = baseInputs({
  currentAge: 60,
  targetFreedomAge: 65,
  annualIncomeAfterTax: 60_000,
  annualCurrentExpenses: 48_000,
  annualRetirementExpenses: 60_000,
  annualEssentialExpenses: 36_000,
  cash: 5_000,
  etfs: 10_000,
  cpf: {
    oa: 60_000,
    sa: 40_000,
    ra: null,
    ma: null,
    lifeMonthlyPayout: null,
    lifeCommencementAge: null,
  },
  properties: [
    {
      type: "owner-occupied",
      marketValue: 2_000_000,
      mortgageOutstanding: 200_000,
    },
    {
      type: "investment",
      marketValue: 1_500_000,
      mortgageOutstanding: 500_000,
      monthlyGrossRent: 4_000,
      monthlyOperatingExpenses: 1_000,
    },
  ],
  monthlyDebtPayments: 3_000,
  scenarioIncomes: { "complete-retirement": 0 },
});

const scenarioFInputs = baseInputs({
  currentAge: 35,
  annualIncomeAfterTax: 150_000,
  annualCurrentExpenses: 90_000,
  annualRetirementExpenses: 80_000,
  annualEssentialExpenses: 60_000,
  cash: 20_000,
  etfs: 30_000,
  cpf: {
    oa: 150_000,
    sa: 120_000,
    ra: 0,
    ma: 60_000,
    lifeMonthlyPayout: 2_000,
    lifeCommencementAge: 65,
  },
  sustainableDividends: 1_000,
  scenarioIncomes: { "complete-retirement": 0 },
});

const scenarioGInputs = baseInputs({
  currentAge: 45,
  annualIncomeAfterTax: 200_000,
  annualCurrentExpenses: 120_000,
  annualRetirementExpenses: 100_000,
  annualEssentialExpenses: 72_000,
  cash: 100_000,
  etfs: 1_000_000,
  bankInterest: 5_000,
  sustainableDividends: 30_000,
  sustainableReitDistributions: 20_000,
  grossDistributions: 80_000,
  returnOfCapital: 30_000,
  scenarioIncomes: { "complete-retirement": 0 },
});

const scenarioHInputs = baseInputs({
  currentAge: 30,
  annualIncomeAfterTax: 90_000,
  annualCurrentExpenses: 60_000,
  scenarioIncomes: { "complete-retirement": 0 },
});

describe("FI profile — capital-based labels (Decision 7)", () => {
  it("uses the spec §10 labels with the engine thresholds unchanged", () => {
    const achieved = calculateFreedomScoreV2(scenarioDInputs);
    expect(achieved.fiStatus.status).toBe("achieved");
    expect(achieved.fiStatus.label).toBe("Achieved");
    expect(achieved.fiProfile.capitalBased.status).toBe("achieved");
    expect(achieved.fiProfile.capitalBased.freedomRatio).toBeCloseTo(1.16, 10);

    const inProgress = calculateFreedomScoreV2(scenarioCInputs);
    expect(inProgress.fiStatus.status).toBe("approaching");
    expect(inProgress.fiStatus.label).toBe("In Progress");
    expect(inProgress.fiProfile.capitalBased.status).toBe("in-progress");
    expect(inProgress.fiProfile.capitalBased.freedomRatio).toBeCloseTo(
      0.9333,
      4,
    );

    const notYet = calculateFreedomScoreV2(scenarioAInputs);
    expect(notYet.fiStatus.status).toBe("building");
    expect(notYet.fiStatus.label).toBe("Not Yet Achieved");
    expect(notYet.fiProfile.capitalBased.status).toBe("not-yet-achieved");

    const unknown = calculateFreedomScoreV2(scenarioHInputs);
    expect(unknown.fiStatus.status).toBe("insufficient-information");
    expect(unknown.fiStatus.label).toBe("Insufficient Information");
    expect(unknown.fiProfile.capitalBased.status).toBe(
      "insufficient-information",
    );
  });

  it("keeps the capital-based status ids frozen (the BFC maps them)", () => {
    // The BasicFreedomCheck maps FreedomFiStatus["status"] ids to its
    // own labels; only the label strings changed, never the ids.
    const result = calculateFreedomScoreV2(scenarioAInputs);
    expect(result.fiProfile.classifications[0].id).toBe("capital-based");
    expect(
      result.fiProfile.classifications.map((c) => c.id),
    ).toEqual([
      "capital-based",
      "passive-income",
      "coast",
      "partial",
      "work-optional",
      "resilience",
    ]);
  });
});

describe("FI profile — Passive Income FI (binary coverage ≥ 1)", () => {
  it("classifies the coverage boundaries", () => {
    expect(passiveIncomeFiClassification(60_000, 60_000).status).toBe(
      "achieved",
    );
    expect(passiveIncomeFiClassification(30_000, 60_000).status).toBe(
      "in-progress",
    );
    expect(passiveIncomeFiClassification(24_000, 60_000).status).toBe(
      "not-yet-achieved",
    );
    expect(passiveIncomeFiClassification(0, 60_000).status).toBe(
      "not-yet-achieved",
    );
    expect(passiveIncomeFiClassification(0, 60_000).coverage).toBe(0);
    expect(passiveIncomeFiClassification(null, 60_000).status).toBe(
      "insufficient-information",
    );
    expect(passiveIncomeFiClassification(60_000, null).status).toBe(
      "insufficient-information",
    );
  });

  it("matches scenarios A–H", () => {
    const d = calculateFreedomScoreV2(scenarioDInputs).fiProfile.passiveIncome;
    expect(d.status).toBe("achieved");
    expect(d.coverage).toBeCloseTo(1.1, 10);

    const c = calculateFreedomScoreV2(scenarioCInputs).fiProfile.passiveIncome;
    expect(c.status).toBe("in-progress");
    expect(c.coverage).toBeCloseTo(0.98, 10);

    const g = calculateFreedomScoreV2(scenarioGInputs).fiProfile.passiveIncome;
    expect(g.status).toBe("in-progress");
    expect(g.coverage).toBeCloseTo(0.55, 10);

    const a = calculateFreedomScoreV2(scenarioAInputs).fiProfile.passiveIncome;
    expect(a.status).toBe("not-yet-achieved");
    expect(a.coverage).toBeCloseTo(0.0417, 4);

    const h = calculateFreedomScoreV2(scenarioHInputs).fiProfile.passiveIncome;
    expect(h.status).toBe("insufficient-information");
    expect(h.coverage).toBeNull();
  });
});

describe("FI profile — Coast FI (Decision 8, zero further contributions)", () => {
  it("is achieved when existing assets reach the Freedom Number by the target age with no further contributions", () => {
    const d = calculateFreedomScoreV2(scenarioDInputs).fiProfile.coast;
    expect(d.status).toBe("achieved");
    expect(d.coastAge).toBe(55);

    const c = calculateFreedomScoreV2(scenarioCInputs).fiProfile.coast;
    expect(c.status).toBe("achieved");
    // S$3.5m at 3% real reaches S$3.75m in the 3rd year (age 53).
    expect(c.coastAge).toBe(53);
  });

  it("is not yet achieved when growth alone cannot reach the Freedom Number by the target age", () => {
    const a = calculateFreedomScoreV2(scenarioAInputs).fiProfile.coast;
    expect(a.status).toBe("not-yet-achieved");
    expect(a.coastAge).toBeNull();

    // G's coast age is 73 — projected, but after the target age of 55.
    const g = calculateFreedomScoreV2(scenarioGInputs).fiProfile.coast;
    expect(g.status).toBe("not-yet-achieved");
    expect(g.coastAge).toBe(73);
  });

  it("is insufficient information when the Freedom Number or starting capital is missing", () => {
    const h = calculateFreedomScoreV2(scenarioHInputs).fiProfile.coast;
    expect(h.status).toBe("insufficient-information");
    expect(h.coastAge).toBeNull();
  });

  it("includes CPF LIFE payouts from their commencement age", () => {
    const withCpf = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 60,
        targetFreedomAge: 70,
        annualIncomeAfterTax: 0,
        annualCurrentExpenses: 0,
        annualRetirementExpenses: 24_000,
        annualEssentialExpenses: 24_000,
        cash: 400_000,
        cpf: {
          oa: null,
          sa: null,
          ra: null,
          ma: null,
          lifeMonthlyPayout: 2_000,
          lifeCommencementAge: 65,
        },
      }),
    );
    // S$400k at 3% plus S$24k a year from 65 reaches S$600k at 68.
    expect(withCpf.fiProfile.coast.status).toBe("achieved");
    expect(withCpf.fiProfile.coast.coastAge).toBe(68);

    // Without the CPF LIFE payout the same capital reaches S$600k
    // only at 74 — after the target age of 70.
    const withoutCpf = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 60,
        targetFreedomAge: 70,
        annualIncomeAfterTax: 0,
        annualCurrentExpenses: 0,
        annualRetirementExpenses: 24_000,
        annualEssentialExpenses: 24_000,
        cash: 400_000,
      }),
    );
    expect(withoutCpf.fiProfile.coast.status).toBe("not-yet-achieved");
    expect(withoutCpf.fiProfile.coast.coastAge).toBe(74);
  });

  it("uses ZERO contributions — a projected age reached only by saving does not make Coast FI", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 40,
        annualIncomeAfterTax: 200_000,
        annualCurrentExpenses: 60_000,
        annualRetirementExpenses: 80_000,
        annualEssentialExpenses: 48_000,
        cash: 100_000,
        etfs: 100_000,
        monthlyInvestmentContribution: 10_000,
      }),
    );
    // With S$10,000 a month the projected Freedom Age is 53; with no
    // further contributions the S$200,000 starting capital would need
    // ~78 years at 3% real to reach S$2,000,000 — past longevity.
    expect(result.projectedFreedomAge.age).toBe(53);
    expect(result.fiProfile.coast.status).toBe("not-yet-achieved");
    expect(result.fiProfile.coast.coastAge).toBeNull();
  });
});

describe("FI profile — Partial FI band (Decision 9)", () => {
  it("maps coverage to the milestone bands", () => {
    expect(partialFiBandForCoverage(1)).toBe("100% or more");
    expect(partialFiBandForCoverage(1.1)).toBe("100% or more");
    expect(partialFiBandForCoverage(0.75)).toBe("75–100%");
    expect(partialFiBandForCoverage(0.5)).toBe("50–75%");
    expect(partialFiBandForCoverage(0.25)).toBe("25–50%");
    expect(partialFiBandForCoverage(0.1)).toBe("Under 25%");
    expect(partialFiBandForCoverage(0)).toBe("0%");
  });

  it("classifies the coverage boundaries", () => {
    expect(partialFiClassification(60_000, 0, 60_000).status).toBe("achieved");
    expect(partialFiClassification(45_000, 0, 60_000).status).toBe(
      "in-progress",
    );
    expect(partialFiClassification(45_000, 0, 60_000).band).toBe("75–100%");
    expect(partialFiClassification(30_000, 0, 60_000).band).toBe("50–75%");
    expect(partialFiClassification(15_000, 0, 60_000).band).toBe("25–50%");
    expect(partialFiClassification(6_000, 0, 60_000).band).toBe("Under 25%");
    expect(partialFiClassification(0, 0, 60_000).status).toBe(
      "not-yet-achieved",
    );
    expect(partialFiClassification(0, 0, 60_000).band).toBe("0%");
    expect(partialFiClassification(null, null, 60_000).status).toBe(
      "insufficient-information",
    );
    // CPF LIFE with no timing is future income, not today's coverage.
    expect(partialFiClassification(null, 24_000, 80_000).status).toBe(
      "insufficient-information",
    );
    expect(
      partialFiClassification(null, 24_000, 80_000, {
        currentAge: 66,
        cpfLifeCommencementAge: 65,
      }).band,
    ).toBe("25–50%");
    expect(partialFiClassification(60_000, null, null).status).toBe(
      "insufficient-information",
    );
  });

  it("matches scenarios A–H, with future CPF LIFE excluded from today's coverage", () => {
    const d = calculateFreedomScoreV2(scenarioDInputs).fiProfile.partial;
    expect(d.status).toBe("achieved");
    expect(d.band).toBe("100% or more");
    expect(d.coverage).toBeCloseTo(1.1, 10);

    const c = calculateFreedomScoreV2(scenarioCInputs).fiProfile.partial;
    expect(c.status).toBe("in-progress");
    expect(c.band).toBe("75–100%");
    expect(c.coverage).toBeCloseTo(0.98, 10);

    const g = calculateFreedomScoreV2(scenarioGInputs).fiProfile.partial;
    expect(g.band).toBe("50–75%");
    expect(g.coverage).toBeCloseTo(0.55, 10);

    const a = calculateFreedomScoreV2(scenarioAInputs).fiProfile.partial;
    expect(a.band).toBe("Under 25%");
    expect(a.coverage).toBeCloseTo(0.0417, 4);

    // Scenario F: S$1,000 sustainable passive + S$24,000 expected
    // CPF LIFE against S$80,000 retirement expenses. CPF LIFE is not
    // in payment yet, so today's coverage is passive only
    // (1,000/80,000 = 0.0125) and the future payout is named.
    const f = calculateFreedomScoreV2(scenarioFInputs).fiProfile.partial;
    expect(f.coverage).toBeCloseTo(0.0125, 10);
    expect(f.band).toBe("Under 25%");
    expect(f.reason).toMatch(/not counted in today's coverage/);

    const h = calculateFreedomScoreV2(scenarioHInputs).fiProfile.partial;
    expect(h.status).toBe("insufficient-information");
    expect(h.band).toBeNull();
  });
});

describe("FI profile — Work-optional FI (Decision 11, conjunction rule)", () => {
  it("is achieved only when all three legs pass", () => {
    const c = calculateFreedomScoreV2(scenarioCInputs).fiProfile.workOptional;
    expect(c.status).toBe("achieved");
    expect(c.legs.capitalOrAge.passed).toBe(true);
    expect(c.legs.resilience.passed).toBe(true);
    expect(c.legs.debt.passed).toBe(true);
  });

  it("is in progress when the capital/age leg passes but another leg cannot be evaluated", () => {
    const a = calculateFreedomScoreV2(scenarioAInputs).fiProfile.workOptional;
    expect(a.status).toBe("in-progress");
    expect(a.legs.capitalOrAge.passed).toBe(true);
    expect(a.legs.resilience.passed).toBe(true);
    expect(a.legs.debt.passed).toBeNull();

    const d = calculateFreedomScoreV2(scenarioDInputs).fiProfile.workOptional;
    expect(d.status).toBe("in-progress");
    expect(d.legs.capitalOrAge.passed).toBe(true);
    expect(d.legs.resilience.passed).toBe(true);
    expect(d.legs.debt.passed).toBeNull();

    const g = calculateFreedomScoreV2(scenarioGInputs).fiProfile.workOptional;
    expect(g.status).toBe("in-progress");
    expect(g.legs.capitalOrAge.passed).toBe(true);
    expect(g.legs.resilience.passed).toBe(true);
    expect(g.legs.debt.passed).toBeNull();
  });

  it("is not yet achieved when any leg fails", () => {
    const b = calculateFreedomScoreV2(scenarioBInputs).fiProfile.workOptional;
    expect(b.status).toBe("not-yet-achieved");
    expect(b.legs.capitalOrAge.passed).toBe(false);
    expect(b.legs.resilience.passed).toBe(false);
    expect(b.legs.debt.passed).toBe(true);

    const e = calculateFreedomScoreV2(scenarioEInputs).fiProfile.workOptional;
    expect(e.status).toBe("not-yet-achieved");
    expect(e.legs.capitalOrAge.passed).toBe(false);
    expect(e.legs.resilience.passed).toBe(false);
    expect(e.legs.debt.passed).toBe(true);

    const f = calculateFreedomScoreV2(scenarioFInputs).fiProfile.workOptional;
    expect(f.status).toBe("not-yet-achieved");
    expect(f.legs.capitalOrAge.passed).toBe(false);
  });

  it("is insufficient information when no leg fails and the capital/age leg cannot be evaluated", () => {
    const h = calculateFreedomScoreV2(scenarioHInputs).fiProfile.workOptional;
    expect(h.status).toBe("insufficient-information");
    expect(h.legs.capitalOrAge.passed).toBeNull();
    expect(h.legs.resilience.passed).toBeNull();
    expect(h.legs.debt.passed).toBeNull();
  });

  it("fails when the debt leg is at or above 0.4, even with the other legs passing", () => {
    const highDebt = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 40,
        annualIncomeAfterTax: 120_000,
        annualCurrentExpenses: 60_000,
        annualRetirementExpenses: 60_000,
        annualEssentialExpenses: 48_000,
        cash: 100_000,
        etfs: 900_000,
        monthlyDebtPayments: 20_000,
      }),
    );
    expect(highDebt.fiProfile.workOptional.status).toBe("not-yet-achieved");
    expect(highDebt.fiProfile.workOptional.legs.capitalOrAge.passed).toBe(
      true,
    );
    expect(highDebt.fiProfile.workOptional.legs.resilience.passed).toBe(true);
    expect(highDebt.fiProfile.workOptional.legs.debt.passed).toBe(false);

    // Exactly 0.4 is NOT below the threshold, so the leg fails.
    const atThreshold = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 40,
        annualIncomeAfterTax: 120_000,
        annualCurrentExpenses: 60_000,
        annualRetirementExpenses: 60_000,
        annualEssentialExpenses: 48_000,
        cash: 100_000,
        etfs: 900_000,
        monthlyDebtPayments: 4_000,
      }),
    );
    expect(atThreshold.fiProfile.workOptional.legs.debt.passed).toBe(false);
    expect(atThreshold.fiProfile.workOptional.status).toBe(
      "not-yet-achieved",
    );
  });

  it("fails when the resilience leg is below a full 12-month buffer, even with the other legs passing", () => {
    const lowResilience = calculateFreedomScoreV2(
      baseInputs({
        currentAge: 40,
        annualIncomeAfterTax: 200_000,
        annualCurrentExpenses: 100_000,
        annualRetirementExpenses: 80_000,
        annualEssentialExpenses: 60_000,
        cash: 5_000,
        etfs: 1_500_000,
        monthlyDebtPayments: 0,
      }),
    );
    expect(lowResilience.projectedFreedomAge.age).toBe(44);
    expect(lowResilience.fiProfile.workOptional.status).toBe(
      "not-yet-achieved",
    );
    expect(lowResilience.fiProfile.workOptional.legs.capitalOrAge.passed).toBe(
      true,
    );
    expect(lowResilience.fiProfile.workOptional.legs.resilience.passed).toBe(
      false,
    );
    expect(lowResilience.fiProfile.workOptional.legs.debt.passed).toBe(true);
  });
});

describe("FI profile — Resilience classification", () => {
  it("classifies the buffer thresholds", () => {
    expect(resilienceClassification(null).status).toBe(
      "insufficient-information",
    );
    expect(resilienceClassification(0).status).toBe("not-yet-achieved");
    expect(resilienceClassification(1).status).toBe("not-yet-achieved");
    expect(resilienceClassification(2.9).status).toBe("not-yet-achieved");
    expect(resilienceClassification(3).status).toBe("in-progress");
    expect(resilienceClassification(6).status).toBe("in-progress");
    expect(resilienceClassification(11.9).status).toBe("in-progress");
    expect(resilienceClassification(12).status).toBe("achieved");
    expect(resilienceClassification(50).status).toBe("achieved");
  });

  it("matches scenarios A–H", () => {
    const a = calculateFreedomScoreV2(scenarioAInputs).fiProfile.resilience;
    expect(a.status).toBe("achieved");
    expect(a.emergencyFundMonths).toBeCloseTo(12.5, 10);

    const b = calculateFreedomScoreV2(scenarioBInputs).fiProfile.resilience;
    expect(b.status).toBe("in-progress");
    expect(b.emergencyFundMonths).toBeCloseTo(6.25, 10);

    const e = calculateFreedomScoreV2(scenarioEInputs).fiProfile.resilience;
    expect(e.status).toBe("not-yet-achieved");
    expect(e.emergencyFundMonths).toBeCloseTo(1.6667, 4);

    const h = calculateFreedomScoreV2(scenarioHInputs).fiProfile.resilience;
    expect(h.status).toBe("insufficient-information");
  });
});

describe("FI profile — Freedom Age scenarios (Decision 12)", () => {
  it("varies the real return only (−1pp / base / +1pp) and affects the projected age only", () => {
    const result = calculateFreedomScoreV2(scenarioAInputs);
    expect(result.freedomAgeScenarios).toHaveLength(3);
    const [conservative, base, optimistic] = result.freedomAgeScenarios;
    expect(conservative.id).toBe("conservative");
    expect(conservative.realReturn).toBeCloseTo(0.02, 10);
    expect(conservative.projectedFreedomAge.age).toBe(49);
    expect(base.id).toBe("base");
    expect(base.realReturn).toBeCloseTo(0.03, 10);
    expect(base.projectedFreedomAge.age).toBe(47);
    expect(optimistic.id).toBe("optimistic");
    expect(optimistic.realReturn).toBeCloseTo(0.04, 10);
    expect(optimistic.projectedFreedomAge.age).toBe(46);
    // The score stays on base assumptions.
    expect(result.score.total).toBe(34);
  });

  it("returns not-projected scenarios when no real return was provided", () => {
    const result = calculateFreedomScoreV2(
      baseInputs({
        annualRetirementExpenses: 60_000,
        cash: 100_000,
        realReturnBeforeFreedom: null,
      }),
    );
    for (const scenario of result.freedomAgeScenarios) {
      expect(scenario.realReturn).toBeNull();
      expect(scenario.projectedFreedomAge.status).toBe("not-projected");
    }
  });
});

describe("FI profile — projected wealth series (Decision 14)", () => {
  it("returns one point per simulated year, starting at the current age", () => {
    const result = calculateFreedomScoreV2(scenarioAInputs);
    const series = result.projectedWealthSeries;
    expect(series).toHaveLength(20);
    expect(series[0]).toEqual({ age: 28, portfolio: 130_000 });
    expect(series[series.length - 1].age).toBe(47);
    expect(series[series.length - 1].portfolio).toBeCloseTo(1_810_319, -2);
    for (let i = 1; i < series.length; i += 1) {
      expect(series[i].portfolio).toBeGreaterThan(series[i - 1].portfolio);
    }
  });

  it("is a single starting point when capital already covers the Freedom Number", () => {
    const result = calculateFreedomScoreV2(scenarioDInputs);
    expect(result.projectedWealthSeries).toEqual([
      { age: 55, portfolio: 2_900_000 },
    ]);
  });

  it("is empty when starting capital was not provided", () => {
    const result = calculateFreedomScoreV2(scenarioHInputs);
    expect(result.projectedWealthSeries).toEqual([]);
  });
});

describe("FI profile — zero-income 90-cap, definitive and not provisional", () => {
  it("caps at 90 with definitive true and provisional false, and the profile still classifies", () => {
    const result = calculateFreedomScoreV2(scenarioDInputs);
    expect(result.score.total).toBe(90);
    expect(result.score.definitive).toBe(true);
    expect(result.score.provisional).toBe(false);
    expect(dimension(result, "accumulation").status).toBe("not-applicable");

    expect(result.fiProfile.capitalBased.status).toBe("achieved");
    expect(result.fiProfile.passiveIncome.status).toBe("achieved");
    expect(result.fiProfile.coast.status).toBe("achieved");
    expect(result.fiProfile.coast.coastAge).toBe(55);
    expect(result.fiProfile.partial.status).toBe("achieved");
    expect(result.fiProfile.partial.band).toBe("100% or more");
    expect(result.fiProfile.resilience.status).toBe("achieved");
    // Work-optional is in progress, not achieved: the debt leg cannot
    // be evaluated (no income, no debt payments provided).
    expect(result.fiProfile.workOptional.status).toBe("in-progress");
    expect(result.fiProfile.workOptional.legs.debt.passed).toBeNull();
  });
});

describe("carry-forward contract (Phase 1 types only)", () => {
  it("uses the settled sessionStorage key", () => {
    expect(FREEDOM_SCORE_CARRYFORWARD_KEY).toBe(
      "mmd-freedom-score-carryforward-v1",
    );
  });

  it("defines the six spec §4 aspirations with their exact wording", () => {
    expect(FREEDOM_ASPIRATIONS).toHaveLength(6);
    expect(FREEDOM_ASPIRATIONS.map((a) => a.id)).toEqual([
      "traditional-fire",
      "passive-income-fire",
      "coast-fire",
      "barista-fire",
      "fat-fire",
      "lifestyle-freedom",
    ]);
    expect(FREEDOM_ASPIRATIONS[0].description).toBe(
      "I want to stop working and fund my lifestyle through my wealth.",
    );
    expect(FREEDOM_ASPIRATIONS[5].description).toBe(
      "I want the flexibility to work, take breaks or pursue what matters to me without depending entirely on a salary.",
    );
  });

  it("types a BFC → full-calculator payload (assets as one un-split holding, expenses as retirement spending only)", () => {
    const payload: FreedomScoreCarryForwardPayload = {
      source: "basic-freedom-check",
      age: 40,
      investableAssets: { allocation: "not-yet-split", total: 200_000 },
      retirementExpensesAnnual: 60_000,
      withdrawalRate: { value: 0.035, source: "homepage-check" },
      realReturn: { value: 0.05, source: "homepage-check" },
      inflation: { value: 0.025, source: "homepage-check" },
      basicFreeResults: {
        freedomNumber: 1_714_286,
        fiProgress: 0.12,
        projectedWealthAt65: 1_887_278,
        projectedFreedomAge: "Around age 64",
      },
    };
    expect(payload.investableAssets.allocation).toBe("not-yet-split");
    expect(payload.withdrawalRate.value).toBe(0.035);
  });
});
