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

export const REPORT_DISCLAIMER =
  "An illustrative educational action plan based on your inputs and assumptions — " +
  "not personalised financial advice and not licensed by MAS. " +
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

  // Primary outputs first (value before methodology): the seven
  // answers the Blueprint exists to give, derived only from entered
  // inputs and the levers/sensitivity already modelled above.
  const controllable = levers.filter((l) =>
    ["save_more", "spend_less", "extra_income"].includes(l.id) &&
    l.deltaYears !== null);
  const biggestLever = controllable.length
    ? controllable.reduce((best, l) =>
        (l.deltaYears ?? 0) < (best.deltaYears ?? 0) ? l : best)
    : null;
  const passiveMonthly = Math.max(0, d.income.passiveIncomeMonthly);
  const retirementSpend = d.retirement.retirementMonthlySpend;
  const spendUpAge = sensitivity[1].cells[2];
  const primary = {
    freedomAge: base.projectedFreedomAge,
    biggestLever,
    topActions: checklist.slice(0, 3),
    passiveMonthly,
    retirementSpend,
    passiveCoveragePct: retirementSpend > 0
      ? (passiveMonthly / retirementSpend) * 100 : null,
    monthlySpend,
    incomeStopRunwayMonths: audit.emergencyRunwayMonths,
    spendUpAge,
    spendUpDeltaYears: ageDelta(base.projectedFreedomAge, spendUpAge),
  };

  return { base, audit, levers, schedule, milestones, sensitivity, inflationShock, checklist,
    primary, requiredAtTarget: requiredMonthlySaving(d, target) };
}

const fmtReq = (v: number | null) =>
  v === null ? "—" : `S$${Math.round(v).toLocaleString("en-SG")}`;

export function reportCsv(d: BlueprintDraftV1): string {
  const r = buildReport(d);
  const lines = [
    "Blueprint Report (free download),Educational only - not financial advice",
    `Freedom Number (today's S$),${r.base.freedomNumber}`,
    `Spendable assets,${Math.round(r.base.liquidAssets)}`,
    `Locked/paper assets,${Math.round(r.base.paperAssets)}`,
    `Gap,${Math.round(r.base.spendableGap)}`,
    "",
    "Your Blueprint in seven answers",
    `Estimated financial independence age,${r.primary.freedomAge === null ? "90+" : r.primary.freedomAge.toFixed(1)}`,
    `Biggest lever,${r.primary.biggestLever ? r.primary.biggestLever.label : "—"}`,
    ...r.primary.topActions.map((item, i) => `Action ${i + 1},${item.title}`),
    `Passive income coverage,${r.primary.passiveCoveragePct === null ? "—" : r.primary.passiveCoveragePct.toFixed(0) + "% of retirement spending"}`,
    `If income stops,${r.primary.incomeStopRunwayMonths === null ? "runway not shown - rough totals" : r.primary.incomeStopRunwayMonths.toFixed(1) + " months cash runway"}`,
    `If spending rises 10%,freedom age ${r.primary.spendUpAge === null ? "90+" : r.primary.spendUpAge.toFixed(1)}`,
    "",
    "Age,Years from now,Balance (today's S$),Balance (nominal S$),Freedom Number (today's S$),Freedom Number (nominal S$)",
    ...r.schedule.map((row) =>
      [row.age, row.yearOffset, row.balanceToday, row.balanceNominal,
       row.freedomNumberToday, row.freedomNumberNominal].join(",")),
  ];
  lines.push(
    "",
    "Sensitivity - freedom age,Spend -10%,Spend as planned,Spend +10%",
    ...r.sensitivity.map((row) =>
      [row.label, ...row.cells.map((c) => c === null ? "90+" : c.toFixed(1))].join(",")),
    `Inflation +1% shock,${r.inflationShock === null ? "90+" : r.inflationShock.toFixed(1)}`,
    "",
    "Prioritised action checklist",
    ...r.checklist.map((item, i) => `${i + 1}. ${item.title}`),
    "",
    "Methodology",
    `Freedom Number = retirement monthly spend x 12 / safe withdrawal rate (${d.assumptions.safeWithdrawalRate.toFixed(1)}%), rounded to nearest S$1000`,
    `Real return = ${d.assumptions.expectedAnnualReturn.toFixed(1)}% return - ${d.assumptions.inflationRate.toFixed(1)}% inflation = ${r.base.realReturnPct.toFixed(1)}%; nominal columns inflate at ${d.assumptions.inflationRate.toFixed(1)}% a year`,
    "CPF LIFE and education set-asides are noted, not deducted. CPF and property equity are locked/paper, not spendable today.",
    REPORT_DISCLAIMER,
  );
  return lines.join("\n");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const money = (v: number) => `S$${Math.round(v).toLocaleString("en-SG")}`;
const age = (a: number | null) => (a === null ? "90+" : `~${a.toFixed(1)}`);

/** Standalone formatted report the reader downloads free, generated
 *  on-device. Includes sensitivity analysis and full methodology. */
export function reportHtml(d: BlueprintDraftV1): string {
  const r = buildReport(d);
  const asm = d.assumptions;
  const rows = (items: Array<[string, string]>) =>
    items.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");
  return `<!doctype html><html lang="en-SG"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>My Freedom Blueprint Report</title><style>
body{font-family:system-ui,sans-serif;color:#1e293b;max-width:820px;margin:0 auto;padding:32px 20px;line-height:1.55}
h1,h2{color:#0b2545}table{border-collapse:collapse;width:100%;margin:12px 0 24px}
th,td{text-align:left;padding:8px;border-bottom:1px solid #d9e2ec}td{font-variant-numeric:tabular-nums}
.note{background:#f1f5f9;border-radius:12px;padding:16px}@media print{body{padding:0}}
</style></head><body>
<h1>My Freedom Blueprint Report</h1>
<p>Free download from MyMoneyDecoder · generated on your device on ${new Date(d.updatedAt).toLocaleDateString("en-SG")} · an illustrative educational action plan, not personalised financial advice.</p>
<h2>Your Blueprint in seven answers</h2><table>${rows([
    ["Estimated financial independence age", age(r.primary.freedomAge)],
    ["Biggest lever", r.primary.biggestLever ? `${r.primary.biggestLever.label} (${r.primary.biggestLever.deltaYears === null ? "—" : Math.abs(r.primary.biggestLever.deltaYears).toFixed(1) + " years earlier"})` : "—"],
    ...r.primary.topActions.map((item, i) => [`Action ${i + 1}`, item.title] as [string, string]),
    ["Passive income coverage", r.primary.passiveCoveragePct === null ? "—" : `${money(r.primary.passiveMonthly)}/mo = ${r.primary.passiveCoveragePct.toFixed(0)}% of retirement spending`],
    ["If your income stops", r.primary.incomeStopRunwayMonths === null ? "Cash runway not shown — rough totals do not say how much is cash" : `${r.primary.incomeStopRunwayMonths.toFixed(1)} months of spending in cash`],
    ["If spending rises 10%", `Freedom age ${age(r.primary.spendUpAge)}`],
    ["Year-by-year projection", "Full schedule below — nominal and today's dollars, never blended"],
  ])}</table>
<h2>Executive snapshot</h2><table>${rows([
    ["Freedom Number (today's S$)", money(r.base.freedomNumber)],
    ["Projected freedom age", age(r.base.projectedFreedomAge)],
    ["Spendable assets", money(r.base.liquidAssets)],
    ["Locked / paper assets (CPF + property equity)", money(r.base.paperAssets)],
    ["Gap to close", money(r.base.spendableGap)],
    ["Required saving to target age", r.requiredAtTarget === null ? "—" : `${money(r.requiredAtTarget)}/mo`],
    ["Emergency runway", r.audit.emergencyRunwayMonths === null ? "Not shown — rough totals do not say how much is cash" : `${r.audit.emergencyRunwayMonths.toFixed(1)} months`],
  ])}</table>
<h2>Scenario levers</h2><table><tr><th>Lever</th><th>Freedom age</th><th>Note</th></tr>
${r.levers.map((l) => `<tr><td>${esc(l.label)}</td><td>${age(l.freedomAge)}</td><td>${esc(l.note)}</td></tr>`).join("")}</table>
<h2>Sensitivity analysis — freedom age</h2>
<table><tr><th></th><th>Spend −10%</th><th>Spend as planned</th><th>Spend +10%</th></tr>
${r.sensitivity.map((row) => `<tr><th>${esc(row.label)}</th>${row.cells.map((c) => `<td>${age(c)}</td>`).join("")}</tr>`).join("")}</table>
<p>Inflation +1% shock: freedom age ${age(r.inflationShock)}. Sensitivity only — markets do not take instructions.</p>
<h2>Year-by-year schedule</h2>
<table><tr><th>Age</th><th>Balance (today's S$)</th><th>Balance (nominal S$)</th><th>Freedom Number (nominal S$)</th></tr>
${r.schedule.map((row) => `<tr><td>${row.age}</td><td>${money(row.balanceToday)}</td><td>${money(row.balanceNominal)}</td><td>${money(row.freedomNumberNominal)}</td></tr>`).join("")}</table>
<h2>Prioritised action checklist</h2><ol>
${r.checklist.map((item) => `<li><strong>${esc(item.title)}</strong> — ${esc(item.detail)}</li>`).join("")}</ol>
<h2>Methodology &amp; assumption ledger</h2>
<p>Freedom Number = retirement monthly spend × 12 ÷ safe withdrawal rate (${asm.safeWithdrawalRate.toFixed(1)}%), rounded to the nearest S$1,000. Projection compounds spendable assets monthly at real return (${asm.expectedAnnualReturn.toFixed(1)}% return − ${asm.inflationRate.toFixed(1)}% inflation = ${r.base.realReturnPct.toFixed(1)}%) plus monthly savings, in today's dollars; nominal columns inflate at ${asm.inflationRate.toFixed(1)}% a year, never blended with today's dollars. CPF is real but locked — it frames the floor (CPF LIFE from 65 if included) and is not counted as spendable today. Property equity is likewise locked/paper. CPF LIFE and education set-asides are noted, not deducted. Tax, market ups and downs and changing income are not modelled. Inputs verified by you on ${new Date(d.updatedAt).toLocaleDateString("en-SG")}; figures are only as good as the inputs.</p>
<p class="note">${esc(REPORT_DISCLAIMER)} Wealth is not the destination. Freedom is. · mymoneydecoder.com/tools/freedom-blueprint</p>
</body></html>`;
}
