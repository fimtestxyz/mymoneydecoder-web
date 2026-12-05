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
  type FreedomScoreV2Inputs,
  type FlexibilityScenarioId,
} from "./freedom-score-v2";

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

  it("marks the overall score provisional and does not redistribute the 10%", () => {
    // 35 + 25 + 20 + 0 (N/A) + 10 = 90 — the missing 10% is not re-weighted.
    expect(result.score.total).toBe(90);
    expect(result.score.provisional).toBe(true);
    expect(result.score.provisionalDimensions).toEqual(["accumulation"]);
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
