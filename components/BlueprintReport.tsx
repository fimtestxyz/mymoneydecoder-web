/**
 * BlueprintReport — v1 local-first report preview on Step 9.
 * Generated entirely in the browser from the on-device draft.
 * No payment/checkout yet: waitlist states deliverables + price band.
 * Educational model output; not licensed financial advice (MAS).
 */
"use client";

import { useMemo } from "react";
import {
  REPORT_DISCLAIMER, REPORT_PRICE_BAND, buildReport, reportCsv,
} from "@/lib/blueprint-report";
import type { BlueprintDraftV1 } from "@/lib/freedom-blueprint-plan";
import { trackBlueprintSummaryExported } from "@/lib/analytics";

const fmt = (v: number) =>
  `${v < 0 ? "−" : ""}S$${Math.abs(Math.round(v)).toLocaleString("en-SG")}`;
const ageFmt = (a: number | null) => (a === null ? "90+" : `~${a.toFixed(1)}`);
const deltaFmt = (d: number | null) =>
  d === null ? "—" : d === 0 ? "see note" : `${d < 0 ? "−" : "+"}${Math.abs(d).toFixed(1)} yrs`;

export default function BlueprintReport({ draft }: { draft: BlueprintDraftV1 }) {
  const r = useMemo(() => buildReport(draft), [draft]);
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

  const table = "w-full text-left text-sm";
  const th = "py-2 pr-3 font-bold text-navy";
  const td = "py-2 pr-3 text-slate";
  const h3 = "font-display text-lg font-bold text-navy";

  return (
    <section aria-labelledby="blueprint-report-heading" className="space-y-6">
      <div className="rounded-2xl border border-gold-dark/40 bg-gold/10 p-5">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-dark">
          Blueprint Report v1 — free local preview
        </p>
        <h3 id="blueprint-report-heading" className={`${h3} mt-2`}>
          Your full report, generated on this device
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          Nothing is uploaded and nothing is for sale yet. The paid
          individual report is planned at <strong className="text-navy">
          {REPORT_PRICE_BAND} one-time</strong> for the formatted PDF +
          CSV schedule below — you pay for the work of turning inputs
          into a structured artifact, never for product placements.
          No product commissions, affiliate links or referral fees.
        </p>
        <div className="blueprint-no-print mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={downloadCsv}
            className="rounded-full bg-navy px-5 py-2.5 font-display text-sm font-bold text-white">
            Download CSV schedule
          </button>
          <a href="#blueprint-report-notify"
            className="rounded-full border border-navy px-5 py-2.5 font-display text-sm font-bold text-navy">
            Join the {REPORT_PRICE_BAND} waitlist
          </a>
        </div>
      </div>

      <div>
        <h3 className={h3}>Executive snapshot — paper vs spendable audit</h3>
        <div className="overflow-x-auto">
          <table className={table}><tbody>
            {([
              ["Cash & T-bills", fmt(r.audit.cashAndTBills)],
              ["Investments & SRS", fmt(r.audit.investmentsAndSRS)],
              ["Spendable (liquid, after non-mortgage debt)", fmt(r.audit.liquidAssets)],
              ["CPF OA / SA / MA", `${fmt(r.audit.cpfOA)} / ${fmt(r.audit.cpfSA)} / ${fmt(r.audit.cpfMA)}`],
              ["Property equity (net)", fmt(r.audit.propertyEquity)],
              ["Locked / paper total", fmt(r.audit.paperAssets)],
              ["Mortgage balance", fmt(r.audit.mortgageBalance)],
              ["Non-mortgage debt", fmt(r.audit.nonMortgageDebt)],
              ["Emergency runway (cash ÷ monthly spend)", `${r.audit.emergencyRunwayMonths.toFixed(1)} months`],
              ["Required saving to target age", r.requiredAtTarget === null ? "—" : `${fmt(r.requiredAtTarget)}/mo`],
            ] as Array<[string, string]>).map(([k, v]) => (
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
      </div>

      <div>
        <h3 className={h3}>Scenario levers</h3>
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
      </div>

      <div>
        <h3 className={h3}>Milestones — nominal vs today&apos;s dollars</h3>
        <p className="mt-1 text-sm text-slate">
          Two columns, never blended. Full year-by-year schedule is in
          the CSV download.
        </p>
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
      </div>

      <div>
        <h3 className={h3}>Sensitivity — freedom age</h3>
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
      </div>

      <div>
        <h3 className={h3}>Prioritised action checklist</h3>
        <ol className="mt-3 space-y-3">
          {r.checklist.map((item, i) => (
            <li key={item.title} className="rounded-xl bg-emerald-dark/5 p-4">
              <p className="font-bold text-navy">
                {i + 1}. {item.title}
                {item.deltaYears !== null && item.deltaYears < 0 &&
                  ` · about ${Math.abs(item.deltaYears).toFixed(1)} years earlier`}
              </p>
              <p className="mt-1 text-sm text-slate">{item.detail}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-xl border border-sage p-4 text-sm leading-relaxed text-slate">
        <h3 className={h3}>Methodology &amp; assumption ledger</h3>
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
        <p className="mt-2">
          Which assumption felt least realistic for your household?
          Tell us after launch — it guides v1.5.
        </p>
      </div>
    </section>
  );
}
