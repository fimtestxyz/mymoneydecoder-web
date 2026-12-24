import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Freedom Blueprint Report — Sample and Introductory Price",
  description:
    "See an actual sample Freedom Blueprint output: freedom age, biggest lever, three actions, passive coverage and year-by-year projection. Introductory S$29. Illustrative educational action plan, not personalised financial advice.",
  path: "/blueprint-report",
});

/**
 * Dedicated sales page (review draft — checkout is NOT live).
 * The free Freedom Blueprint, its downloadable report, sensitivity
 * analysis and methodology stay free and ungated until the owner
 * approves a gating plan and a checkout provider. This page must
 * not imply purchase is possible before then: the buy button is
 * disabled and labelled as opening soon.
 * Sample household is illustrative; figures recomputed 24 Dec 2026:
 * age 40, assets S$200,000, surplus S$2,000/mo, spending S$5,000/mo,
 * passive income S$800/mo, emergency cash S$30,000.
 * Freedom Number S$5,000 x 12 / 4% = S$1,500,000; passive coverage
 * 800/5,000 = 16%; runway 30,000/5,000 = 6 months; spending +10%
 * target S$1,650,000. Year rows: 5% growth + S$24,000/yr added.
 */
const ANSWERS = [
  { label: "Freedom age", value: "Around 70", note: "On today's path, in today's dollars" },
  { label: "Freedom Number", value: "S$1,500,000", note: "S$5,000/mo spending at a 4% withdrawal rate" },
  { label: "Biggest lever", value: "Save +S$500/mo", note: "Moves the date more than chasing returns" },
  { label: "Passive coverage", value: "16%", note: "S$800 of S$5,000 monthly spending covered" },
  { label: "If income stops", value: "6 months", note: "S$30,000 emergency cash at current spending" },
  { label: "If spending +10%", value: "S$1,650,000", note: "Target rises S$150,000 — lifestyle is a lever too" },
];

const YEARS = [
  ["40", "S$200,000"],
  ["45", "S$387,871"],
  ["50", "S$627,648"],
  ["55", "S$933,671"],
  ["60", "S$1,324,242"],
  ["65", "S$1,822,721"],
];

export default function BlueprintReportPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd
        trail={[
          { name: "Tools & Calculators", path: "/tools" },
          { name: "Freedom Blueprint", path: "/tools/freedom-blueprint" },
          { name: "Blueprint Report", path: "/blueprint-report" },
        ]}
      />

      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        Freedom Blueprint Report
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        See your number. See your next three moves.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate">
        Not another score. Your estimated freedom age, your biggest
        lever, three prioritised actions, and what happens if life
        changes — in one report you can keep. An illustrative
        educational action plan, not personalised financial advice.
      </p>

      <section aria-labelledby="sample-heading" className="mt-12">
        <h2 id="sample-heading" className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          Actual sample output
        </h2>
        <p className="mt-2 text-sm text-slate">
          Sample household: age 40, S$200,000 invested, saving
          S$2,000 a month, spending S$5,000 a month. Your report uses
          your numbers, calculated on your device.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ANSWERS.map((a) => (
            <div key={a.label} className="rounded-2xl border border-navy/10 bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">{a.label}</p>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy">{a.value}</p>
              <p className="mt-1 text-sm text-slate">{a.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="font-display text-lg font-extrabold text-navy">Three prioritised actions</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate">
              <li>Automate the extra S$500 a month before lifestyle absorbs it.</li>
              <li>Grow passive coverage from 16% — dividends, CPF and SSB first, yield second.</li>
              <li>Hold the 6-month runway; rebuild it before raising spending.</li>
            </ol>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-5">
            <h3 className="font-display text-lg font-extrabold text-navy">Year-by-year, in brief</h3>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {YEARS.map(([age, value]) => (
                  <tr key={age} className="border-b border-navy/5 last:border-0">
                    <td className="py-1.5 text-slate">Age {age}</td>
                    <td className="py-1.5 text-right font-semibold text-navy">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate">
              Illustrative: 5% yearly growth, S$24,000 added a year,
              nominal dollars. Full schedule, sensitivity grid and
              methodology ledger are in the report.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="price-heading" className="mt-12 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-dark/30 bg-emerald-dark/5 p-6">
          <h2 id="price-heading" className="font-display text-2xl font-extrabold text-navy">
            Introductory price: S$29
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            One payment, no subscription. Checkout is opening soon —
            payment is not live yet, and nothing is charged today.
          </p>
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-5 min-h-11 w-full cursor-not-allowed rounded-full bg-navy/40 px-6 py-3 text-sm font-bold text-white"
          >
            Checkout opening soon — S$29
          </button>
          <p className="mt-3 text-xs text-slate">
            No product commissions or affiliate links. Educational
            only; assumptions are shown in full so you can disagree
            with them.
          </p>
        </div>
        <div className="rounded-2xl border border-navy/10 bg-white p-6">
          <h3 className="font-display text-lg font-extrabold text-navy">Free stays free</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            The Basic Freedom Check, Full Freedom Score and Freedom
            Blueprint — including today&apos;s downloadable report,
            sensitivity analysis and methodology — remain free while
            the paid report is prepared. Start there; pay only if the
            fuller report earns it.
          </p>
          <Link
            href="/tools/freedom-blueprint"
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-navy px-6 py-3 text-sm font-bold text-white hover:bg-emerald-dark"
          >
            Build my free Blueprint
          </Link>
          <p className="mt-3 text-xs text-slate">
            Exact figures are not sent to us. Analytics records usage,
            choices and banded results, never exact figures; a cookie
            identifier is used only if you accept analytics cookies.
          </p>
        </div>
      </section>
    </div>
  );
}
