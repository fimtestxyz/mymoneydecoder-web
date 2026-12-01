/**
 * Questionnaire validation tests: bad input is blocked with named
 * errors, and a complete valid state passes every step plus the
 * engine backbone.
 */
import { describe, expect, it } from "vitest";
import { emptyQuestionnaireState } from "./mapping";
import {
  enginePathToStep,
  validateQuestionnaire,
  validateQuestionnaireStep,
} from "./validation";
import type { QuestionnaireState } from "./types";

const AS_OF = { year: 2026, month: 12 };

/** The same minimal valid individual state as mapping.test.ts. */
function validState(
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

describe("validateQuestionnaireStep", () => {
  it("passes every step for the valid state", () => {
    const state = validState();
    for (let step = 1; step <= 8; step++) {
      expect(validateQuestionnaireStep(state, step)).toEqual([]);
    }
  });

  it("blocks step 1 without consent, age, or target age", () => {
    const errors = validateQuestionnaireStep(emptyQuestionnaireState(), 1);
    const fields = errors.map((e) => e.field);
    expect(fields).toContain("consentGiven");
    expect(fields).toContain("persons[0].age");
    expect(fields).toContain("persons[0].targetFreedomAge");
    expect(fields).toContain("dependants");
    expect(errors.every((e) => e.step === 1)).toBe(true);
  });

  it("blocks a target freedom age before the current age", () => {
    const errors = validateQuestionnaireStep(
      validState((s) => {
        s.persons[0].targetFreedomAge = 35;
      }),
      1,
    );
    expect(errors.some((e) => e.field === "persons[0].targetFreedomAge")).toBe(true);
  });

  it("distinguishes empty from 0: an untouched CPF OA blocks step 2, an explicit 0 does not", () => {
    const untouched = validateQuestionnaireStep(
      validState((s) => {
        s.persons[0].cpfOa = null;
      }),
      2,
    );
    expect(untouched.some((e) => e.field === "persons[0].cpfOa")).toBe(true);
    const explicitZero = validateQuestionnaireStep(
      validState((s) => {
        s.persons[0].cpfOa = 0;
      }),
      2,
    );
    expect(explicitZero.some((e) => e.field === "persons[0].cpfOa")).toBe(false);
  });

  it("rejects a negative money value with a named error", () => {
    const errors = validateQuestionnaireStep(
      validState((s) => {
        s.assets.find((a) => a.kind === "cash")!.value = -5000;
      }),
      2,
    );
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("assets.cash");
    expect(errors[0].message).toContain("must not be negative");
  });

  it("requires liability terms only when the liability exists", () => {
    const noLiability = validateQuestionnaireStep(validState(), 3);
    expect(noLiability).toEqual([]);
    const withLiability = validateQuestionnaireStep(
      validState((s) => {
        const mortgage = s.liabilities.find((l) => l.kind === "mortgage")!;
        mortgage.balance = 200000;
      }),
      3,
    );
    const fields = withLiability.map((e) => e.field);
    expect(fields).toContain("liabilities.mortgage.annualRate");
    expect(fields).toContain("liabilities.mortgage.monthlyRepayment");
    expect(fields).toContain("liabilities.mortgage.remainingYears");
    const complete = validateQuestionnaireStep(
      validState((s) => {
        const mortgage = s.liabilities.find((l) => l.kind === "mortgage")!;
        mortgage.balance = 200000;
        mortgage.annualRate = 0.03;
        mortgage.monthlyRepayment = 1500;
        mortgage.remainingYears = 20;
      }),
      3,
    );
    expect(complete).toEqual([]);
  });

  it("rejects an interest rate above 100%", () => {
    const errors = validateQuestionnaireStep(
      validState((s) => {
        const mortgage = s.liabilities.find((l) => l.kind === "mortgage")!;
        mortgage.balance = 200000;
        mortgage.annualRate = 1.5;
        mortgage.monthlyRepayment = 1500;
        mortgage.remainingYears = 20;
      }),
      3,
    );
    expect(errors.some((e) => e.field === "liabilities.mortgage.annualRate")).toBe(true);
  });

  it("blocks step 4 on a negative CPF LIFE estimate", () => {
    const errors = validateQuestionnaireStep(
      validState((s) => {
        s.persons[0].cpfLifeEstimateMonthly = -100;
      }),
      4,
    );
    expect(errors.some((e) => e.field === "persons[0].cpfLifeEstimateMonthly")).toBe(true);
  });

  it("blocks step 5 when desired is below essential, and when nothing is entered", () => {
    const below = validateQuestionnaireStep(
      validState((s) => {
        const housing = s.expenses.find((e) => e.id === "housing")!;
        housing.essential = 4000;
        housing.desired = 3000;
      }),
      5,
    );
    expect(below.some((e) => e.field === "expenses.housing.desired")).toBe(true);
    const nothing = validateQuestionnaireStep(
      validState((s) => {
        for (const row of s.expenses) {
          row.essential = null;
          row.desired = null;
        }
      }),
      5,
    );
    expect(nothing.some((e) => e.field === "expenses")).toBe(true);
  });

  it("requires stated savings as explicit figures (null blocks, 0 passes)", () => {
    const untouched = validateQuestionnaireStep(
      validState((s) => {
        s.monthlySavings = null;
      }),
      6,
    );
    expect(untouched.some((e) => e.field === "savings.monthlySavings")).toBe(true);
    const zero = validateQuestionnaireStep(
      validState((s) => {
        s.monthlySavings = 0;
      }),
      6,
    );
    expect(zero).toEqual([]);
  });

  it("requires a lump-sum age when the lump sum exists", () => {
    const errors = validateQuestionnaireStep(
      validState((s) => {
        s.lumpSums.push({ id: "lump-1", amount: 50000, atAge: null });
      }),
      6,
    );
    expect(errors.some((e) => e.field === "savings.lumpSums.lump-1.atAge")).toBe(true);
  });

  it("blocks step 8 on an out-of-range withdrawal rate and a missing longevity age", () => {
    const rate = validateQuestionnaireStep(
      validState((s) => {
        s.withdrawalRate = 0.5;
      }),
      8,
    );
    expect(rate.some((e) => e.field === "assumptions.withdrawalRate")).toBe(true);
    const longevity = validateQuestionnaireStep(
      validState((s) => {
        s.persons[0].longevityAge = null;
      }),
      8,
    );
    expect(longevity.some((e) => e.field === "persons[0].longevityAge")).toBe(true);
    const tooSoon = validateQuestionnaireStep(
      validState((s) => {
        s.persons[0].longevityAge = 40;
      }),
      8,
    );
    expect(tooSoon.some((e) => e.field === "persons[0].longevityAge")).toBe(true);
  });

  it("requires the partner's profile fields in household mode", () => {
    const errors = validateQuestionnaireStep(
      validState((s) => {
        s.mode = "household";
      }),
      1,
    );
    expect(errors.some((e) => e.field === "persons[1].age")).toBe(true);
    expect(errors.some((e) => e.field === "persons[1].targetFreedomAge")).toBe(true);
  });
});

describe("validateQuestionnaire (full + engine backbone)", () => {
  it("passes the valid state end to end", () => {
    expect(validateQuestionnaire(validState(), AS_OF)).toEqual([]);
  });

  it("reports step errors before running the engine backbone", () => {
    const errors = validateQuestionnaire(emptyQuestionnaireState(), AS_OF);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.every((e) => e.step >= 1 && e.step <= 8)).toBe(true);
  });

  it("surfaces a cross-field error (part-time end age at or before the target age)", () => {
    // Step 7's own check catches this; the full validation must still
    // surface it with the right field so the review screen can point
    // at the step to fix.
    const errors = validateQuestionnaire(
      validState((s) => {
        s.persons[0].partTimeEndAge = 55;
        s.persons[0].targetFreedomAge = 60;
      }),
      AS_OF,
    );
    expect(errors.some((e) => e.field.includes("partTimeEndAge"))).toBe(true);
  });
});

describe("enginePathToStep", () => {
  it("maps engine paths back to the owning questionnaire step", () => {
    expect(enginePathToStep("persons[0].age")).toBe(1);
    expect(enginePathToStep("persons[0].cpf.oa")).toBe(2);
    expect(enginePathToStep("assets[0].value")).toBe(2);
    expect(enginePathToStep("liabilities[0].annualRate")).toBe(3);
    expect(enginePathToStep("income[0].monthlyAmount")).toBe(4);
    expect(enginePathToStep("persons[0].employmentIncomeMonthly")).toBe(4);
    expect(enginePathToStep("expenses[0].monthlyDesired")).toBe(5);
    expect(enginePathToStep("savings.monthlySavings")).toBe(6);
    expect(enginePathToStep("assumptions.propertyProceeds[0].amount")).toBe(6);
    expect(enginePathToStep("persons[0].retirement.partTimeIncomeMonthly")).toBe(7);
    expect(enginePathToStep("persons[0].longevityAge")).toBe(8);
    expect(enginePathToStep("assumptions.withdrawalRate")).toBe(8);
  });
});
