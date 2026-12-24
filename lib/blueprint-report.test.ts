import { describe, expect, it } from "vitest";
import { buildReport, reportCsv, reportHtml, requiredMonthlySaving } from "./blueprint-report";
import { emptyBlueprintDraft } from "./freedom-blueprint-plan";

function draft() {
  const d = emptyBlueprintDraft();
  d.profile.age = 40;
  d.assets.cashAndTBills = 50000;
  d.assets.investmentsAndSRS = 150000;
  d.assets.cpfOA = 100000; d.assets.cpfSA = 80000; d.assets.cpfMA = 20000;
  d.expenses.monthlyCoreExpenses = 4000;
  d.expenses.monthlyDiscretionary = 1000;
  d.income.monthlyGrossIncome = 9000;
  d.savings.monthlySavingsInvestment = 2000;
  d.retirement.targetFreedomAge = 60;
  d.retirement.retirementMonthlySpend = 5000;
  return d;
}

describe("Blueprint Report v1", () => {
  it("audit splits spendable vs paper", () => {
    const r = buildReport(draft());
    expect(r.base.freedomNumber).toBe(1_500_000);
    expect(r.audit.liquidAssets).toBe(200_000);
    expect(r.audit.cpfTotal).toBe(200_000);
  });
  it("levers move freedom age earlier", () => {
    const r = buildReport(draft());
    expect(r.levers[0].deltaYears!).toBeLessThan(0);
    expect(r.levers[1].deltaYears!).toBeLessThan(0);
  });
  it("schedule nominal exceeds today's dollars later", () => {
    const r = buildReport(draft());
    const last = r.schedule[r.schedule.length - 1];
    expect(last.balanceNominal).toBeGreaterThan(last.balanceToday);
    expect(reportCsv(draft())).toContain("Age,Years from now");
  });
  it("free downloads include sensitivity and methodology", () => {
    const html = reportHtml(draft());
    expect(html).toContain("Sensitivity analysis");
    expect(html).toContain("Methodology &amp; assumption ledger");
    expect(html).toContain("Prioritised action checklist");
    const csv = reportCsv(draft());
    expect(csv).toContain("Sensitivity - freedom age");
    expect(csv).toContain("Methodology");
  });
  it("primary outputs answer the seven Blueprint questions", () => {
    const d = draft();
    d.income.passiveIncomeMonthly = 1000;
    const r = buildReport(d);
    expect(r.primary.freedomAge).toBe(r.base.projectedFreedomAge);
    expect(r.primary.biggestLever).not.toBeNull();
    expect(r.primary.biggestLever!.deltaYears!).toBeLessThan(0);
    expect(r.primary.topActions).toHaveLength(3);
    expect(r.primary.passiveCoveragePct).toBe(20);
    expect(r.primary.incomeStopRunwayMonths).toBe(10);
    expect(r.primary.spendUpAge!).toBeGreaterThan(r.primary.freedomAge!);
    expect(reportHtml(d)).toContain("Your Blueprint in seven answers");
    expect(reportHtml(d)).toContain("illustrative educational action plan");
    expect(reportCsv(d)).toContain("Passive income coverage,20%");
  });
  it("required saving falls when target moves later", () => {
    const d = draft();
    expect(requiredMonthlySaving(d, 62)!).toBeLessThan(requiredMonthlySaving(d, 60)!);
  });
});
