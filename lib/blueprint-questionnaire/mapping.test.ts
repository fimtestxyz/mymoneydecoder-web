/**
 * Mapping tests: questionnaire state → engine inputs.
 * Covers the CPF mirror (the Phase 1 follow-up), the folding rules,
 * and household no-double-counting through the questionnaire mapping.
 */
import { describe, expect, it } from "vitest";
import { calculateBlueprint } from "../blueprint-engine/engine";
import { validateBlueprintInputs } from "../blueprint-engine/validate";
import {
  assertCpfMirror,
  buildBlueprintInputs,
  checkCpfMirror,
  emptyQuestionnaireState,
} from "./mapping";
import type { QuestionnaireState } from "./types";

const AS_OF = { year: 2026, month: 12 };

/** A minimal valid individual state: 40, target 60, longevity 90. */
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
  state.expenses.find((e) => e.id === "groceries")!.essential = 1000;
  state.expenses.find((e) => e.id === "groceries")!.desired = 2000;
  if (mutate) mutate(state);
  return state;
}

describe("buildBlueprintInputs", () => {
  it("produces valid engine inputs for the filled individual state", () => {
    const inputs = buildBlueprintInputs(filledState(), AS_OF);
    expect(validateBlueprintInputs(inputs)).toEqual([]);
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      // Net worth: cash 100,000 + CPF 150,000 = 250,000, no liabilities.
      expect(outcome.result.netWorth).toBe(250000);
      expect(outcome.result.totalAssets).toBe(250000);
      // Investable: cash only (CPF is not investable).
      expect(outcome.result.investableAssets).toBe(100000);
      // Desired spending 5,000/mo → FI target 5,000*12/0.04.
      expect(outcome.result.fiTargetDesired).toBe(1500000);
      expect(outcome.result.fiTargetEssential).toBe(900000);
    }
  });

  it("writes CPF from one input to BOTH Person.cpf and the cpf-kind assets", () => {
    const inputs = buildBlueprintInputs(filledState(), AS_OF);
    expect(inputs.persons[0].cpf.oa).toBe(100000);
    expect(inputs.persons[0].cpf.saRa).toBe(50000);
    const oaAsset = inputs.assets.find((a) => a.kind === "cpf-oa");
    const saRaAsset = inputs.assets.find((a) => a.kind === "cpf-sa-ra");
    expect(oaAsset?.value).toBe(100000);
    expect(oaAsset?.owner).toBe("person-1");
    expect(saRaAsset?.value).toBe(50000);
    expect(saRaAsset?.owner).toBe("person-1");
    expect(checkCpfMirror(inputs)).toEqual([]);
  });

  it("assertCpfMirror throws when the mirror is broken by hand", () => {
    const inputs = buildBlueprintInputs(filledState(), AS_OF);
    // Simulate a caller drifting the asset without the Person field.
    inputs.assets.find((a) => a.kind === "cpf-oa")!.value = 90000;
    const problems = checkCpfMirror(inputs);
    expect(problems.length).toBe(1);
    expect(problems[0]).toContain("cpf.oa");
    expect(() => assertCpfMirror(inputs)).toThrow(/CPF mirror broken/);
    // And the untouched inputs pass.
    expect(() =>
      assertCpfMirror(buildBlueprintInputs(filledState(), AS_OF)),
    ).not.toThrow();
  });

  it("omits zero CPF asset entries (no phantom assets) but still mirrors", () => {
    const inputs = buildBlueprintInputs(
      filledState((s) => {
        s.persons[0].cpfOa = 0;
        s.persons[0].cpfSaRa = 0;
      }),
      AS_OF,
    );
    expect(inputs.assets.find((a) => a.kind === "cpf-oa")).toBeUndefined();
    expect(inputs.assets.find((a) => a.kind === "cpf-sa-ra")).toBeUndefined();
    expect(checkCpfMirror(inputs)).toEqual([]);
  });

  it("folds other active income into employment income", () => {
    const inputs = buildBlueprintInputs(
      filledState((s) => {
        s.persons[0].otherActiveIncomeMonthly = 1500;
      }),
      AS_OF,
    );
    expect(inputs.persons[0].employmentIncomeMonthly).toBe(11500);
    expect(inputs.persons[0].businessIncomeMonthly).toBe(0);
  });

  it("adds business income after retirement to part-time income (partial mode only)", () => {
    // B2 fix: full retirement zeroes post-retirement working income,
    // so the folding rule applies in partial mode; the same figures
    // in full mode map to 0.
    const inputs = buildBlueprintInputs(
      filledState((s) => {
        s.persons[0].retirementMode = "partial";
        s.persons[0].partTimeIncomeMonthly = 1000;
        s.persons[0].businessAfterRetirementMonthly = 2000;
      }),
      AS_OF,
    );
    expect(inputs.persons[0].retirement.partTimeIncomeMonthly).toBe(3000);
    const full = buildBlueprintInputs(
      filledState((s) => {
        s.persons[0].retirementMode = "full";
        s.persons[0].partTimeIncomeMonthly = 1000;
        s.persons[0].businessAfterRetirementMonthly = 2000;
      }),
      AS_OF,
    );
    expect(full.persons[0].retirement.partTimeIncomeMonthly).toBe(0);
  });

  it("omits zero-balance liabilities entirely (no terms to get wrong)", () => {
    const inputs = buildBlueprintInputs(filledState(), AS_OF);
    expect(inputs.liabilities).toEqual([]);
  });

  it("converts liability tenure from years to months", () => {
    const inputs = buildBlueprintInputs(
      filledState((s) => {
        const mortgage = s.liabilities.find((l) => l.kind === "mortgage")!;
        mortgage.balance = 200000;
        mortgage.annualRate = 0.03;
        mortgage.monthlyRepayment = 1500;
        mortgage.remainingYears = 20;
      }),
      AS_OF,
    );
    expect(inputs.liabilities).toHaveLength(1);
    expect(inputs.liabilities[0].remainingMonths).toBe(240);
    expect(inputs.liabilities[0].annualRate).toBe(0.03);
    expect(validateBlueprintInputs(inputs)).toEqual([]);
  });

  it("counts a category with desired but no essential fully as essential", () => {
    const inputs = buildBlueprintInputs(
      filledState((s) => {
        const groceries = s.expenses.find((e) => e.id === "groceries")!;
        groceries.essential = null;
        groceries.desired = 2000;
      }),
      AS_OF,
    );
    const line = inputs.expenses.find((e) => e.kind === "groceries")!;
    expect(line.monthlyEssential).toBe(2000);
    expect(line.monthlyDesired).toBe(2000);
  });

  it("passes stated savings through without adding them to the cash-flow contribution", () => {
    const inputs = buildBlueprintInputs(filledState(), AS_OF);
    expect(inputs.savings.monthlySavings).toBe(1000);
    expect(inputs.savings.monthlyInvestment).toBe(2000);
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.statedMonthlySavings).toBe(1000);
      expect(outcome.result.statedMonthlyInvestment).toBe(2000);
      // Cash-flow contribution: income 10,000 − desired 5,000 = 5,000
      // (stated savings are NOT added on top).
      expect(outcome.result.currentMonthlyContribution).toBe(5000);
    }
  });
});

describe("household mapping — no double counting", () => {
  function householdState(): QuestionnaireState {
    return filledState((s) => {
      s.mode = "household";
      const partner = s.persons[1];
      partner.age = 38;
      partner.targetFreedomAge = 58;
      partner.longevityAge = 90;
      partner.employmentIncomeMonthly = 8000;
      partner.cpfOa = 60000;
      partner.cpfSaRa = 40000;
      partner.partTimeIncomeMonthly = 0;
      // A shared asset and a per-person asset.
      s.assets.find((a) => a.kind === "stocks-etfs")!.value = 200000;
      s.assets.find((a) => a.kind === "stocks-etfs")!.owner = "shared";
      s.assets.find((a) => a.kind === "bonds")!.value = 50000;
      s.assets.find((a) => a.kind === "bonds")!.owner = "person-2";
      // A shared liability.
      const mortgage = s.liabilities.find((l) => l.kind === "mortgage")!;
      mortgage.balance = 100000;
      mortgage.annualRate = 0.03;
      mortgage.monthlyRepayment = 1000;
      mortgage.remainingYears = 10;
      mortgage.owner = "shared";
    });
  }

  it("counts a shared asset once and attributes per-person assets to one person", () => {
    const inputs = buildBlueprintInputs(householdState(), AS_OF);
    expect(validateBlueprintInputs(inputs)).toEqual([]);
    expect(checkCpfMirror(inputs)).toEqual([]);
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      // Assets: cash 100,000 + shared stocks 200,000 + partner bonds
      // 50,000 + CPF p1 150,000 + CPF p2 100,000 = 600,000.
      // Shared stocks counted once, not twice.
      expect(outcome.result.totalAssets).toBe(600000);
      expect(outcome.result.totalLiabilities).toBe(100000);
      expect(outcome.result.netWorth).toBe(500000);
      // Investable: cash + stocks + bonds (CPF excluded).
      expect(outcome.result.investableAssets).toBe(350000);
    }
  });

  it("keeps each partner's CPF mirror separate", () => {
    const inputs = buildBlueprintInputs(householdState(), AS_OF);
    expect(inputs.persons[1].cpf.oa).toBe(60000);
    const p2oa = inputs.assets.find(
      (a) => a.kind === "cpf-oa" && a.owner === "person-2",
    );
    expect(p2oa?.value).toBe(60000);
    expect(checkCpfMirror(inputs)).toEqual([]);
  });

  it("keeps household expenses as one shared set, not one per person", () => {
    const inputs = buildBlueprintInputs(householdState(), AS_OF);
    // Two categories, each one shared line.
    expect(inputs.expenses).toHaveLength(2);
    expect(inputs.expenses.every((e) => e.owner === "shared")).toBe(true);
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      // Desired spending is 5,000/mo once — not doubled to 10,000.
      expect(outcome.result.desiredMonthlySpending).toBe(5000);
    }
  });

  it("lets partners keep different target freedom ages", () => {
    const inputs = buildBlueprintInputs(householdState(), AS_OF);
    expect(inputs.persons[0].targetFreedomAge).toBe(60);
    expect(inputs.persons[1].targetFreedomAge).toBe(58);
    expect(validateBlueprintInputs(inputs)).toEqual([]);
  });

  it("attributes income reliability per line in household mode", () => {
    const inputs = buildBlueprintInputs(
      householdState(),
      AS_OF,
    );
    expect(inputs.income).toEqual([]);
    const withIncome = filledState((s) => {
      s.mode = "household";
      const partner = s.persons[1];
      partner.age = 38;
      partner.targetFreedomAge = 58;
      partner.longevityAge = 90;
      partner.employmentIncomeMonthly = 8000;
      partner.cpfOa = 0;
      partner.cpfSaRa = 0;
      partner.partTimeIncomeMonthly = 0;
      const dividends = s.income.find((l) => l.kind === "dividends")!;
      dividends.monthlyAmount = 400;
      dividends.reliability = "actual";
      dividends.owner = "person-2";
    });
    const inputs2 = buildBlueprintInputs(withIncome, AS_OF);
    expect(inputs2.income).toHaveLength(1);
    expect(inputs2.income[0].owner).toBe("person-2");
    expect(inputs2.income[0].reliability).toBe("actual");
    const outcome = calculateBlueprint(inputs2);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      // 400/mo actual passive → 4,800/year actual.
      expect(outcome.result.passiveCoverage.annualActual).toBe(4800);
    }
  });
});
