/**
 * BlueprintReport — v1 local-first report preview on Step 9.
 * Generated entirely in the browser from the on-device draft.
 * No payment/checkout yet: copy states deliverables + price band.
 * Email waitlist capture disabled 2026-12-22 — no join promise.
 * Educational model output; not licensed financial advice (MAS).
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  REPORT_DISCLAIMER, REPORT_PRICE_BAND, buildReport, reportCsv,
} from "@/lib/blueprint-report";
import type { BlueprintDraftV1 } from "@/lib/freedom-blueprint-plan";
import {
  trackBlueprintInterestClick, trackBlueprintSummaryExported,
} from "@/lib/analytics";

const fmt = (v: number) =>
  `${v < 0 ? "−" : ""}S$${Math.abs(Math.round(v)).toLocaleString("en-SG")}`;
const ageFmt = (a: number | null) => (a === null ? "90+" : `~${a.toFixed(1)}`);
const deltaFmt = (d: number | null) =>
  d === null ? "—" : d === 0 ? "see note" : `${d < 0 ? "−" : "+"}${Math.abs(d).toFixed(1)} yrs`;

const CHECKLIST_KEY = "mmd_blueprint_checklist_v1";
const PRICE_POINTS = ["S$29", "S$39", "S$49"] as const;

export default function BlueprintReport({ draft }: { draft: BlueprintDraftV1 }) {
  const r = useMemo(() => buildReport(draft), [draft]);
  const [interest, setInterest] = useState<string | null>(null);
  const [ticked, setTicked] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_KEY);
      if (raw) setTicked(JSON.parse(raw) as string[]);
    } catch { /* checklist ticks are a nicety, never blocking */ }
  }, []);
  function toggleTick(title: string) {
    setTicked((prev) => {
      const next = prev.includes(title)
        ? prev.filter((x) => x !== title) : [...prev, title];
      try { window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next)); }
      catch { /* ignore */ }
      return next;
    });
  }
  const asm = draft.assumptions;

  function downloadCsv() {
    const blob = new Blob([reportCsv(draft)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blueprint-report-schedule.csv";
    link.click();
    URL.revokeObjectURL(url);
    trackBlueprintSummaryExported({ format: "csv_report" });
  }

  const table = "w-full min-w-[520px] text-left text-sm";
  const th = "py-2 pr-3 font-bold text-navy";
  const td = "py-2 pr-3 text-slate tabular-nums";
  const h3 = "font-display text-lg font-bold text-navy";
  const summaryClass =
    "flex min-h-11 cursor-pointer items-center font-display text-lg font-bold text-navy";
  const scrollHint = (
    <p className="mt-1 text-xs text-slate sm:hidden">Scroll sideways to see all columns →</p>
  );

  return (
    <section aria-labelledby="blueprint-report-heading" className="blueprint-no-print space-y-6">
      <div className="rounded-2xl border border-gold-dark/40 bg-gold/10 p-5">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-dark">
          Optional · Coming later — no checkout yet
        </p>
        <h3 id="blueprint-report-heading" className={`${h3} mt-2`}>
          Take the full maths with you
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          Your Freedom Number and top levers above stay free, and the
          full preview below is free too. The planned paid download is
          a formatted individual Blueprint Report to review offline —
          nothing is for sale today and there is no checkout yet.
        </p>
        <p className="mt-2 text-sm font-bold text-navy">
          Planned {REPORT_PRICE_BAND} one-time · Exact launch price
          not set · No subscription planned · No product commissions
        </p>
        <ul className="mt-4 grid gap-3 text-sm leading-relaxed text-slate sm:grid-cols-2">
          <li>
            <strong className="text-navy">Executive snapshot &amp;
            paper-vs-spendable audit:</strong> liquid/investable assets,
            CPF (OA/SA/MA) and property equity, plus debt drag and
            emergency runway.
          </li>
          <li>
            <strong className="text-navy">Scenario levers:</strong>{" "}
            freedom-age impact of saving more, spending less, a target
            age two years earlier or later, changing real returns, or
            adding extra income.
          </li>
          <li>
            <strong className="text-navy">Year-by-year schedule:</strong>{" "}
            nominal S$ and today&apos;s S$ side by side to your
            plan-until age, never blended. CSV download is free below;
            the formatted PDF is the planned paid version.
          </li>
          <li>
            <strong className="text-navy">Sensitivity grid:</strong>{" "}
            how your freedom age shifts with lower or higher returns,
            spending changes, and an inflation shock.
          </li>
          <li>
            <strong className="text-navy">Ranked action checklist:</strong>{" "}
            structural moves ordered by years shaved where modelled —
            zero product recommendations or affiliate links.
          </li>
          <li>
            <strong className="text-navy">Methodology ledger:</strong>{" "}
            the formulas, your assumptions and your input date, stated
            in plain words.
          </li>
        </ul>
        {draft.profile.mode === "household" && (
          <p className="mt-4 rounded-xl bg-white/60 p-3 text-sm leading-relaxed text-slate">
            You used household mode, so this preview uses the inputs
            you entered. The paid download is planned for individual
            plans first; a dual-partner household report follows later.
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={downloadCsv}
            className="inline-flex min-h-11 items-center rounded-full border border-navy px-5 py-2.5 font-display text-sm font-bold text-navy">
            Download free CSV schedule
          </button>
          <p className="text-sm text-slate">
            Print above gives the free summary only.
          </p>
        </div>
        <div className="mt-4">
          <p className="text-sm font-bold text-navy">
            Optional: which price feels fair for the full report?
          </p>
          <p className="mt-1 text-xs text-slate">
            One tap only — no email, no signup, nothing to buy today.
            It just helps us set the launch price.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRICE_POINTS.map((price) => (
              <button key={price} type="button" aria-pressed={interest === price}
                onClick={() => {
                  setInterest(price);
                  trackBlueprintInterestClick({ price_point: price });
                }}
                className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 font-display text-sm font-bold ${interest === price ? "border-emerald-dark bg-emerald-dark text-white" : "border-sage bg-white text-navy"}`}>
                {price}
              </button>
            ))}
          </div>
          {interest && (
            <p className="mt-2 text-sm text-slate" role="status">
              Thanks — noted. No email taken, nothing to do next.
            </p>
          )}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate">
          How your data is handled: your financial figures stay in
          this browser, in your on-device draft, and are used only to
          generate this preview and downloads. They are not stored in
          our database and exact figures are never sent to analytics.
          MyMoneyDecoder is an independent,
          reader-funded publication — we do not earn product
          commissions, affiliate fees or sponsored placements. This
          report is an educational model based on your inputs and
          assumptions; it is not financial advice and is not licensed
          by the Monetary Authority of Singapore (MAS). Verify figures
          and rules with official sources before acting.
        </p>
      </div>

      <details className="rounded-2xl border border-sage bg-white p-5">
        <summary className={summaryClass}>Executive snapshot — paper vs spendable audit</summary>
        {scrollHint}
        <div className="overflow-x-auto">
          <table className={table}><tbody>
            {((r.audit.inputMode === "rough"
              ? [
                  ["Spendable assets (rough total you entered)", fmt(r.audit.cashAndTBills)],
                  ["Spendable after non-mortgage debt", fmt(r.audit.liquidAssets)],
                  ["Locked / paper assets (rough total: CPF + property, split not entered)", fmt(r.audit.propertyEquity)],
                  ["CPF OA / SA / MA", "Split not entered"],
                  ["Mortgage balance", fmt(r.audit.mortgageBalance)],
                  ["Non-mortgage debt", fmt(r.audit.nonMortgageDebt)],
                  ["Emergency runway", "Not shown — rough totals do not say how much is cash"],
                  ["Required saving to target age", r.requiredAtTarget === null ? "—" : `${fmt(r.requiredAtTarget)}/mo`],
                ]
              : [
                  ["Cash & T-bills", fmt(r.audit.cashAndTBills)],
                  ["Investments & SRS", fmt(r.audit.investmentsAndSRS)],
                  ["Spendable (liquid, after non-mortgage debt)", fmt(r.audit.liquidAssets)],
                  ["CPF OA / SA / MA", `${fmt(r.audit.cpfOA)} / ${fmt(r.audit.cpfSA)} / ${fmt(r.audit.cpfMA)}`],
                  ["Property equity (net)", fmt(r.audit.propertyEquity)],
                  ["Locked / paper total", fmt(r.audit.paperAssets)],
                  ["Mortgage balance", fmt(r.audit.mortgageBalance)],
                  ["Non-mortgage debt", fmt(r.audit.nonMortgageDebt)],
                  ["Emergency runway (cash ÷ monthly spend)", r.audit.emergencyRunwayMonths === null ? "—" : `${r.audit.emergencyRunwayMonths.toFixed(1)} months`],
                  ["Required saving to target age", r.requiredAtTarget === null ? "—" : `${fmt(r.requiredAtTarget)}/mo`],
                ]) as Array<[string, string]>).map(([k, v]) => (
              <tr key={k} className="border-b border-sage/60">
                <th className={th}>{k}</th><td className={td}>{v}</td>
              </tr>
            ))}
          </tbody></table>
        </div>
        <p className="mt-2 text-xs text-slate">
          CPF is real but locked; it frames the floor (CPF LIFE from 65
          if included) and is not counted as spendable today.
        </p>
      </details>

      <details className="rounded-2xl border border-sage bg-white p-5">
        <summary className={summaryClass}>Scenario levers</summary>
        {scrollHint}
        <div className="overflow-x-auto">
          <table className={table}>
            <thead><tr><th className={th}>Lever</th><th className={th}>Freedom age</th><th className={th}>Change</th><th className={th}>Note</th></tr></thead>
            <tbody>
              {r.levers.map((lever) => (
                <tr key={lever.id} className="border-b border-sage/60">
                  <td className={td}>{lever.label}</td>
                  <td className={td}>{ageFmt(lever.freedomAge)}</td>
                  <td className={td}>{deltaFmt(lever.deltaYears)}</td>
                  <td className={td}>{lever.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <details className="rounded-2xl border border-sage bg-white p-5">
        <summary className={summaryClass}>Milestones — nominal vs today&apos;s dollars</summary>
        <p className="mt-1 text-sm text-slate">
          Two columns, never blended. Full year-by-year schedule is in
          the CSV download.
        </p>
        {scrollHint}
        <div className="overflow-x-auto">
          <table className={table}>
            <thead><tr><th className={th}>Age</th><th className={th}>Balance (today&apos;s S$)</th><th className={th}>Balance (nominal S$)</th><th className={th}>Freedom Number (nominal)</th></tr></thead>
            <tbody>
              {r.milestones.map((row) => (
                <tr key={row.age} className="border-b border-sage/60">
                  <td className={td}>{row.age}</td>
                  <td className={td}>{fmt(row.balanceToday)}</td>
                  <td className={td}>{fmt(row.balanceNominal)}</td>
                  <td className={td}>{fmt(row.freedomNumberNominal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <details className="rounded-2xl border border-sage bg-white p-5">
        <summary className={summaryClass}>Sensitivity — freedom age</summary>
        {scrollHint}
        <div className="overflow-x-auto">
          <table className={table}>
            <thead><tr><th className={th}></th><th className={th}>Spend −10%</th><th className={th}>Spend as planned</th><th className={th}>Spend +10%</th></tr></thead>
            <tbody>
              {r.sensitivity.map((row) => (
                <tr key={row.label} className="border-b border-sage/60">
                  <th className={th}>{row.label}</th>
                  {row.cells.map((cell, i) => (
                    <td key={i} className={td}>{ageFmt(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-slate">
          Inflation +1% shock: freedom age {ageFmt(r.inflationShock)}.
        </p>
      </details>

      <details className="rounded-2xl border border-sage bg-white p-5">
        <summary className={summaryClass}>Prioritised action checklist</summary>
        <p className="mt-1 text-sm text-slate">
          Tick items off as you do them — ticks stay on this device.
        </p>
        <ol className="mt-3 space-y-3">
          {r.checklist.map((item, i) => (
            <li key={item.title} className="rounded-xl bg-emerald-dark/5 p-4">
              <label className="flex min-h-11 cursor-pointer items-start gap-3">
                <input type="checkbox" checked={ticked.includes(item.title)}
                  onChange={() => toggleTick(item.title)}
                  className="mt-1 h-5 w-5 shrink-0 accent-emerald-dark" />
                <span className={`font-bold text-navy ${ticked.includes(item.title) ? "line-through opacity-60" : ""}`}>
                {i + 1}. {item.title}
                {item.deltaYears !== null && item.deltaYears < 0 &&
                  ` · about ${Math.abs(item.deltaYears).toFixed(1)} years earlier`}
                </span>
              </label>
              <p className="mt-1 text-sm text-slate">{item.detail}</p>
            </li>
          ))}
        </ol>
      </details>

      <details className="rounded-2xl border border-sage bg-white p-5 text-sm leading-relaxed text-slate">
        <summary className={summaryClass}>Methodology &amp; assumption ledger</summary>
        <p className="mt-2">
          Freedom Number = retirement monthly spend × 12 ÷ safe
          withdrawal rate ({asm.safeWithdrawalRate.toFixed(1)}%), rounded
          to the nearest S$1,000. Projection compounds spendable assets
          monthly at real return ({asm.expectedAnnualReturn.toFixed(1)}%
          return − {asm.inflationRate.toFixed(1)}% inflation ={" "}
          {r.base.realReturnPct.toFixed(1)}%) plus monthly savings, in
          today&apos;s dollars; nominal columns inflate at{" "}
          {asm.inflationRate.toFixed(1)}% a year. CPF LIFE and education
          set-asides are noted, not deducted. Inputs verified by you on{" "}
          {new Date(draft.updatedAt).toLocaleDateString("en-SG")}; figures
          are only as good as the inputs.
        </p>
        <p className="mt-2">{REPORT_DISCLAIMER}</p>
      </details>
    </section>
  );
}
