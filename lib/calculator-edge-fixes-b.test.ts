/**
 * Regression tests for calculator defect fixes B1–B13 (audit round B).
 * Engine-level where possible; component display helpers are tested
 * through their exported formatters.
 */
import { describe, expect, it } from "vitest";
import {
  calculateBlueprint,
  incomeAtMonth,
  simulate,
} from "./blueprint-engine/engine";
import {
  fiProgressDisplayPercent,
  resilienceScore,
  scoreBlueprint,
} from "./blueprint-engine/score";
import { validateBlueprintInputs } from "./blueprint-engine/validate";
import { baseInputs, cloneInputs } from "./blueprint-engine/test-fixtures";
import {
  buildBlueprintInputs,
  emptyQuestionnaireState,
} from "./blueprint-questionnaire/mapping";
import { sanitizeQuestionnaireDraft } from "./blueprint-questionnaire/storage";
import type { QuestionnaireState } from "./blueprint-questionnaire/types";
import {
  validateQuestionnaireStep,
} from "./blueprint-questionnaire/validation";
import {
  derivedChargeableIncome,
  srsDecision,
  taxOnChargeableIncome,
  type SrsInputs,
} from "./srs-calculator";
import {
  allocationDollars,
  cashOutcome,
  formatSignedSGD,
} from "./cash-allocation-calculator";
import {
  calculatePassiveIncome,
  clampPassiveYield,
  formatCoveragePercent,
  formatPassiveSGD,
  sanitizePassiveDraft,
} from "./passive-income-calculator";
import {
  formatFundedPercent,
  fundedPercent,
  resolveFireAges,
  type FireInputs,
} from "./fire-calculator";
import {
  calculateNetWorth,
  formatNetWorthSGD,
} from "./net-worth-calculator";
import {
  formatRtsFareSGD,
  rtsJbMonthlyDisplay,
} from "@/components/RtsLifestyleCalculator";

const AS_OF = { year: 2026, month: 12 };

function filledState(
  mutate?: (state: QuestionnaireState) => void,
): QuestionnaireState {
  const state = emptyQuestionnaireState();
  state.consentGiven = true;
  state.dependants = 0;
  const p = state.persons[0];
  p.age = 40;
  p.targetFreedomAge = 60;
  p.longevityAge = 90;
  p.employmentIncomeMonthly = 10000;
  p.cpfOa = 100000;
  p.cpfSaRa = 50000;
  p.partTimeIncomeMonthly = 0;
  state.monthlySavings = 1000;
  state.monthlyInvestment = 2000;
  state.assets.find((a) => a.kind === "cash")!.value = 100000;
  state.expenses.find((e) => e.id === "housing")!.essential = 2000;
  state.expenses.find((e) => e.id === "housing")!.desired = 3000;
  if (mutate) mutate(state);
  return state;
}

describe("B1 debt is never forgiven at tenure end", () => {
  it("keeps repaying past remainingMonths until the balance is 0", () => {
    const inputs = cloneInputs(baseInputs());
    // S$12,000 at 0%, S$1,000/mo, stated tenure only 2 months.
    // Cash flow while repaying: 10,000 - 5,000 - 1,000 = +4,000/mo
    // on investable S$300,000. Forgiveness at month 2 would give
    // +5,000 from month 2; correct is +4,000 for 12 months.
    inputs.liabilities = [
      {
        id: "loan",
        owner: "p1",
        kind: "personal",
        balance: 12000,
        annualRate: 0,
        monthlyRepayment: 1000,
        remainingMonths: 2,
      },
    ];
    const sim = simulate(inputs, [240]);
    expect(sim.eligibleByMonth[0]).toBe(304000);
    expect(sim.eligibleByMonth[1]).toBe(308000);
    expect(sim.eligibleByMonth[2]).toBe(312000);
    expect(sim.eligibleByMonth[11]).toBe(348000);
    // Balance cleared after month 11: full S$5,000 surplus resumes.
    expect(sim.eligibleByMonth[12]).toBe(353000);
  });

  it("repayment below interest keeps being paid past tenure; sim terminates", () => {
    const inputs = cloneInputs(baseInputs());
    inputs.liabilities = [
      {
        id: "loan",
        owner: "p1",
        kind: "credit-card",
        balance: 10000,
        annualRate: 0.12,
        monthlyRepayment: 50,
        remainingMonths: 1,
      },
    ];
    const sim = simulate(inputs, [240]);
    // Month 2 still pays S$50: 10,000 - 5,000 - 50 = +4,950.
    expect(sim.eligibleByMonth[2] - sim.eligibleByMonth[1]).toBe(4950);
    expect(sim.eligibleByMonth.length).toBeLessThanOrEqual(600);
    expect(sim.eligibleByMonth.every(Number.isFinite)).toBe(true);
  });

  it("repayment S$0 with a balance: no crash, no NaN, bounded horizon", () => {
    const inputs = cloneInputs(baseInputs());
    inputs.liabilities = [
      {
        id: "loan",
        owner: "p1",
        kind: "personal",
        balance: 50000,
        annualRate: 0.06,
        monthlyRepayment: 0,
        remainingMonths: 0,
      },
    ];
    const sim = simulate(inputs, [240]);
    expect(sim.eligibleByMonth.every(Number.isFinite)).toBe(true);
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(true);
  });

  it("month-zero contribution counts repayment even at tenure 0", () => {
    const inputs = cloneInputs(baseInputs());
    inputs.liabilities = [
      {
        id: "loan",
        owner: "p1",
        kind: "personal",
        balance: 12000,
        annualRate: 0,
        monthlyRepayment: 1000,
        remainingMonths: 0,
      },
    ];
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.currentMonthlyContribution).toBe(4000);
    }
  });
});

describe("B2 full retirement counts no part-time income", () => {
  it("engine gates part-time income on mode", () => {
    const full = cloneInputs(baseInputs());
    full.persons[0].retirement = {
      mode: "full",
      partTimeIncomeMonthly: 5000,
    };
    expect(incomeAtMonth(full, 0, [0])).toBe(0);
    const partial = cloneInputs(baseInputs());
    partial.persons[0].retirement = {
      mode: "partial",
      partTimeIncomeMonthly: 5000,
    };
    expect(incomeAtMonth(partial, 0, [0])).toBe(5000);
  });

  it("mapping zeroes part-time + business-after-retirement in full mode", () => {
    const state = filledState((s) => {
      s.persons[0].retirementMode = "full";
      s.persons[0].partTimeIncomeMonthly = 3000;
      s.persons[0].businessAfterRetirementMonthly = 2000;
    });
    const inputs = buildBlueprintInputs(state, AS_OF);
    expect(inputs.persons[0].retirement.partTimeIncomeMonthly).toBe(0);
    const partial = filledState((s) => {
      s.persons[0].retirementMode = "partial";
      s.persons[0].partTimeIncomeMonthly = 3000;
      s.persons[0].businessAfterRetirementMonthly = 2000;
    });
    expect(
      buildBlueprintInputs(partial, AS_OF).persons[0].retirement
        .partTimeIncomeMonthly,
    ).toBe(5000);
  });
});

describe("B3 zero spending does not score as funded", () => {
  it("FI progress and passive coverage are 0, not 1, at zero desired", () => {
    const inputs = cloneInputs(baseInputs());
    inputs.expenses = [
      {
        id: "living",
        owner: "shared",
        kind: "living",
        monthlyEssential: 0,
        monthlyDesired: 0,
      },
    ];
    inputs.income = [
      {
        id: "div",
        owner: "p1",
        kind: "dividends",
        monthlyAmount: 1000,
        reliability: "actual",
      },
    ];
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.fiProgressDesired).toBe(0);
      expect(outcome.result.fiProgressEssential).toBe(0);
      expect(outcome.result.passiveCoverage.totalRatio).toBe(0);
      expect(outcome.result.passiveCoverage.reliableRatio).toBe(0);
      const byId = Object.fromEntries(
        outcome.result.score.components.map((c) => [c.id, c.score]),
      );
      expect(byId["fi-progress"]).toBe(0);
      expect(byId["passive-coverage"]).toBe(0);
    }
  });

  it("essential 0: resilience full with cash, 0 without, no cliff at S$1", () => {
    const withCash = cloneInputs(baseInputs());
    withCash.expenses[0].monthlyEssential = 0;
    const a = calculateBlueprint(withCash);
    expect(a.ok).toBe(true);
    if (a.ok) {
      expect(a.result.emergencyMonths).toBe(120); // capped, serialisable (was Infinity)
      expect(
        a.result.score.components.find((c) => c.id === "resilience")?.score,
      ).toBe(100);
    }
    const noCash = cloneInputs(baseInputs());
    noCash.expenses[0].monthlyEssential = 0;
    noCash.assets = noCash.assets.filter((x) => x.kind !== "cash");
    const b = calculateBlueprint(noCash);
    expect(b.ok).toBe(true);
    if (b.ok) {
      expect(b.result.emergencyMonths).toBe(0);
      expect(
        b.result.score.components.find((c) => c.id === "resilience")?.score,
      ).toBe(0);
    }
    // Essential S$1 with the same cash: also full — monotonic, no cliff.
    const oneDollar = cloneInputs(baseInputs());
    oneDollar.expenses[0].monthlyEssential = 1;
    const c = calculateBlueprint(oneDollar);
    expect(c.ok).toBe(true);
    if (c.ok) {
      expect(
        c.result.score.components.find((x) => x.id === "resilience")?.score,
      ).toBe(100);
    }
    expect(resilienceScore(Number.POSITIVE_INFINITY)).toBe(100);
  });

  it("questionnaire step 5 requires a desired total above S$0", () => {
    const zero = filledState((s) => {
      for (const row of s.expenses) {
        row.essential = 0;
        row.desired = 0;
      }
    });
    const errors = validateQuestionnaireStep(zero, 5);
    expect(errors.some((e) => e.field === "expenses")).toBe(true);
    expect(validateQuestionnaireStep(filledState(), 5)).toEqual([]);
  });
});

describe("B4 cross-field validation", () => {
  it("engine: target age beyond longevity is an error", () => {
    const inputs = cloneInputs(baseInputs());
    inputs.persons[0].targetFreedomAge = 95; // longevity 90
    const errors = validateBlueprintInputs(inputs);
    expect(
      errors.some((e) => e.path === "persons[0].targetFreedomAge"),
    ).toBe(true);
  });

  it("engine: lump / property arrival ages must be finite and in range", () => {
    for (const atAge of [30, 95, Number.NaN]) {
      const inputs = cloneInputs(baseInputs());
      inputs.savings.lumpSums = [{ amount: 10000, atAge }];
      expect(
        validateBlueprintInputs(inputs).some((e) =>
          e.path.includes("lumpSums[0].atAge"),
        ),
      ).toBe(true);
      const prop = cloneInputs(baseInputs());
      prop.assumptions.propertyProceeds = [
        { amount: 10000, atAge, include: true },
      ];
      expect(
        validateBlueprintInputs(prop).some((e) =>
          e.path.includes("propertyProceeds[0].atAge"),
        ),
      ).toBe(true);
    }
    const ok = cloneInputs(baseInputs());
    ok.savings.lumpSums = [{ amount: 10000, atAge: 90 }];
    expect(validateBlueprintInputs(ok)).toEqual([]);
  });

  it("engine: NaN income start/end ages are rejected, not ignored", () => {
    const inputs = cloneInputs(baseInputs());
    inputs.income = [
      {
        id: "div",
        owner: "p1",
        kind: "dividends",
        monthlyAmount: 100,
        reliability: "actual",
        startAge: Number.NaN,
      },
    ];
    expect(
      validateBlueprintInputs(inputs).some((e) =>
        e.path.includes("income[0].startAge"),
      ),
    ).toBe(true);
    const future = cloneInputs(baseInputs());
    future.savings.futureIncomeChanges = [
      {
        id: "f",
        owner: "p1",
        kind: "other-retirement",
        monthlyAmount: 100,
        reliability: "future",
        startAge: Number.NaN,
      },
    ];
    expect(
      validateBlueprintInputs(future).some((e) =>
        e.path.includes("futureIncomeChanges[0].startAge"),
      ),
    ).toBe(true);
  });

  it("questionnaire: lump/property/future-income ages and target vs longevity", () => {
    const lumpLate = filledState((s) => {
      s.lumpSums = [{ id: "l1", amount: 50000, atAge: 95 }];
    });
    expect(
      validateQuestionnaireStep(lumpLate, 6).some((e) =>
        e.field.includes("lumpSums.l1.atAge"),
      ),
    ).toBe(true);
    const lumpNaN = filledState((s) => {
      s.lumpSums = [{ id: "l1", amount: 50000, atAge: Number.NaN }];
    });
    expect(
      validateQuestionnaireStep(lumpNaN, 6).some((e) =>
        e.field.includes("lumpSums.l1.atAge"),
      ),
    ).toBe(true);
    const propEarly = filledState((s) => {
      s.propertyProceedsInclude = true;
      s.propertyProceedsAmount = 100000;
      s.propertyProceedsAtAge = 30;
    });
    expect(
      validateQuestionnaireStep(propEarly, 6).some(
        (e) => e.field === "assumptions.propertyProceeds.atAge",
      ),
    ).toBe(true);
    const futureNaN = filledState((s) => {
      s.futureIncomeChanges = [
        {
          id: "f1",
          kind: "other-retirement",
          monthlyAmount: 500,
          reliability: "future",
          startAge: Number.NaN,
          owner: "person-1",
        },
      ];
    });
    expect(
      validateQuestionnaireStep(futureNaN, 6).some((e) =>
        e.field.includes("futureIncomeChanges.f1.startAge"),
      ),
    ).toBe(true);
    const targetLate = filledState((s) => {
      s.persons[0].targetFreedomAge = 95;
    });
    expect(
      validateQuestionnaireStep(targetLate, 8).some(
        (e) => e.field === "persons[0].targetFreedomAge",
      ),
    ).toBe(true);
  });

  it("employment income stops at longevity", () => {
    const inputs = cloneInputs(baseInputs());
    inputs.persons[0].longevityAge = 50; // age 40: alive for m < 120
    expect(incomeAtMonth(inputs, 119, [10000])).toBe(10000);
    expect(incomeAtMonth(inputs, 120, [10000])).toBe(0);
  });
});

function srs(overrides: Partial<SrsInputs> = {}): SrsInputs {
  return {
    age: 40,
    status: "citizenPR",
    annualIncome: 120000,
    chargeableIncome: 100000,
    existingReliefs: 0,
    contribution: 15300,
    targetFireAge: 50,
    monthlyExpenses: 5000,
    investableAssets: 500000,
    ...overrides,
  };
}

describe("B5/B6 SRS zero-tax and relief floor", () => {
  it("zero tax saving: suggested partial 0 and no-benefit verdict", () => {
    const r = srsDecision(srs({ chargeableIncome: 15000 }));
    expect(r.taxSaving).toBe(0);
    expect(r.suggestedPartial).toBe(0);
    expect(r.verdict).toBe("no-benefit");
    expect(r.reasons.join(" ")).toContain("no tax benefit");
    expect(r.reasons.join(" ")).not.toContain("partial contribution of about");
    const atFloor = srsDecision(srs({ chargeableIncome: 20000 }));
    expect(atFloor.taxSaving).toBe(0);
    expect(atFloor.verdict).toBe("no-benefit");
    expect(atFloor.suggestedPartial).toBe(0);
  });

  it("suggested partial capped to relief earning above 0%; waste flagged", () => {
    // Chargeable 25,000: only 5,000 sits above the S$20,000 floor.
    // Tax without = 5,000 x 2% = S$100; with full relief = S$0.
    const r = srsDecision(srs({ chargeableIncome: 25000 }));
    expect(r.taxSaving).toBe(100);
    expect(r.taxBenefitingContribution).toBe(5000);
    expect(r.wastedReliefAmount).toBe(10300);
    expect(r.suggestedPartial).toBeLessThanOrEqual(5000);
    expect(r.reasons.join(" ")).toContain("wasted against the S$20,000");
  });

  it("derived chargeable caps reliefs at S$80,000", () => {
    expect(derivedChargeableIncome(200000, 100000)).toBe(120000);
    expect(derivedChargeableIncome(100000, 30000)).toBe(70000);
    expect(derivedChargeableIncome(50000, 90000)).toBe(0);
  });
});

describe("B7 cash outcome only at 100%", () => {
  const rates = {
    savings: 2,
    "fixed-deposits": 2,
    "tbills-ssbs": 2,
    "cash-management": 2,
    "long-term-investments": 2,
  } as const;
  it("200% allocation outcome is flagged incomplete", () => {
    const over = allocationDollars(100000, {
      savings: 100,
      "fixed-deposits": 100,
    });
    expect(over.percentageTotal).toBe(200);
    expect(cashOutcome(over, rates).isComplete).toBe(false);
    const complete = allocationDollars(100000, { savings: 100 });
    expect(cashOutcome(complete, rates).isComplete).toBe(true);
    const under = allocationDollars(100000, { savings: 50 });
    expect(cashOutcome(under, rates).isComplete).toBe(false);
  });
  it("negative uplift formats sign-aware, never +S$-250", () => {
    expect(formatSignedSGD(-250)).toBe("−S$250");
    expect(formatSignedSGD(250)).toBe("+S$250");
    expect(formatSignedSGD(0)).toBe("S$0");
  });
});

describe("B8 passive typed yield clamped to limits used", () => {
  it("clampPassiveYield caps at engine and UI limits", () => {
    expect(clampPassiveYield(1)).toBe(0.25);
    expect(clampPassiveYield(1, 0.12)).toBe(0.12);
    expect(clampPassiveYield(0.04, 0.12)).toBe(0.04);
    expect(clampPassiveYield(Number.NaN)).toBe(0);
    expect(clampPassiveYield(-0.5)).toBe(0);
  });
  it("draft restore sanitises numbers and yield", () => {
    const draft = sanitizePassiveDraft(
      {
        investablePortfolio: -5,
        annualYield: 1,
        otherMonthlyPassiveIncome: 100,
        monthlyIncomeNeed: 5000,
      },
      0.12,
    );
    expect(draft).toEqual({
      investablePortfolio: 0,
      annualYield: 0.12,
      otherMonthlyPassiveIncome: 100,
      monthlyIncomeNeed: 5000,
    });
    expect(sanitizePassiveDraft({ annualYield: "x" })).toBeNull();
    expect(sanitizePassiveDraft(null)).toBeNull();
    expect(sanitizePassiveDraft([1, 2])).toBeNull();
  });
});

function fire(overrides: Partial<FireInputs> = {}): FireInputs {
  return {
    currentAge: 40,
    targetFireAge: 50,
    investableAssets: 500000,
    annualSpending: 120000,
    annualInvestment: 36000,
    expectedReturn: 0.06,
    inflation: 0.025,
    withdrawalRate: 0.04,
    ...overrides,
  };
}

describe("B9 FIRE zero spending and age limits", () => {
  it("zero spending: Freedom Number S$0 is 100% funded", () => {
    expect(fundedPercent(fire({ annualSpending: 0 }))).toBe(100);
    expect(
      fundedPercent(fire({ annualSpending: 0, investableAssets: 0 })),
    ).toBe(100);
    // Withdrawal rate 0 (infinite number) stays 0%.
    expect(fundedPercent(fire({ withdrawalRate: 0 }))).toBe(0);
  });
  it("age 80 current does not force target 81", () => {
    const limits = {
      current: { min: 18, max: 80 },
      target: { min: 25, max: 80 },
    };
    expect(resolveFireAges(80, 50, limits)).toEqual({
      currentAge: 80,
      targetFireAge: 80,
    });
    expect(resolveFireAges(79, 50, limits).targetFireAge).toBe(80);
    expect(resolveFireAges(40, 30, limits).targetFireAge).toBe(41);
    expect(resolveFireAges(40, 90, limits).targetFireAge).toBe(80);
  });
});

describe("B10/B11 rounding and sign displays", () => {
  it("FI progress 99.6% displays 99%, not 100%", () => {
    expect(fiProgressDisplayPercent(0.996)).toBe(99);
    expect(fiProgressDisplayPercent(0.9999)).toBe(99);
    expect(fiProgressDisplayPercent(1)).toBe(100);
    expect(fiProgressDisplayPercent(1.2)).toBe(120);
    expect(fiProgressDisplayPercent(Number.NaN)).toBe(0);
  });
  it("coverage 99.96% displays 99.9%, not 100%", () => {
    expect(formatCoveragePercent(0.9996)).toBe("99.9%");
    expect(formatCoveragePercent(1)).toBe("100%");
    expect(formatCoveragePercent(0.5)).toBe("50%");
    expect(formatFundedPercent(99.96)).toBe("99.9%");
    expect(formatFundedPercent(100)).toBe("100.0%");
  });
  it("passive gap S$0.40 displays <S$1, not S$0", () => {
    expect(formatPassiveSGD(0.4)).toBe("<S$1");
    expect(formatPassiveSGD(-0.4)).toBe("−<S$1");
    expect(formatPassiveSGD(0)).toBe("S$0");
    expect(formatPassiveSGD(-500)).toBe("−S$500");
  });
  it("RTS fare S$5.50 displays at 2dp", () => {
    expect(formatRtsFareSGD(5.5)).toBe("S$5.50");
    expect(formatRtsFareSGD(6)).toBe("S$6.00");
  });
  it("negative net worth displays −S$500,000", () => {
    expect(formatNetWorthSGD(-500000)).toBe("−S$500,000");
    expect(formatNetWorthSGD(500000)).toBe("S$500,000");
  });
  it("RTS JB month display floors at S$0 with floored flag", () => {
    expect(rtsJbMonthlyDisplay(-200)).toEqual({ display: 0, floored: true });
    expect(rtsJbMonthlyDisplay(900)).toEqual({ display: 900, floored: false });
  });
});

describe("B12 corrupted Freedom plan draft shape validation", () => {
  it("valid draft round-trips", () => {
    const state = filledState();
    const restored = sanitizeQuestionnaireDraft(
      JSON.parse(JSON.stringify(state)),
    );
    expect(restored).not.toBeNull();
    expect(restored?.persons[0].age).toBe(40);
    expect(restored?.expenses.length).toBe(state.expenses.length);
  });
  it("wrong-shaped drafts fall back (null), never crash", () => {
    expect(sanitizeQuestionnaireDraft(null)).toBeNull();
    expect(sanitizeQuestionnaireDraft("x")).toBeNull();
    expect(
      sanitizeQuestionnaireDraft({ version: 1, persons: "nope" }),
    ).toBeNull();
    const badExpenses = JSON.parse(JSON.stringify(filledState()));
    badExpenses.expenses = "nope";
    expect(sanitizeQuestionnaireDraft(badExpenses)).toBeNull();
    const badPerson = JSON.parse(JSON.stringify(filledState()));
    badPerson.persons[0].age = "forty";
    expect(sanitizeQuestionnaireDraft(badPerson)).toBeNull();
    const badRate = JSON.parse(JSON.stringify(filledState()));
    badRate.inflation = "high";
    expect(sanitizeQuestionnaireDraft(badRate)).toBeNull();
  });
  it("missing newer fields get defaults; malformed metadata dropped", () => {
    const draft = JSON.parse(JSON.stringify(filledState()));
    delete draft.fundingApproach;
    delete draft.basicFreeResults;
    draft.freeResults = { freedomScore: "x" };
    draft.carriedFields = ["a", 42, "b"];
    const restored = sanitizeQuestionnaireDraft(draft);
    expect(restored).not.toBeNull();
    expect(restored?.fundingApproach).toBeNull();
    expect(restored?.freeResults).toBeNull();
    expect(restored?.carriedFields).toEqual(["a", "b"]);
  });
});

describe("B13 NaN guards", () => {
  it("scoreBlueprint with NaN inputs totals finite, components 0", () => {
    const score = scoreBlueprint({
      fiProgress: Number.NaN,
      passiveCoverage: Number.NaN,
      emergencyMonths: Number.NaN,
      freedomMonthsFromAsOf: Number.NaN,
      targetMonthOffset: Number.NaN,
      horizonMonths: Number.NaN,
    });
    expect(Number.isFinite(score.total)).toBe(true);
    expect(score.total).toBe(0);
    expect(score.components.every((c) => Number.isFinite(c.score))).toBe(true);
  });
  it("SRS NaN chargeable/contribution never NaN out", () => {
    expect(taxOnChargeableIncome(Number.NaN)).toBe(0);
    const r = srsDecision(
      srs({ chargeableIncome: Number.NaN, contribution: Number.NaN }),
    );
    for (const v of [
      r.taxSaving,
      r.suggestedPartial,
      r.averageRate,
      r.futureValueAt64,
      r.monthsOfExpenses,
    ]) {
      expect(Number.isFinite(v)).toBe(true);
    }
    const noBenefit = srsDecision(srs({ chargeableIncome: Number.NaN }));
    expect(noBenefit.taxSaving).toBe(0);
    expect(noBenefit.verdict).toBe("no-benefit");
  });
  it("FIRE NaN assets/spending never NaN funded", () => {
    expect(fundedPercent(fire({ investableAssets: Number.NaN }))).toBe(0);
    expect(Number.isFinite(fundedPercent(fire({ annualSpending: Number.NaN })))).toBe(true);
  });
  it("passive and net-worth NaN inputs stay finite", () => {
    const p = calculatePassiveIncome({
      investablePortfolio: Number.NaN,
      annualYield: Number.NaN,
      otherMonthlyPassiveIncome: Number.NaN,
      monthlyIncomeNeed: Number.NaN,
    });
    expect(Number.isFinite(p.totalMonthlyPassiveIncome)).toBe(true);
    expect(p.coveragePercent).toBeNull();
    const nw = calculateNetWorth({
      cashSavings: Number.NaN,
      cpf: 0,
      investments: 0,
      propertyValue: 0,
      otherAssets: 0,
      homeLoan: 500000,
      otherLoans: 0,
      creditCardDebt: 0,
    });
    expect(nw.netWorth).toBe(-500000);
    expect(formatNetWorthSGD(nw.netWorth)).toBe("−S$500,000");
  });
});
