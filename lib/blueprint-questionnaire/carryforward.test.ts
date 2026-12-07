/**
 * Carry-forward tests: free Freedom Score state → questionnaire state.
 * Every lossy step in the map is asserted, not assumed.
 */
import { describe, expect, it } from "vitest";
import {
  applyCarryForward,
  buildBasicFreedomCheckCarryForwardPayload,
  buildCarryForwardPayload,
  parseCarryForward,
  type BasicFreedomCheckCarryState,
  type FreeCalculatorCarryState,
} from "./carryforward";
import { emptyQuestionnaireState } from "./mapping";

function freeState(
  overrides: Partial<FreeCalculatorCarryState> = {},
): FreeCalculatorCarryState {
  return {
    currentAge: 42,
    targetFreedomAge: 55,
    longevityAge: 90,
    country: "Singapore",
    maritalStatus: "Married / partnered",
    dependants: 2,
    employmentStatus: "Employed full-time",
    monthlyTakeHome: 12000,
    monthlyOtherActive: 500,
    monthlyDividends: 400,
    monthlyInterest: 100,
    monthlyRental: 0,
    monthlyBusiness: 0,
    monthlyOtherPassive: 0,
    expenseMode: "known",
    knownMonthly: 8000,
    categories: {
      housing: 2500,
      food: 1200,
      transport: 600,
      childcare: 800,
      insurance: 500,
      healthcare: 300,
      utilities: 250,
      travel: 500,
      entertainment: 300,
      "family-support": 500,
      other: 550,
    },
    desiredMonthly: 8000,
    essentialMonthly: 8000,
    cash: 50000,
    investments: 400000,
    cpf: 250000,
    primaryResidence: 1200000,
    investmentProperty: 0,
    otherProperty: 0,
    businessValue: 0,
    otherAssets: 0,
    mortgage: 400000,
    otherLoans: 0,
    creditCardDebt: 0,
    otherLiabilities: 0,
    inflation: 0.03,
    returnBefore: 0.06,
    returnDuring: 0.05,
    freeResults: {
      freedomScore: 62,
      freedomNumber: 2400000,
      projectedFreedomAge: 58,
    },
    ...overrides,
  };
}

describe("buildCarryForwardPayload / parseCarryForward", () => {
  it("round-trips through JSON with version, source and timestamp", () => {
    const payload = buildCarryForwardPayload(freeState());
    const parsed = parseCarryForward(JSON.stringify(payload));
    expect(parsed).not.toBeNull();
    expect(parsed?.version).toBe(1);
    expect(parsed?.source).toBe("freedom-calculator");
    expect(parsed?.currentAge).toBe(42);
    // Narrowed: only the freedom-calculator variant carries freeResults.
    if (parsed?.source === "freedom-calculator") {
      expect(parsed.freeResults.freedomScore).toBe(62);
    } else {
      throw new Error("expected a freedom-calculator payload");
    }
  });

  it("rejects corrupt JSON, a wrong version, and a wrong source", () => {
    expect(parseCarryForward(null)).toBeNull();
    expect(parseCarryForward("not json")).toBeNull();
    expect(parseCarryForward(JSON.stringify({ version: 2, source: "freedom-calculator", currentAge: 42 }))).toBeNull();
    expect(parseCarryForward(JSON.stringify({ version: 1, source: "other", currentAge: 42 }))).toBeNull();
    expect(parseCarryForward(JSON.stringify({ version: 1, source: "freedom-calculator" }))).toBeNull();
  });

  it("never carries the free calculator's computed results as engine inputs", () => {
    const payload = buildCarryForwardPayload(freeState());
    // The payload has raw monthly state + display-only freeResults;
    // there is no annualised derivation and no engine input object.
    expect(payload).not.toHaveProperty("results");
    expect(payload).not.toHaveProperty("annualInvestment");
    expect(payload.freeResults.freedomScore).toBe(62);
  });
});

describe("applyCarryForward", () => {
  it("pre-fills profile, income and assumptions, and marks them carried", () => {
    const { state, carried } = applyCarryForward(
      buildCarryForwardPayload(freeState()),
      emptyQuestionnaireState(),
    );
    expect(state.persons[0].age).toBe(42);
    expect(state.persons[0].targetFreedomAge).toBe(55);
    expect(state.persons[0].longevityAge).toBe(90);
    expect(state.persons[0].employmentIncomeMonthly).toBe(12000);
    expect(state.persons[0].otherActiveIncomeMonthly).toBe(500);
    expect(state.inflation).toBe(0.03);
    expect(state.returnBefore).toBe(0.06);
    expect(state.returnDuring).toBe(0.05);
    expect(state.country).toBe("Singapore");
    expect(state.dependants).toBe(2);
    expect(state.freeResults?.freedomScore).toBe(62);
    expect(carried.has("persons[0].age")).toBe(true);
    expect(carried.has("persons[0].targetFreedomAge")).toBe(true);
    expect(carried.has("assumptions.inflation")).toBe(true);
  });

  it("maps the 11 free expense categories onto the 12 PRD categories", () => {
    const { state } = applyCarryForward(
      buildCarryForwardPayload(freeState()),
      emptyQuestionnaireState(),
    );
    const byId = Object.fromEntries(state.expenses.map((e) => [e.id, e]));
    expect(byId["housing"].desired).toBe(2500);
    expect(byId["groceries"].desired).toBe(1200);
    expect(byId["children-education"].desired).toBe(800);
    expect(byId["parents-support"].desired).toBe(500);
    expect(byId["dining-entertainment"].desired).toBe(300);
    // Helper and household has no free-calculator counterpart: empty.
    expect(byId["helper-household"].desired).toBeNull();
    expect(byId["helper-household"].essential).toBeNull();
    // Essential defaults to the same figure as desired (free-calculator convention).
    expect(byId["housing"].essential).toBe(2500);
    // Totals agree with the category sum, so no display-only note is kept.
    expect(state.carriedExpenseTotals).toBeNull();
  });

  it("keeps the free totals as a display-only note when they differ from the category sum", () => {
    const { state } = applyCarryForward(
      buildCarryForwardPayload(
        freeState({ desiredMonthly: 9000, essentialMonthly: 7000 }),
      ),
      emptyQuestionnaireState(),
    );
    expect(state.carriedExpenseTotals).toEqual({
      essential: 7000,
      desired: 9000,
    });
    // The category rows are what reach the engine — the totals are reference only.
    const categorySum = state.expenses.reduce(
      (sum, e) => sum + (e.desired ?? 0),
      0,
    );
    expect(categorySum).toBe(8000);
  });

  it("carries the investments lump whole as stocks-etfs (no invented split)", () => {
    const { state } = applyCarryForward(
      buildCarryForwardPayload(freeState()),
      emptyQuestionnaireState(),
    );
    const byKind = Object.fromEntries(state.assets.map((a) => [a.kind, a]));
    expect(byKind["stocks-etfs"].value).toBe(400000);
    expect(byKind["bonds"].value).toBeNull();
    expect(byKind["unit-trusts"].value).toBeNull();
    expect(byKind["reits"].value).toBeNull();
  });

  it("does NOT carry the CPF lump as amounts — it stays a display reference and OA/SA start empty", () => {
    const { state, carried } = applyCarryForward(
      buildCarryForwardPayload(freeState()),
      emptyQuestionnaireState(),
    );
    expect(state.carriedCpfLump).toBe(250000);
    expect(state.persons[0].cpfOa).toBeNull();
    expect(state.persons[0].cpfSaRa).toBeNull();
    expect(carried.has("persons[0].cpf")).toBe(true);
  });

  it("sums other property + business value + other assets into the single other row", () => {
    const { state } = applyCarryForward(
      buildCarryForwardPayload(
        freeState({ otherProperty: 100000, businessValue: 50000, otherAssets: 25000 }),
      ),
      emptyQuestionnaireState(),
    );
    const other = state.assets.find((a) => a.kind === "other");
    expect(other?.value).toBe(175000);
  });

  it("carries liability balances with empty terms, and other loans as personal", () => {
    const { state } = applyCarryForward(
      buildCarryForwardPayload(
        freeState({ mortgage: 400000, otherLoans: 20000, creditCardDebt: 3000 }),
      ),
      emptyQuestionnaireState(),
    );
    const byKind = Object.fromEntries(
      state.liabilities.map((l) => [l.kind, l]),
    );
    expect(byKind["mortgage"].balance).toBe(400000);
    expect(byKind["mortgage"].annualRate).toBeNull();
    expect(byKind["mortgage"].monthlyRepayment).toBeNull();
    expect(byKind["mortgage"].remainingYears).toBeNull();
    expect(byKind["personal"].balance).toBe(20000);
    expect(byKind["credit-card"].balance).toBe(3000);
  });

  it("carries income lines with the documented reliability defaults", () => {
    const { state } = applyCarryForward(
      buildCarryForwardPayload(freeState()),
      emptyQuestionnaireState(),
    );
    const byKind = Object.fromEntries(state.income.map((l) => [l.kind, l]));
    expect(byKind["dividends"].monthlyAmount).toBe(400);
    expect(byKind["dividends"].reliability).toBe("actual");
    expect(byKind["interest"].reliability).toBe("actual");
    expect(byKind["rental"].reliability).toBe("actual");
    // Other/uncertain income defaults to estimated.
    expect(byKind["other-passive"].reliability).toBe("estimated");
    expect(byKind["other-retirement"].reliability).toBe("estimated");
  });

  it("does not carry the free derived annual investment into stated savings", () => {
    const { state } = applyCarryForward(
      buildCarryForwardPayload(freeState()),
      emptyQuestionnaireState(),
    );
    expect(state.monthlySavings).toBeNull();
    expect(state.monthlyInvestment).toBeNull();
  });

  it("leaves fields the free calculator never collected empty", () => {
    const { state } = applyCarryForward(
      buildCarryForwardPayload(freeState()),
      emptyQuestionnaireState(),
    );
    expect(state.persons[0].cpfLifeEstimateMonthly).toBeNull();
    expect(state.lumpSums).toEqual([]);
    expect(state.futureIncomeChanges).toEqual([]);
    expect(state.propertyProceedsAmount).toBeNull();
    expect(state.persons[0].partTimeIncomeMonthly).toBeNull();
  });

  it("suggests household mode from a married status, individual otherwise", () => {
    const married = applyCarryForward(
      buildCarryForwardPayload(freeState()),
      emptyQuestionnaireState(),
    );
    expect(married.state.mode).toBe("household");
    const single = applyCarryForward(
      buildCarryForwardPayload(freeState({ maritalStatus: "Single" })),
      emptyQuestionnaireState(),
    );
    expect(single.state.mode).toBe("individual");
  });
});

describe("basic-freedom-check carry-forward (Phase 4, decision 8)", () => {
  function bfcState(
    overrides: Partial<BasicFreedomCheckCarryState> = {},
  ): BasicFreedomCheckCarryState {
    return {
      currentAge: 40,
      investableAssets: 200000,
      monthlyRetirementExpenses: 5000,
      withdrawalRate: 0.035,
      annualReturn: 0.05,
      inflation: 0.025,
      fundingApproach: "hybrid",
      lifestyle: "Comfortable",
      basicFreeResults: {
        freedomNumber: 1714286,
        projectedFreedomAge: 64,
        fiProgressRatio: 0.1167,
      },
      ...overrides,
    };
  }

  it("round-trips through JSON with the basic-freedom-check source", () => {
    const payload = buildBasicFreedomCheckCarryForwardPayload(bfcState());
    const parsed = parseCarryForward(JSON.stringify(payload));
    expect(parsed).not.toBeNull();
    expect(parsed?.version).toBe(1);
    expect(parsed?.source).toBe("basic-freedom-check");
    expect(parsed?.currentAge).toBe(40);
    if (parsed?.source === "basic-freedom-check") {
      expect(parsed.basicFreeResults.freedomNumber).toBe(1714286);
      expect(parsed.fundingApproach).toBe("hybrid");
      expect(parsed.lifestyle).toBe("Comfortable");
    } else {
      throw new Error("expected a basic-freedom-check payload");
    }
  });

  it("rejects a basic-freedom-check payload with a bad funding approach or missing numbers", () => {
    expect(
      parseCarryForward(
        JSON.stringify({
          ...buildBasicFreedomCheckCarryForwardPayload(bfcState()),
          fundingApproach: "lottery",
        }),
      ),
    ).toBeNull();
    expect(
      parseCarryForward(
        JSON.stringify({
          version: 1,
          source: "basic-freedom-check",
          currentAge: 40,
        }),
      ),
    ).toBeNull();
  });

  it("pre-fills only what the check collected, and marks it carried", () => {
    const { state, carried } = applyCarryForward(
      buildBasicFreedomCheckCarryForwardPayload(
        bfcState({ annualReturn: 0.07 }),
      ),
      emptyQuestionnaireState(),
    );
    expect(state.carrySource).toBe("basic-freedom-check");
    expect(state.persons[0].age).toBe(40);
    // No target freedom age: the check never asked for one.
    expect(state.persons[0].targetFreedomAge).toBeNull();
    const byKind = Object.fromEntries(state.assets.map((a) => [a.kind, a]));
    expect(byKind["stocks-etfs"].value).toBe(200000);
    expect(byKind["bonds"].value).toBeNull();
    expect(byKind["cash"].value).toBeNull();
    expect(state.inflation).toBe(0.025);
    expect(state.returnBefore).toBe(0.07);
    expect(state.withdrawalRate).toBe(0.035);
    // The check has one return assumption: it maps to returnBefore
    // only — returnDuring keeps the questionnaire default (0.05)
    // for the user to confirm in Step 8.
    expect(state.returnDuring).toBe(0.05);
    expect(state.lifestyle).toBe("Comfortable");
    expect(state.fundingApproach).toBe("hybrid");
    expect(state.basicFreeResults?.freedomNumber).toBe(1714286);
    expect(carried.has("persons[0].age")).toBe(true);
    expect(carried.has("assets.stocks-etfs")).toBe(true);
    expect(carried.has("assumptions.inflation")).toBe(true);
    expect(carried.has("assumptions.returnBefore")).toBe(true);
  });

  it("does NOT carry the monthly surplus, income, expenses or CPF — the check never collected them", () => {
    const { state } = applyCarryForward(
      buildBasicFreedomCheckCarryForwardPayload(bfcState()),
      emptyQuestionnaireState(),
    );
    // Stated savings must come from the user (mapping spec §2.5).
    expect(state.monthlySavings).toBeNull();
    expect(state.monthlyInvestment).toBeNull();
    // Income rows stay untouched (null amounts).
    expect(
      state.income.every((row) => row.monthlyAmount === null),
    ).toBe(true);
    // Expense categories stay empty — the single expenses total is
    // never invented into a 12-category split.
    expect(
      state.expenses.every(
        (row) => row.essential === null && row.desired === null,
      ),
    ).toBe(true);
    expect(state.carriedExpenseTotals).toBeNull();
    expect(state.carriedCpfLump).toBeNull();
    expect(state.persons[0].cpfOa).toBeNull();
    expect(state.persons[0].cpfSaRa).toBeNull();
    // The check produces no 0–100 score.
    expect(state.freeResults).toBeNull();
  });

  it("works without optional pathway selections", () => {
    const { state } = applyCarryForward(
      buildBasicFreedomCheckCarryForwardPayload(
        bfcState({ fundingApproach: undefined, lifestyle: undefined }),
      ),
      emptyQuestionnaireState(),
    );
    expect(state.fundingApproach).toBeNull();
    expect(state.lifestyle).toBe("");
    expect(state.persons[0].age).toBe(40);
  });
});
