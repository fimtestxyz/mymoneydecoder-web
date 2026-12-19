import { describe, expect, it } from "vitest";
import {
  computeBlueprint,
  emptyBlueprintDraft,
  freedomAgeBand,
  leverDeltaYears,
  parseBlueprintDraft,
  validateBlueprintStep,
} from "@/lib/freedom-blueprint-plan";

function sample() {
  const d = emptyBlueprintDraft();
  d.profile.age = 40;
  d.assets.cashAndTBills = 50000;
  d.assets.investmentsAndSRS = 150000;
  d.assets.cpfOA = 80000;
  d.assets.cpfSA = 60000;
  d.liabilities.creditCardDebt = 0;
  d.income.monthlyGrossIncome = 8000;
  d.expenses.monthlyCoreExpenses = 4000;
  d.expenses.monthlyDiscretionary = 1000;
  d.savings.monthlySavingsInvestment = 2000;
  d.retirement.targetFreedomAge = 60;
  d.retirement.retirementMonthlySpend = 5000;
  return d;
}

describe("freedom blueprint plan", () => {
  it("computes liquid, paper, Freedom Number and gap in today's dollars", () => {
    const s = computeBlueprint(sample());
    expect(s.liquidAssets).toBe(200000);
    expect(s.paperAssets).toBe(140000);
    expect(s.freedomNumber).toBe(1500000); // 5000*12 / 4%
    expect(s.spendableGap).toBe(1300000);
    expect(s.realReturnPct).toBeCloseTo(2.5);
    expect(s.savingsRatePct).toBeCloseTo(25);
    expect(s.projectedFreedomAge).not.toBeNull();
    expect(s.projectedFreedomAge!).toBeGreaterThan(40);
    expect(s.projectedFreedomAge!).toBeLessThanOrEqual(90);
  });

  it("levers bring the freedom age earlier", () => {
    const d = sample();
    expect(leverDeltaYears(d, "save_500")!).toBeLessThan(0);
    expect(leverDeltaYears(d, "spend_minus_10")!).toBeLessThan(0);
    expect(leverDeltaYears(d, "return_plus_1")!).toBeLessThan(0);
  });

  it("validates age, expenses and target age with spec messages", () => {
    const d = emptyBlueprintDraft();
    expect(validateBlueprintStep(d, 1)[0].message)
      .toBe("Enter an age between 18 and 85.");
    expect(validateBlueprintStep(d, 5).some((e) =>
      e.message.includes("at least S$1 in monthly expenses"))).toBe(true);
    d.profile.age = 40;
    d.retirement.targetFreedomAge = 40;
    d.retirement.retirementMonthlySpend = 3000;
    expect(validateBlueprintStep(d, 7)[0].message)
      .toBe("Target age must be higher than your current age.");
  });

  it("rejects corrupt or incompatible stored drafts", () => {
    expect(parseBlueprintDraft(null)).toBeNull();
    expect(parseBlueprintDraft("{nope")).toBeNull();
    expect(parseBlueprintDraft(JSON.stringify({ schemaVersion: 2 }))).toBeNull();
    const round = parseBlueprintDraft(JSON.stringify(sample()));
    expect(round?.profile.age).toBe(40);
    expect(round?.assets.investmentsAndSRS).toBe(150000);
  });

  it("bands freedom age for analytics without exact figures", () => {
    expect(freedomAgeBand(44)).toBe("<45");
    expect(freedomAgeBand(50)).toBe("45-54");
    expect(freedomAgeBand(60)).toBe("55-64");
    expect(freedomAgeBand(null)).toBe("65+");
  });
});
