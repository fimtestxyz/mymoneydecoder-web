import { describe, expect, it } from "vitest";
import {
  applyCarryForwardToDraft,
  buildCarryForwardPayload,
  parseCarryForward,
  type FreeCalculatorCarryState,
} from "./carryforward";
import { emptyBlueprintDraft, computeBlueprint } from "../freedom-blueprint-plan";
import { cpfSplitProvenance } from "../freedom-quick-totals";

function freeState(overrides: Partial<FreeCalculatorCarryState> = {}): FreeCalculatorCarryState {
  return {
    currentAge: 40, targetFreedomAge: 55, longevityAge: 90,
    country: "Singapore", maritalStatus: "Married / partnered",
    dependants: 2, employmentStatus: "Employed full-time",
    monthlyTakeHome: 8000, monthlyOtherActive: null, monthlyDividends: null,
    monthlyInterest: null, monthlyRental: null, monthlyBusiness: null,
    monthlyOtherPassive: null, expenseMode: "known", knownMonthly: 5000,
    categories: { housing: 9000 }, desiredMonthly: 5000, essentialMonthly: null,
    cash: 10000, investments: 50000, cpf: null, primaryResidence: null,
    investmentProperty: null, otherProperty: null, businessValue: null,
    otherAssets: null, mortgage: null, otherLoans: null, creditCardDebt: null,
    otherLiabilities: null, inflation: 0.025, returnBefore: 0.05, returnDuring: 0.05,
    freeResults: { freedomScore: 50, freedomNumber: 1500000, projectedFreedomAge: 65 },
    ...overrides,
  };
}
const apply = (o: Partial<FreeCalculatorCarryState> = {}) =>
  applyCarryForwardToDraft(buildCarryForwardPayload(freeState(o)), emptyBlueprintDraft());

describe("P1 carry-forward integrity", () => {
  it("rejects stale and corrupt payloads", () => {
    const stale = { ...buildCarryForwardPayload(freeState()),
      savedAt: new Date(Date.now() - 25 * 3600 * 1000).toISOString() };
    expect(parseCarryForward(JSON.stringify(stale))).toBeNull();
    const corrupt = { ...buildCarryForwardPayload(freeState()), country: 123 };
    expect(parseCarryForward(JSON.stringify(corrupt))).toBeNull();
    const badCats = { ...buildCarryForwardPayload(freeState()), categories: "x" };
    expect(parseCarryForward(JSON.stringify(badCats))).toBeNull();
  });

  it("unallocated assets are held excluded, not spendable or double-counted", () => {
    const { draft, carriedNotes } = apply({ unallocatedAssets: 200000 });
    expect(draft.assets.investmentsAndSRS).toBe(50000);
    expect(draft.assets.unallocatedAssets).toBe(200000);
    expect(computeBlueprint(draft).liquidAssets).toBe(60000);
    expect(carriedNotes.join(" ")).toContain("not counted as spendable");
  });

  it("CPF quick total is held excluded until split; partial split is named", () => {
    const quick = apply({ cpf: 180000, cpfSplitProvenance: "quick-total-only",
      cpfOa: null, cpfSa: null, cpfRa: null, cpfMa: null });
    expect(quick.draft.assets.cpfUnsplitTotal).toBe(180000);
    expect(computeBlueprint(quick.draft).paperAssets).toBe(0);
    expect(cpfSplitProvenance({ cpfOa: 100, cpfSa: null, cpfRa: null, cpfMa: null }, null))
      .toBe("split-partial");
    const partial = apply({ cpfSplitProvenance: "split-partial",
      cpfOa: 100000, cpfSa: null, cpfRa: null, cpfMa: null });
    expect(partial.carriedNotes.join(" ")).toContain("only partly entered");
  });

  it("expense mode is exclusive and retirement spend is not current spend", () => {
    expect(apply().draft.expenses.monthlyCoreExpenses).toBe(5000);
    const est = apply({ expenseMode: "estimate" });
    expect(est.draft.expenses.monthlyCoreExpenses).toBe(9000);
    const blank = apply({ knownMonthly: null, categories: {} });
    expect(blank.draft.expenses.monthlyCoreExpenses).toBe(0);
    expect(blank.draft.retirement.retirementMonthlySpend).toBe(5000);
  });

  it("assumption clamps are disclosed", () => {
    const { draft, carriedNotes } = apply({ returnBefore: 0.2 });
    expect(draft.assumptions.expectedAnnualReturn).toBe(10);
    expect(carriedNotes.join(" ")).toContain("was adjusted to 10%");
  });

  it("untouched profile defaults do not carry as facts", () => {
    const { draft, carriedNotes } = apply({
      profileEntered: { maritalStatus: false, dependants: false, employmentStatus: false },
    });
    expect(draft.profile.mode).toBe("individual");
    expect(draft.profile.dependantsCount).toBe(0);
    expect(draft.profile.employmentStatus).toBeNull();
    expect(carriedNotes.join(" ")).toContain("starting defaults were not carried");
  });

  it("household carry notes partner age is still needed", () => {
    const { draft, carriedNotes } = apply();
    expect(draft.profile.mode).toBe("household");
    expect(draft.profile.partnerAge).toBeNull();
    expect(carriedNotes.join(" ")).toContain("partner's age in Step 1");
  });

  it("unknown list covers blank groups", () => {
    const notes = apply().carriedNotes.join(" ");
    expect(notes).toContain("passive income (Step 4)");
    expect(notes).toContain("loans and debts (Step 3)");
    expect(notes).toContain("monthly contribution (Step 6)");
  });
});
