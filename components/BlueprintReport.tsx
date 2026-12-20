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
          Optional · Coming later — waitlist open, no checkout yet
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
            plans first; a dual-partner household report follows later
            — join the list for launch notes.
          </p>
        )}
        <div className="blueprint-no-print mt-4 flex flex-wrap items-center gap-3">
          <a href="#blueprint-report-notify"
            className="rounded-full bg-navy px-5 py-2.5 font-display text-sm font-bold text-white">
            Join the {REPORT_PRICE_BAND} waitlist →
          </a>
          <button type="button" onClick={downloadCsv}
            className="rounded-full border border-navy px-5 py-2.5 font-display text-sm font-bold text-navy">
            Download free CSV schedule
          </button>
          <button type="button" onClick={() => {
              trackBlueprintSummaryExported({ format: "print_pdf" });
              window.print();
            }}
            className="text-sm font-medium text-emerald-dark underline underline-offset-2 hover:text-navy">
            Stay with my free summary — Print / Save PDF
          </button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate">
          How your data is handled: your financial figures stay in
          this browser, in your on-device draft, and are used only to
          generate this preview and downloads. They are not stored in
          our database and exact figures are never sent to analytics.
          Joining the waitlist shares only the email you enter, for
          launch notes. MyMoneyDecoder is an independent,
          reader-funded publication — we do not earn product
          commissions, affiliate fees or sponsored placements. This
          report is an educational model based on your inputs and
          assumptions; it is not financial advice and is not licensed
          by the Monetary Authority of Singapore (MAS). Verify figures
          and rules with official sources before acting.
        </p>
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
