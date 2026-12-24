import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import BlueprintReportViewTracker from "@/components/BlueprintReportViewTracker";
import TrackedLink from "@/components/TrackedLink";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Freedom Blueprint Report — Sample and Introductory Price",
  description:
    "See an actual sample Freedom Blueprint output, plus what the introductory S$29 report adds: scenario pack, annual refresh and formatted PDF pack. Illustrative educational action plan, not personalised financial advice.",
  path: "/blueprint-report",
});

/**
 * Dedicated sales page (review draft — checkout is NOT live).
 * Paid value defined 2026-12-24 (owner: "Fix it"): S$29 adds a
 * scenario pack, an annual refresh and a formatted PDF pack on
 * top of the free Blueprint. The free Freedom Blueprint, its
 * downloadable report, sensitivity analysis and methodology stay
 * free and ungated — nothing free is taken away. Owner
 * approved 2026-12-24: Stripe Checkout in SGD, 7-day
 * refund before download. Seller is not GST-registered, so
 * no GST is charged; S$29 is the total reviewed before
 * paying. Copy stays GST-flexible: if registration status
 * changes, price/tax wording must be updated before further
 * sales. Confirmation email carries the access link after a
 * successful payment; a failed payment grants no access.
 * Stripe fees checked 2026-12-24 on stripe.com/en-sg:
 * domestic card 3.4% + S$0.50 (S$1.49 on S$29), PayNow
 * 1.3% (S$0.38 on S$29), no monthly fee. Stripe is not
 * connected yet, so
 * the buy button stays disabled and labelled opening soon;
 * no fake purchase path, no waitlist/email (Kit disabled).
 *
 * Sample household — every input shown on the page so the
 * output can be reproduced: age 40, invested S$200,000, saving
 * S$2,000/mo, spending S$5,000/mo, passive income S$800/mo,
 * emergency cash S$30,000. Assumptions: 5% yearly growth,
 * 2.5% inflation, 4% withdrawal rate.
 * Freedom Number S$5,000 x 12 / 4% = S$1,500,000; passive
 * coverage 800/5,000 = 16%; runway 30,000/5,000 = 6 months;
 * spending +10% target S$5,500 x 12 / 4% = S$1,650,000.
 * Year rows: S$200,000 growing 5% with S$24,000/yr added,
 * nominal dollars (age 65 S$1,822,721; today's-dollars
 * equivalent about S$983,000 at 2.5% inflation).
 * Lever comparison at 65, nominal: save +S$500/mo
 * S$2,109,084 (+S$286,363); return 6% instead of 5%
 * S$2,175,122 (+S$352,401, not in your control); return 4%
 * S$1,532,669. Biggest controllable lever is therefore
 * spending/saving, stated that way on the page.
 */
const ANSWERS = [
  { label: "Freedom age", value: "Around 70", note: "On today's path, in today's dollars" },
  { label: "Freedom Number", value: "S$1,500,000", note: "S$5,000/mo spending at a 4% withdrawal rate" },
  { label: "Biggest controllable lever", value: "Save +S$500/mo", note: "About S$286,000 more by 65 — see comparison below" },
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

const SCENARIOS = [
  ["Today's path", "S$1,822,721", "Save S$2,000/mo, 5% growth"],
  ["Save +S$500/mo", "S$2,109,084", "About S$286,000 more by 65"],
  ["Spend S$500/mo less, save it", "S$2,109,084", "Same wealth, target also falls S$150,000"],
  ["Growth 4%, not 5%", "S$1,532,669", "About S$290,000 less — plan for this one"],
  ["Growth 6%, not 5%", "S$2,175,122", "Bigger, but returns are not in your control"],
];

const PAID_EXTRA = [
  {
    title: "Scenario pack",
    line: "Your plan stress-tested side by side: income stops, spending +10% and +20%, save more or less, growth 1% lower, stop work earlier or later. Each scenario shows the freedom age and wealth at 65, so you can see which lever actually moves your date.",
  },
  {
    title: "Annual refresh",
    line: "Re-run your report once within 12 months with updated figures and updated CPF, SSB and rate assumptions, with a short what-changed summary against your first report.",
  },
  {
    title: "Formatted PDF pack",
    line: "A print-ready PDF of the full report — seven answers, scenario pack, sensitivity grid, year-by-year schedule, checklist and methodology ledger — plus the CSV data file, made on your device.",
  },
];

export default function BlueprintReportPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-16">
      <BlueprintReportViewTracker />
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
        controllable lever, three prioritised actions, and what
        happens if life changes — in one report you can keep. An
        illustrative educational action plan, not personalised
        financial advice.
      </p>

      <section aria-labelledby="sample-heading" className="mt-12">
        <h2 id="sample-heading" className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          Actual sample output
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
          Sample household, every input shown: age 40, S$200,000
          invested, saving S$2,000 a month, spending S$5,000 a
          month, passive income S$800 a month, emergency cash
          S$30,000. Assumptions: 5% yearly growth, 2.5% inflation,
          4% withdrawal rate. Your report uses your numbers,
          calculated on your device.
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
            <h3 className="mt-6 font-display text-lg font-extrabold text-navy">
              Why saving is the biggest controllable lever
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              Earning 6% instead of 5% would add even more — about
              S$352,000 by 65 — but returns are not in your control.
              Saving S$500 more, or spending S$500 less and saving
              it, is. Spending less also lowers the target itself
              by S$150,000. That double effect is why it ranks first.
            </p>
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
            <p className="mt-2 text-xs leading-relaxed text-slate">
              Illustrative: 5% yearly growth, S$24,000 added a year,
              nominal dollars. Age 65 is about S$983,000 in
              today&apos;s dollars at 2.5% inflation — the freedom
              age above is in today&apos;s dollars, so the two are
              not directly comparable. The free report already
              includes the full schedule, sensitivity grid and
              methodology ledger.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="paid-heading" className="mt-12">
        <h2 id="paid-heading" className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          What the S$29 report adds
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
          The free Blueprint already gives you the seven answers,
          downloadable report, sensitivity analysis and methodology.
          The paid report does not take any of that away. It adds
          three things:
        </p>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {PAID_EXTRA.map((item) => (
            <div key={item.title} className="rounded-2xl border border-emerald-dark/30 bg-emerald-dark/5 p-5">
              <h3 className="font-display text-lg font-extrabold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate">{item.line}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-navy/10 bg-white p-5">
          <h3 className="font-display text-lg font-extrabold text-navy">
            Scenario pack, sample household
          </h3>
          <table className="mt-3 w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-left">
                <th className="py-2 pr-3 font-semibold text-navy">Scenario</th>
                <th className="py-2 pr-3 text-right font-semibold text-navy">Wealth at 65</th>
                <th className="py-2 font-semibold text-navy">What it means</th>
              </tr>
            </thead>
            <tbody>
              {SCENARIOS.map(([name, value, note]) => (
                <tr key={name} className="border-b border-navy/5 last:border-0">
                  <td className="py-2 pr-3 text-slate">{name}</td>
                  <td className="py-2 pr-3 text-right font-semibold text-navy">{value}</td>
                  <td className="py-2 text-slate">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs leading-relaxed text-slate">
            Nominal dollars, same sample inputs and assumptions as
            above. Your scenario pack uses your figures and also
            shows income-stop and spending +10%/+20% scenarios.
          </p>
        </div>
      </section>

      <section aria-labelledby="price-heading" className="mt-12 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-dark/30 bg-emerald-dark/5 p-6">
          <h2 id="price-heading" className="font-display text-2xl font-extrabold text-navy">
            Introductory price: S$29
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            One payment, no subscription. Includes the scenario
            pack, one annual refresh within 12 months, and the
            formatted PDF pack. Priced in Singapore dollars: S$29
            is the total you review and confirm before paying. We
            are not GST-registered, so no GST is charged. Checkout
            is opening soon via Stripe — payment is not live yet,
            and nothing is charged today. When it opens, payment
            details go to Stripe, not to us.
          </p>
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-5 min-h-11 w-full cursor-not-allowed rounded-full bg-navy/40 px-6 py-3 text-sm font-bold text-white"
          >
            Checkout opening soon — S$29
          </button>
          <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate">
            <p>
              <strong className="text-navy">7-day refund, before download.</strong>{" "}
              Changed your mind within 7 days of paying, before you
              download or generate the paid report pack? Full refund
              to your original payment method via Stripe. Once the
              paid pack is downloaded, the sale is final — the free
              Blueprint stays yours either way.
            </p>
            <p>
              <strong className="text-navy">How checkout will work.</strong>{" "}
              Review the S$29 total on Stripe Checkout before you
              pay. After a successful payment, a confirmation email
              carries your access link to the paid report pack. If
              payment fails or is not completed, no access is
              granted and nothing is charged for that attempt.
            </p>
            <p>
              No product commissions or affiliate links. Educational
              only; assumptions are shown in full so you can disagree
              with them.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-navy/10 bg-white p-6">
          <h3 className="font-display text-lg font-extrabold text-navy">Free stays free</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            The Basic Freedom Check, Full Freedom Score and Freedom
            Blueprint — including today&apos;s downloadable report,
            sensitivity analysis and methodology — remain free. Start
            there; pay only if the scenario pack, annual refresh and
            PDF pack earn it.
          </p>
          <TrackedLink
            href="/tools/freedom-blueprint"
            events={[
              {
                event: "cta_click",
                cta_id: "blueprint-report-free-blueprint",
                cta_label: "Build my free Blueprint",
                destination: "/tools/freedom-blueprint",
                location: "blueprint-report",
              },
            ]}
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-navy px-6 py-3 text-sm font-bold text-white hover:bg-emerald-dark"
          >
            Build my free Blueprint
          </TrackedLink>
          <p className="mt-3 text-xs leading-relaxed text-slate">
            Exact figures are not sent to us. Analytics records usage,
            choices and banded results, never exact figures; a cookie
            identifier is used only if you accept analytics cookies.
          </p>
        </div>
      </section>
    </div>
  );
}
