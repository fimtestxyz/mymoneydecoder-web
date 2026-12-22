/**
 * Blueprint Report v1 — local-first report model.
 * Pure functions from the on-device draft; nothing leaves the browser.
 * Educational model output; not licensed financial advice (MAS).
 * No product commissions, affiliate links or referral fees.
 */
import {
  computeBlueprint, totalMonthlyExpenses,
  type BlueprintDraftV1,
} from "./freedom-blueprint-plan";

export const REPORT_PRICE_BAND = "S$29–S$49";
export const REPORT_DISCLAIMER =
  "Educational model output only — not financial advice and not licensed by MAS. " +
  "No product commissions, affiliate links or referral fees.";

export interface ReportLever { id: string; label: string; freedomAge: number | null; deltaYears: number | null; note: string }
export interface YearRow { age: number; yearOffset: number; balanceToday: number; balanceNominal: number; freedomNumberToday: number; freedomNumberNominal: number }
export interface ChecklistItem { title: string; detail: string; deltaYears: number | null }

const ageDelta = (base: number | null, next: number | null) =>
  base === null || next === null ? null : next - base;

/** Monthly saving needed to hit Freedom Number by target age (real terms). */
export function requiredMonthlySaving(d: BlueprintDraftV1, targetAge: number): number | null {
  const age = d.profile.age ?? 40;
  const years = targetAge - age;
  if (years <= 0) return null;
  const s = computeBlueprint(d);
  const r = s.realReturnPct / 100 / 12, n = years * 12;
  const grown = s.liquidAssets * Math.pow(1 + r, n);
  const gap = s.freedomNumber - grown;
  if (gap <= 0) return 0;
  if (Math.abs(r) < 1e-9) return gap / n;
  return (gap * r) / (Math.pow(1 + r, n) - 1);
}

export function buildReport(d: BlueprintDraftV1) {
  const base = computeBlueprint(d);
  const a = d.assets, l = d.liabilities, e = d.expenses;
  const monthlySpend = totalMonthlyExpenses(d) + e.annualIrregularCosts / 12;
  const emergencyTarget = monthlySpend * d.savings.emergencyFundMonths;
  const nonMortgageDebt = l.carOrPersonalLoans + l.creditCardDebt + l.otherLiabilities;
  const audit = {
    inputMode: a.inputMode,
    cashAndTBills: a.inputMode === "rough" ? a.roughTotalLiquid : a.cashAndTBills,
    investmentsAndSRS: a.inputMode === "rough" ? 0 : a.investmentsAndSRS,
    cpfTotal: a.inputMode === "rough" ? 0 : a.cpfOA + a.cpfSA + a.cpfMA,
    cpfOA: a.cpfOA, cpfSA: a.cpfSA, cpfMA: a.cpfMA,
    propertyEquity: a.inputMode === "rough" ? a.roughTotalPaper : a.propertyEquity,
    mortgageBalance: l.mortgageBalance, nonMortgageDebt,
    debtDragMonthly: e.monthlyDebtServicing,
    emergencyTarget,
    emergencyRunwayMonths: a.inputMode === "rough" ? null : monthlySpend > 0 ? Math.max(0, a.cashAndTBills) / monthlySpend : 0,
    liquidAssets: base.liquidAssets, paperAssets: base.paperAssets,
  };
  const target = d.retirement.targetFreedomAge ?? 65;
  const levers: ReportLever[] = [
    { id: "save_more", label: "Save S$500/mo more",
      freedomAge: computeBlueprint(d, { extraMonthlySaving: 500 }).projectedFreedomAge,
      deltaYears: null, note: "Same spending, higher surplus routing." },
    { id: "spend_less", label: "Retirement spend −10%",
      freedomAge: computeBlueprint(d, { spendMultiplier: 0.9 }).projectedFreedomAge,
      deltaYears: null, note: "Lower Freedom Number." },
    { id: "return_plus", label: "Real return +1% (assumption, not a promise)",
      freedomAge: computeBlueprint(d, { extraReturnPct: 1 }).projectedFreedomAge,
      deltaYears: null, note: "Sensitivity only — markets do not take instructions." },
    { id: "extra_income", label: "Extra income S$500/mo, all saved",
      freedomAge: computeBlueprint(d, { extraMonthlySaving: 500 }).projectedFreedomAge,
      deltaYears: null, note: "Side income routed to savings, not lifestyle." },
    { id: "retire_later", label: `Target age ${target} → ${target + 2}`,
      freedomAge: base.projectedFreedomAge, deltaYears: 0,
      note: `Required saving falls to ${fmtReq(requiredMonthlySaving(d, target + 2))}/mo (from ${fmtReq(requiredMonthlySaving(d, target))}/mo).` },
    { id: "retire_earlier", label: `Target age ${target} → ${target - 2}`,
      freedomAge: base.projectedFreedomAge, deltaYears: 0,
      note: `Required saving rises to ${fmtReq(requiredMonthlySaving(d, target - 2))}/mo.` },
  ];
  for (const lever of levers)
    if (lever.deltaYears === null)
      lever.deltaYears = ageDelta(base.projectedFreedomAge, lever.freedomAge);

  const age = d.profile.age ?? 40;
  const planUntil = Math.max(age, Math.min(110, d.retirement.planUntilAge || 90));
  const schedule: YearRow[] = [];
  let balance = base.liquidAssets;
  for (let offset = 0; age + offset <= planUntil; offset++) {
    const infl = Math.pow(1 + d.assumptions.inflationRate / 100, offset);
    schedule.push({
      age: age + offset, yearOffset: offset,
      balanceToday: Math.round(balance),
      balanceNominal: Math.round(balance * infl),
      freedomNumberToday: base.freedomNumber,
      freedomNumberNominal: Math.round(base.freedomNumber * infl),
    });
    // accumulate one year, monthly, in today's dollars
    const r = base.realReturnPct / 100 / 12;
    for (let m = 0; m < 12; m++)
      balance = balance * (1 + r) + d.savings.monthlySavingsInvestment;
  }
  const milestones = schedule.filter((row) =>
    [age, 45, 50, 55, 60, 65, 70, planUntil].includes(row.age));

  const sensitivity = [-1, 0, 1].map((retDelta) => ({
    label: retDelta === 0 ? "Assumed return" : `Return ${retDelta > 0 ? "+" : ""}${retDelta}%`,
    cells: [0.9, 1, 1.1].map((spendMult) =>
      computeBlueprint(d, { extraReturnPct: retDelta, spendMultiplier: spendMult })
        .projectedFreedomAge),
  }));
  const inflationShock = computeBlueprint(
    { ...d, assumptions: { ...d.assumptions, inflationRate: d.assumptions.inflationRate + 1 } },
  ).projectedFreedomAge;

  const checklist: ChecklistItem[] = [];
  if (nonMortgageDebt > 0)
    checklist.push({
      title: "Clear high-interest non-mortgage debt first",
      detail: `Debt servicing is S$${Math.round(e.monthlyDebtServicing).toLocaleString("en-SG")}/mo. Redirecting it to savings after payoff is structural — no product needed.`,
      deltaYears: ageDelta(base.projectedFreedomAge,
        computeBlueprint(d, { extraMonthlySaving: e.monthlyDebtServicing }).projectedFreedomAge),
    });
  if (a.inputMode === "rough")
    checklist.push({
      title: "Check your cash buffer",
      detail: `You entered rough totals, so we cannot see how much is cash. Aim for about S$${Math.round(emergencyTarget).toLocaleString("en-SG")} (${d.savings.emergencyFundMonths} months) in cash/T-bills before stretching investments.`,
      deltaYears: null,
    });
  else if (a.cashAndTBills < emergencyTarget)
    checklist.push({
      title: `Build emergency buffer to ${d.savings.emergencyFundMonths} months`,
      detail: `Target about S$${Math.round(emergencyTarget).toLocaleString("en-SG")} in cash/T-bills before stretching investments.`,
      deltaYears: null,
    });
  checklist.push(
    { title: "Raise monthly surplus by S$500", detail: "Audit expense categories; route the surplus automatically on payday.", deltaYears: levers[0].deltaYears },
    { title: "Trim retirement spending plan by 10%", detail: "Decide which line items truly matter; a smaller target is a nearer date.", deltaYears: levers[1].deltaYears },
    { title: "Check CPF/SRS timing each year", detail: "Top-up relief and SRS deadlines are calendar items — check current CPF Board/IRAS rules before acting; this report does not give tax advice.", deltaYears: null },
  );
  checklist.sort((x, y) => (x.deltaYears ?? 0) - (y.deltaYears ?? 0));

  return { base, audit, levers, schedule, milestones, sensitivity, inflationShock, checklist,
    requiredAtTarget: requiredMonthlySaving(d, target) };
}

const fmtReq = (v: number | null) =>
  v === null ? "—" : `S$${Math.round(v).toLocaleString("en-SG")}`;

export function reportCsv(d: BlueprintDraftV1): string {
  const r = buildReport(d);
  const lines = [
    "Blueprint Report v1 (local preview),Educational only - not financial advice",
    `Freedom Number (today's S$),${r.base.freedomNumber}`,
    `Spendable assets,${Math.round(r.base.liquidAssets)}`,
    `Locked/paper assets,${Math.round(r.base.paperAssets)}`,
    `Gap,${Math.round(r.base.spendableGap)}`,
    "",
    "Age,Years from now,Balance (today's S$),Balance (nominal S$),Freedom Number (today's S$),Freedom Number (nominal S$)",
    ...r.schedule.map((row) =>
      [row.age, row.yearOffset, row.balanceToday, row.balanceNominal,
       row.freedomNumberToday, row.freedomNumberNominal].join(",")),
  ];
  return lines.join("\n");
}
