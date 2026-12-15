import Link from "next/link";
import FreedomScoreDisclaimer, {
  FreedomScoreEducationalNote,
} from "@/components/FreedomScoreDisclaimer";
import FaqSection from "@/components/FaqSection";
import Disclosure from "@/components/calculator/Disclosure";
import { SgBars, SgLadder } from "@/components/article-standard/ArticleStandard";
import { SITE_URL } from "@/content/site";
import { METHODOLOGY_FAQS } from "@/lib/freedom-faqs";
import { breadcrumbJsonLd, faqPageJsonLd, pageMetadata } from "@/lib/seo";
import { Eyebrow } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "How We Calculate Your Full Freedom Score",
  description:
    "How the Full Freedom Score is calculated: five dimensions, weights, CPF and property treatment, assumptions and limits. Not financial advice.",
  path: "/freedom-score-methodology",
});

const h2 = "mt-12 font-display text-2xl font-extrabold text-navy first:mt-0";
const p = "mt-3 text-base leading-relaxed text-slate";
const list = "mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-slate";
const strong = "text-navy";

/** Labelled formula card — every formula on this page, in one place each. */
function Formula({ label, children }: { label: string; children: string }) {
  return (
    <div className="mt-4 rounded-card border border-sage bg-sage/50 px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        {label}
      </p>
      <p className="mt-1 font-mono text-sm leading-relaxed text-navy">{children}</p>
    </div>
  );
}

const DIMENSIONS = [
  {
    name: "Financial Progress",
    weight: "35% · max 35 points",
    measures: "Accessible investable assets, net of other liabilities (non-property debt), against your Freedom Number.",
    provisional:
      "Provisional if either asset group (liquid or listed) or the Freedom Number is missing; cash-only is scored but provisional (S$0 counts). Both groups zero = 0, complete.",
  },
  {
    name: "Passive Income",
    weight: "25% · max 25 points",
    measures: "How much of your retirement spending sustainable passive income covers.",
    provisional:
      "Provisional if passive income or retirement spending is missing; passive income provided as zero = 0, complete.",
  },
  {
    name: "Resilience",
    weight: "20% · max 20 points",
    measures: "How many months of essential spending your liquid assets cover.",
    provisional: "Provisional if liquid assets or essential spending is missing.",
  },
  {
    name: "Accumulation",
    weight: "10% · max 10 points",
    measures: "Your savings rate against a 50% reference rate, phased in below S$12,000 of annual income.",
    provisional:
      "Provisional if income or current spending is missing; not applicable — never zero — at exactly zero income.",
  },
  {
    name: "Flexibility",
    weight: "10% · max 10 points",
    measures: "How much of your retirement spending recurring income covers under your selected way of working.",
    provisional:
      "No scenario income provided = S$0 assumed (same score as entering S$0), provisional until a figure is entered.",
  },
];

const SCORE_BANDS = [
  ["0–19", "Early Financial Journey"],
  ["20–39", "Building Financial Foundations"],
  ["40–59", "Growing Financial Freedom"],
  ["60–79", "Approaching Financial Independence"],
  ["80–99", "Financially Strong"],
  ["100", "Financial Independence Indicators Achieved"],
];

const PARTIAL_FI_BANDS = ["Under 25%", "25–50%", "50–75%", "75–100%", "100% or more"];

const WITHDRAWAL_RATES = [
  ["2.5%", "40× annual retirement spending"],
  ["3%", "About 33× annual retirement spending"],
  ["3.5%", "About 28.6× annual retirement spending"],
  ["4% (default)", "25× annual retirement spending"],
];

export default function FreedomScoreMethodologyPage() {
  return (
    <div className="mx-auto max-w-container-reading px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(METHODOLOGY_FAQS)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              {
                name: "How We Calculate Your Full Freedom Score",
                url: `${SITE_URL}/freedom-score-methodology`,
              },
            ]),
          ),
        }}
      />
      <Eyebrow tone="goldDark">Tools · Full Freedom Score</Eyebrow>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
        How We Calculate Your MyMoneyDecoder Full Freedom Score
      </h1>
      <p className="mt-4 max-w-2xl text-sm font-semibold text-emerald-dark">
        This is the maths behind Step 2, the Full Freedom Score.{" "}
        <Link href="/#freedom-journey" className="underline underline-offset-2 hover:text-navy">
          Back to the three steps →
        </Link>
      </p>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        One number, 0–100, describing your financial position today under the
        assumptions you enter. Every formula, assumption and limitation is on
        this page, so you can check the arithmetic yourself.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        Figures are in today&apos;s dollars (S$) unless stated otherwise.
        Displayed dollar amounts round to the nearest dollar; the score itself
        is the only figure rounded by the calculation (to the nearest whole
        number).
      </p>

      <section
        aria-label="Methodology at a glance"
        className="mt-8 overflow-hidden rounded-panel border border-sage bg-white shadow-card"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {[
            ["0–100", "Five dimensions, each scored 0–100"],
            ["35 / 25 / 20 / 10 / 10", "Dimension weights"],
            ["25× spending", "Freedom Number at the default 4% withdrawal rate"],
            ["Snapshot", "Today only — not a prediction or guarantee"],
          ].map(([value, label], index) => (
            <div
              key={value}
              className={`min-w-0 px-4 py-5 sm:px-6 ${index % 2 === 1 ? "bg-sage/35" : "bg-white"} ${index >= 2 ? "border-t border-sage lg:border-t-0" : ""}`}
            >
              <p className="font-display text-lg font-extrabold leading-tight text-navy">{value}</p>
              <p className="mt-2 text-sm leading-snug text-slate">{label}</p>
            </div>
          ))}
        </div>
        <p className="bg-navy px-5 py-4 text-center font-display font-bold leading-relaxed text-ivory">
          Missing is never treated as zero — and a missing weight is{" "}
          <span className="text-gold">never moved to another dimension</span>.
        </p>
      </section>

      <div className="mt-6">
        <FreedomScoreDisclaimer collapsible />
        <FreedomScoreEducationalNote />
      </div>

      <section aria-labelledby="what-it-measures" className="mt-10">
        <h2 id="what-it-measures" className={h2}>
          1. What the score measures
        </h2>
        <p className={p}>
          How close your accessible capital and recurring income are to
          supporting the lifestyle you want, how resilient that position is,
          how fast you are accumulating, and how flexible your lifestyle is
          under different ways of working. A snapshot, not a prediction or
          plan: change any assumption and the score changes. A score of 100
          shows the indicators of financial independence under your own
          assumptions — it does not guarantee retirement.
        </p>
        <div className="mt-4 overflow-x-auto rounded-card border border-sage">
          <table className="w-full min-w-[28rem] text-left text-sm">
            <caption className="bg-ivory px-4 py-2.5 text-left text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
              Score bands
            </caption>
            <tbody>
              {SCORE_BANDS.map(([range, label]) => (
                <tr key={range} className="border-t border-sage/70">
                  <th scope="row" className="w-24 px-4 py-2 font-display font-extrabold text-navy">
                    {range}
                  </th>
                  <td className="px-4 py-2 text-slate">{label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="five-dimensions">
        <h2 id="five-dimensions" className={h2}>
          2. The five dimensions and their weights
        </h2>
        <p className={p}>
          The overall score is the weighted sum of five dimensions, each scored
          0–100 and bounded between 0 and 100: net debt or a negative ratio
          cannot push a dimension below zero, and no dimension can exceed 100.
          Each dimension&apos;s maximum contribution is its weight × 100 points.
        </p>
        <SgBars
          eyebrow="Dimension weights"
          title="What counts most in your score"
          data={JSON.stringify({
            items: [
              { label: "Financial Progress", value: 35, display: "35% · max 35 pts" },
              { label: "Passive Income", value: 25, display: "25% · max 25 pts" },
              { label: "Resilience", value: 20, display: "20% · max 20 pts" },
              { label: "Accumulation", value: 10, display: "10% · max 10 pts" },
              { label: "Flexibility", value: 10, display: "10% · max 10 pts" },
            ],
          })}
          footnote="Bars are scaled to the largest dimension (35%). Weights sum to 100%."
        />
        <Formula label="Overall score">
          {"Overall score = round( Financial Progress × 0.35 + Passive Income × 0.25 + Resilience × 0.20 + Accumulation × 0.10 + Flexibility × 0.10 )"}
        </Formula>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {DIMENSIONS.map((dimension) => (
            <article key={dimension.name} className="rounded-card border border-sage bg-white px-4 py-4">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                {dimension.weight}
              </p>
              <h3 className="mt-1 font-display text-lg font-extrabold text-navy">{dimension.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate">{dimension.measures}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate">{dimension.provisional}</p>
            </article>
          ))}
        </div>
        <Formula label="Accumulation — the full formula">
          {"Savings rate = ( annual income after tax − annual current expenses ) ÷ annual income after tax. Accumulation = min( max( savings rate, 0 ) ÷ 0.50 × 100, 100 ) × min( 1, annual income ÷ S$12,000 )"}
        </Formula>
        <div className="mt-6">
          <Disclosure
            title="Accumulation: the floor, the phase-in and the 90 cap"
            detail="Why a negative savings rate scores 0, and why zero income caps the total at 90"
          >
            <p className={p}>
              A negative savings rate — spending more than after-tax income — is
              floored at 0 by the max(…, 0), so the dimension scores 0 rather
              than going negative. A 50% savings rate earns the full 100 (10
              points); a 25% rate earns 50 (5 points). Employment income below
              S$12,000 a year phases the dimension in linearly — S$1 of income
              cannot earn the full 10 points, and there is no cliff between S$0
              income (not applicable) and a token income. At or above S$12,000
              the formula is unchanged.
            </p>
            <p className={p}>
              When annual income is exactly zero, accumulation is not applicable
              rather than zero: it is not scored, and its 10% weight is still
              not redistributed, so a fully covered retiree&apos;s overall score
              caps at 90 by design.
            </p>
          </Disclosure>
          <Disclosure
            title="Missing, zero and Not Assessed"
            detail="Blank is not zero — and a missing weight is never redistributed"
          >
            <p className={p}>
              A dimension that cannot be calculated — because an input is
              missing — is labelled Not Assessed, contributes 0 to the total,
              and its weight is never redistributed to the other dimensions. A
              dimension scored on partial inputs (cash entered, investments
              blank) is provisional until the missing part is entered. The
              overall score is provisional exactly when it is not definitive —
              never both at once. Completing missing information usually raises
              a provisional score, but not always: adding other liabilities
              lowers it, because capital is counted net of non-property debt.
            </p>
            <p className={p}>
              Missing is not the same as zero. A blank field means
              &ldquo;not provided&rdquo;; a zero means &ldquo;provided as
              zero&rdquo;. Zero passive income with expenses provided scores 0
              and is complete — zero is data, not missing.
            </p>
            <p className={p}>
              Every input is in one of three states, and the states are never
              converted into each other: <strong className={strong}>provided</strong>{" "}
              (a figure was entered, including an explicit zero),{" "}
              <strong className={strong}>missing</strong> (not provided — the
              field was left blank) and{" "}
              <strong className={strong}>not applicable</strong> (the figure does
              not apply to this person — only accumulation at zero income uses
              this state). A missing balance is never treated as a zero balance
              anywhere on this page.
            </p>
          </Disclosure>
          <Disclosure
            title="Definitive vs provisional scores"
            detail="Which dimensions must be complete, and how completeness is shown"
          >
            <p className={p}>
              A score is <strong className={strong}>definitive</strong> only when
              every required dimension is complete. Financial Progress, Passive
              Income and Resilience are always required. Accumulation is required
              when you have income to save from; when annual income is exactly
              zero it is not applicable and does not block a definitive score
              (its 10% weight is still not redistributed, so the total caps at
              90). Flexibility is required only when you provided income for your
              selected scenario; otherwise it is supplementary and does not block
              a definitive score. Any other total is{" "}
              <strong className={strong}>provisional</strong> — a partial weighted
              score, never presented as final and never comparable with a
              definitive score. The results page shows which dimensions are
              complete, not assessed or not applicable, and what is still missing
              for a definitive score.
            </p>
            <p className={p}>
              Assessment completeness is shown as a percentage on the results
              page: the share of required dimensions that are complete (required
              dimensions complete ÷ required dimensions × 100). A definitive
              score is always 100%. A dimension that cannot be calculated is
              labelled <strong className={strong}>Not Assessed</strong> on the
              results page — it is not scored, and it is never silently treated
              as zero.
            </p>
          </Disclosure>
        </div>
      </section>

      <section aria-labelledby="fi-status">
        <h2 id="fi-status" className={h2}>
          3. Current Freedom Status — what your assets say today
        </h2>
        <p className={p}>
          Assessed from accessible investable assets, net of other liabilities
          (non-property debt), against your Freedom Number only — never from
          your savings rate, your surplus, or how fast you are accumulating. A
          high savings rate or a large surplus alone never counts as financial
          independence, and missing assets are never counted as zero.
        </p>
        <Formula label="Freedom Ratio">
          {"Freedom Ratio = (accessible investable assets − other liabilities) ÷ Freedom Number"}
        </Formula>
        <SgLadder
          eyebrow="Current Freedom Status"
          title="Three rungs, by Freedom Ratio"
          data={JSON.stringify({
            items: [
              {
                label: "Freedom Ratio below 0.5",
                value: "Not Yet Achieved",
                note: "Less than half funded — including an explicit zero balance, which is a real answer, not missing.",
              },
              {
                label: "Freedom Ratio ≥ 0.5 and below 1",
                value: "In Progress",
                note: "At least half funded — a meaningful milestone — but the remaining gap is still material.",
              },
              {
                label: "Freedom Ratio ≥ 1",
                value: "Achieved",
                note: "Assets meet or exceed the Freedom Number at the selected withdrawal rate — today\u2019s position under your assumptions, not a guarantee.",
              },
            ],
          })}
          footnote="Insufficient Information — assets or retirement expenses missing — means financial independence cannot be assessed yet. The results page says which of the two is missing and where to provide it."
        />
        <p className={p}>
          The savings rate — (annual income after tax − annual current
          expenses) ÷ annual income after tax — appears separately in the
          results cash-flow section. It never changes this status.
        </p>
      </section>

      <section aria-labelledby="fi-progress">
        <h2 id="fi-progress" className={h2}>
          4. Financial progress — how close you are to your Freedom Number
        </h2>
        <Formula label="Financial Progress">
          {"Financial Progress = min( max( (accessible investable assets − other liabilities) ÷ Freedom Number × 100, 0 ), 100 )"}
        </Formula>
        <p className={p}>
          Accessible investable assets are liquid assets plus listed investments
          at current market value. Other liabilities — loans, cards and other
          non-property debt — are subtracted, so borrowing to invest does not
          raise the score. A property mortgage is not subtracted here: it is
          already netted in property equity, and equity is not accessible
          capital. If other liabilities were not provided, capital is shown
          before non-property debt and the results say so. The Freedom Number
          is explained in section 8.
        </p>
        <div className="mt-6">
          <Disclosure
            title="What counts as accessible, and when this dimension is complete"
            detail="Liquid assets, listed investments, and the cash-only rule"
          >
            <p className={p}>
              Liquid assets are cash, savings, fixed deposits and other liquid
              deposits. Listed investments are Singapore stocks, overseas stocks,
              ETFs, REITs, bonds, unit trusts and other marketable securities, at
              current market value.
            </p>
            <p className={p}>
              This dimension is complete only when both asset groups were
              answered — a cash-only sum is scored, but provisional, until
              investments are entered (S$0 counts as an answer).
            </p>
          </Disclosure>
        </div>
      </section>

      <section aria-labelledby="passive-income">
        <h2 id="passive-income" className={h2}>
          5. Sustainable passive income
        </h2>
        <Formula label="Sustainable passive income">
          {"Sustainable passive income = bank interest + bond interest + sustainable dividends + sustainable REIT distributions + net rental income + other recurring passive income"}
        </Formula>
        <Formula label="Passive Income dimension">
          {"Passive Income dimension = min( max( lifestyle coverage × 100, 0 ), 100 ), where lifestyle coverage = sustainable passive income ÷ annual retirement expenses. Essential coverage = sustainable passive income ÷ annual essential expenses."}
        </Formula>
        <ul className={list}>
          <li>
            Dividends and REIT distributions exclude any return-of-capital
            portion (your own capital coming back) — tracked separately, as are
            gross distributions, which are never added.
          </li>
          <li>
            Net rental income is gross rent minus operating expenses, annualised;
            mortgage payments are not deducted (see the detail below).
          </li>
          <li>
            All income figures are self-reported — entered by you, never
            described as verified. The calculator cannot verify them.
          </li>
        </ul>
        <div className="mt-6">
          <Disclosure
            title="Net rent, mortgages and the debt-obligation ratio"
            detail="Why a mortgage is never deducted twice — or derived for you"
          >
            <p className={p}>
              Operating expenses are expenses, maintenance, property tax and
              other operating costs. Mortgage payments are not deducted from
              rental income: the mortgage is already reflected in the
              property&apos;s equity, so deducting it again would double-count.
              They are not automatically added to monthly debt payments either —
              the engine never derives monthly debt payments from a
              property&apos;s mortgage payment, so the mortgage shows in the
              debt-obligation ratio only if you re-enter the same amount as
              monthly debt payments.
            </p>
          </Disclosure>
        </div>
      </section>

      <section aria-labelledby="cpf">
        <h2 id="cpf" className={h2}>
          6. How CPF is treated
        </h2>
        <p className={p}>
          CPF balances (Ordinary, Special, Retirement and MediSave Accounts) are
          shown separately and count toward net worth only. CPF is never part
          of accessible capital, so it is never treated as capital you can spend
          before retirement. Balances and the CPF LIFE payout are never counted
          twice.
        </p>
        <p className={p}>
          CPF LIFE is a future income stream, not a lump sum: the expected
          monthly payout is annualised and counted only from its commencement
          age in the projected Freedom Age simulation, and toward Partial FI
          today only once actually in payment. A future payout is named
          separately and never makes Partial FI &ldquo;achieved&rdquo; today.
        </p>
        <div className="mt-4 overflow-hidden rounded-card border border-sage">
          <p className="bg-ivory px-4 py-2.5 text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Partial FI — a milestone band, not a pass/fail verdict
          </p>
          <p className="px-4 pt-3 text-sm leading-relaxed text-slate">
            Coverage of lifestyle expenses by sustainable passive income plus any
            CPF LIFE payout already in payment:
          </p>
          <ol className="grid grid-cols-2 gap-px bg-sage/60 sm:grid-cols-5" style={{ listStyle: "none", paddingLeft: 0 }}>
            {PARTIAL_FI_BANDS.map((band, index) => (
              <li
                key={band}
                className={`px-3 py-3 text-center font-display text-sm font-extrabold ${index === PARTIAL_FI_BANDS.length - 1 ? "col-span-2 bg-navy text-gold sm:col-span-1" : "bg-white text-navy"}`}
                style={{ marginBottom: 0 }}
              >
                {band}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="property">
        <h2 id="property" className={h2}>
          7. How property equity is treated
        </h2>
        <Formula label="Property equity">
          {"Property equity = market value − mortgage outstanding"}
        </Formula>
        <p className={p}>
          When either figure is missing, equity is not calculated — a missing
          mortgage is not a zero mortgage (enter S$0 for a mortgage-free home),
          so net worth never silently counts the full market value. A property
          with no figures entered at all is treated as no property, so renters
          are not permanently &ldquo;incomplete&rdquo;.
        </p>
        <p className={p}>
          Owner-occupied equity is excluded from accessible capital: you cannot
          spend your home. Investment and other property equity is shown
          separately and counts toward net worth.
        </p>
        <div className="mt-6">
          <Disclosure
            title="Planned sales and how net worth is totalled"
            detail="Net sale proceeds, double-counting, and lower/upper bounds"
          >
            <p className={p}>
              A planned sale or downsizing contributes net sale proceeds — sale
              price minus mortgage outstanding minus transaction costs — only
              inside the projected Freedom Age simulation, at the planned age;
              from that age the property stops earning rent in the simulation,
              because it has been sold.
            </p>
            <p className={p}>
              Net worth is the sum of accessible investable assets, CPF balances,
              property equity and other assets, minus other liabilities. Mortgage
              liabilities are never double-counted: property equity is already
              net of each mortgage, and the mortgage is not also subtracted as a
              separate liability. When a component is missing, the total is
              labelled by which way it can move: missing asset components make it
              a lower bound, missing liabilities make it an upper bound, and both
              missing means the direction is unknown. An empty property list is
              an answer — a renter has no property equity to add — not a missing
              component.
            </p>
          </Disclosure>
        </div>
      </section>

      <section aria-labelledby="freedom-number">
        <h2 id="freedom-number" className={h2}>
          8. The Freedom Number
        </h2>
        <Formula label="Freedom Number">
          {"Freedom Number = annual retirement expenses ÷ withdrawal rate"}
        </Formula>
        <p className={p}>
          You choose the withdrawal rate from 2.5%, 3%, 3.5% or 4% (default 4%).
          It is an assumption, not a guarantee: a lower rate gives a larger
          Freedom Number, and different rates produce different results (see
          section 13). Passive income is deliberately not netted out of the
          Freedom Number — it is recognised in the passive-income and
          flexibility dimensions instead, so each dimension stays independently
          readable.
        </p>
      </section>

      <section aria-labelledby="reserves">
        <h2 id="reserves" className={h2}>
          9. Emergency reserves
        </h2>
        <Formula label="Resilience">
          {"Emergency-fund months = liquid assets ÷ monthly essential expenses. Resilience = min( max( emergency-fund months ÷ 12 × 100, 0 ), 100 )"}
        </Formula>
        <p className={p}>
          The reference is 12 months of essential spending. Only liquid assets
          count — cash, savings, fixed deposits and other liquid deposits —
          never stocks or CPF.
        </p>
        <p className={p}>
          Monthly debt payments are compared separately with monthly recurring
          household income (after-tax income plus sustainable passive income,
          divided by 12) as a debt-obligation indicator. The ratio is not one
          of the five scored dimensions, but it gates the Work-optional FI
          classification. All three legs must pass; any one failing fails the
          classification:
        </p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3" style={{ listStyle: "none", paddingLeft: 0 }}>
          {[
            ["Leg 1 — Debt", "Debt-obligation ratio below 40%"],
            ["Leg 2 — Buffer", "Full resilience buffer: 12 months of essential spending, a Resilience score of 100"],
            ["Leg 3 — Capital / age", "Capital-based FI achieved, or a projected Freedom Age at or before your target age"],
          ].map(([label, text]) => (
            <li key={label} className="rounded-card border border-sage bg-ivory px-4 py-4" style={{ marginBottom: 0 }}>
              <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">{label}</p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-navy">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="flexibility">
        <h2 id="flexibility" className={h2}>
          10. Lifestyle flexibility
        </h2>
        <Formula label="Flexibility">
          {"Flexibility = min( max( (sustainable passive income + expected recurring income under the selected scenario) ÷ annual retirement expenses, 0 ) × 100, 100 )"}
        </Formula>
        <p className={p}>
          All five scenarios are shown — full-time, part-time, self-employment,
          career break, complete retirement — each with expected annual
          recurring income, annual cash flow (scenario income plus passive
          income minus retirement spending), and whether it covers essential
          and lifestyle spending. The score uses your selected scenario.
        </p>
        <p className={p}>
          If no scenario income is provided, S$0 is assumed — leaving it blank
          scores exactly the same as entering S$0 — and the dimension stays
          provisional until a figure is entered. Flexibility is a coverage
          ratio. It is never described as a probability of success.
        </p>
      </section>

      <section aria-labelledby="projected-freedom-age">
        <h2 id="projected-freedom-age" className={h2}>
          11. Projected Freedom Age — the method
        </h2>
        <Formula label="Year-by-year simulation">
          {"Portfolio(age + 1) = portfolio(age) × (1 + real return) + annual amount invested(age), starting from accessible investable assets net of other liabilities at your current age"}
        </Formula>
        <p className={p}>
          A year-by-year simulation in today&apos;s dollars, from your current
          age to the longevity age itself (capped at 100) — reaching the Freedom
          Number at the longevity age counts. Each year, accessible capital
          grows at the assumed real return and your annual amount invested is
          added. The first age at which the portfolio reaches the Freedom
          Number is the projected Freedom Age; that Freedom Number is the fixed
          multiple from section 8 — it does not shrink with age. If your
          accessible capital already covers the Freedom Number today, the
          projected age is your current age (&ldquo;already covered&rdquo;).
        </p>
        <div className="mt-6">
          <Disclosure
            title="What is invested each year — and what is never forgiven"
            detail="Income, CPF LIFE, spending, property sales and negative portfolios"
          >
            <p className={p}>
              The annual amount invested is after-tax income plus sustainable
              passive income, plus the CPF LIFE annual payout from its
              commencement age only, minus current spending (or retirement
              spending when current spending was not provided). It is held
              constant in real terms — it does not grow with salary. A negative
              portfolio (net debt, or cumulative overspend) is not floored at
              zero: it compounds until contributions repay it, so debt is never
              forgiven inside the projection.
            </p>
            <p className={p}>
              A planned property sale adds its net sale proceeds at the planned
              age, and that property stops earning rent from that age, because it
              has been sold.
            </p>
          </Disclosure>
          <Disclosure
            title="Monthly surplus vs monthly investment contribution"
            detail="What you could invest is not what you actually invest"
          >
            <p className={p}>
              Monthly surplus and monthly investment contribution are separate
              figures. The surplus is monthly income less monthly spending — what
              you <em>could</em> invest. The contribution is what you actually
              invest each month. When a contribution is provided, the simulation
              invests exactly that amount each year (plus CPF LIFE from its
              commencement age) — never the surplus. When no contribution is
              provided, the simulation falls back to the derived annual amount:
              after-tax income plus sustainable passive income, minus current
              spending (or retirement spending when current spending was not
              provided).
            </p>
            <p className={p}>
              The calculator shows how the two compare: a contribution equal to
              the surplus is a match; investing more than the surplus means the
              extra comes from savings, passive income or other sources not
              entered here; investing less means part of the surplus is not
              invested. A missing contribution is not a zero contribution —
              investing nothing is a provided zero, and it means the gap never
              closes on new money alone.
            </p>
          </Disclosure>
          <Disclosure
            title="When the result is “not yet projected”"
            detail="No invented number when the inputs cannot support one"
          >
            <p className={p}>
              When the inputs cannot support a credible projection, the result is
              &ldquo;not yet projected&rdquo; rather than an invented number.
              That happens when retirement expenses are missing (so there is no
              Freedom Number), accessible capital was not provided, no
              real-return assumption was provided, the annual amount invested is
              not positive and no sale proceeds are planned, or the number is
              never reached by the longevity age itself. When starting capital is
              missing, the result carries the exact message: &ldquo;Unable to
              calculate projected Freedom Age — please provide current accessible
              investable assets&rdquo;.
            </p>
          </Disclosure>
        </div>
      </section>

      <section aria-labelledby="limitations">
        <h2 id="limitations" className={h2}>
          12. Limitations — what the score does not do
        </h2>
        <ul className={list}>
          <li>
            No tax, changing income streams (other than CPF LIFE commencement
            and planned property sales), estate planning or market volatility.
            The projected Freedom Age is one deterministic path at your assumed
            real return.
          </li>
          <li>
            The Freedom Number is the simple expenses ÷ withdrawal-rate
            multiple: it does not shrink with age or net off passive income.
          </li>
          <li>
            The annual amount invested is constant in real terms (no salary
            growth); a negative portfolio compounds as net debt, never floored
            at zero.
          </li>
          <li>All income figures are self-reported; the calculator cannot verify them.</li>
          <li>
            A provisional score is a partial score, not a like-for-like comparison
            with a complete score. It usually rises as missing information is
            completed, but adding debts lowers it.
          </li>
          <li>
            &ldquo;Not yet projected&rdquo;, never invented, when inputs cannot
            support a credible projection — missing retirement expenses,
            starting capital or real-return assumption; nothing invested and no
            sale planned; or the number never reached by the longevity age.
          </li>
        </ul>
      </section>

      <section aria-labelledby="withdrawal-rate">
        <h2 id="withdrawal-rate" className={h2}>
          13. Withdrawal-rate assumptions
        </h2>
        <p className={p}>
          The withdrawal rate answers: what share of your capital could you draw
          each year? A lower rate is a more cautious assumption — it asks for
          more capital for the same spending — and a higher rate asks for less.
          The rate is your assumption, not a fact about markets.
        </p>
        <div className="mt-4 overflow-x-auto rounded-card border border-sage">
          <table className="w-full min-w-[28rem] text-left text-sm">
            <caption className="bg-ivory px-4 py-2.5 text-left text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
              Freedom Number by withdrawal rate
            </caption>
            <tbody>
              {WITHDRAWAL_RATES.map(([rate, multiple]) => (
                <tr key={rate} className="border-t border-sage/70">
                  <th scope="row" className="w-32 px-4 py-2 font-display font-extrabold text-navy">
                    {rate}
                  </th>
                  <td className="px-4 py-2 text-slate">{multiple}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={p}>
          Your chosen rate is shown on the results page with the number it
          produced, alongside the Freedom Number at all four rates. Change it
          on the calculator&apos;s Confirm screen — there is no live control on
          the results page.
        </p>
        <Formula label="Real return">
          {"real return = (1 + nominal return) ÷ (1 + inflation) − 1"}
        </Formula>
        <p className={p}>
          The projection uses a real return — a nominal return adjusted for
          inflation. The calculator collects the nominal return and inflation
          you assume and converts them before projecting, in today&apos;s
          dollars.
        </p>
      </section>

      <section aria-labelledby="not-a-guarantee">
        <h2 id="not-a-guarantee" className={h2}>
          14. Why the score is not a guarantee of retirement readiness
        </h2>
        <p className={p}>
          A score describes a position under your own assumptions. It cannot
          guarantee retirement readiness, because the assumptions themselves are
          uncertain: spending changes, income changes, markets do not move in a
          straight line, and rules — CPF included — change over time. A score of
          100 means the figures you entered show the indicators of financial
          independence today; it does not mean you can safely retire, and it is
          never presented that way.
        </p>
        <p className={p}>
          Use it to see which part of your position matters most, and review it
          when your figures or plans change.
        </p>
        <p className="mt-6">
          <Link
            href="/tools/freedom-calculator"
            className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            Take the Full Freedom Score →
          </Link>
        </p>
      </section>

      <section aria-labelledby="sources">
        <h2 id="sources" className={h2}>
          15. Sources
        </h2>
        <p className={p}>
          The 35/25/20/10/10 weights are MyMoneyDecoder&apos;s own design
          choice, from no external study — published in full in section 2 so
          the arithmetic is checkable.
        </p>
        <p className={p}>
          The withdrawal-rate options (2.5%, 3%, 3.5%, 4%) come from the 4% rule
          literature:{" "}
          <a
            href="https://www.financialplanningassociation.org/sites/default/files/2021-04/MAR04%20Determining%20Withdrawal%20Rates%20Using%20Historical%20Data.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            Bengen (1994), &ldquo;Determining Withdrawal Rates Using Historical
            Data&rdquo;, Journal of Financial Planning
          </a>
          {", "}
          <a
            href="https://www.aaii.com/files/pdf/6794_retirement-savings-choosing-a-withdrawal-rate-that-is-sustainable.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            Cooley, Hubbard &amp; Walz (1998), &ldquo;Retirement Savings:
            Choosing a Withdrawal Rate That Is Sustainable&rdquo;, AAII Journal
            (the Trinity study)
          </a>
          {", and "}
          <a
            href="https://www.morningstar.com/content/cs-assets/v3/assets/blt9415ea4cc4157833/bltb73b87c5d0c70ead/The_State_of_Retirement_Income_2025.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            Morningstar (2025), The State of Retirement Income
          </a>{" "}
          (3.9% base case, 30-year, 90% success). The rate you choose is an
          assumption, not a guarantee — see section 13.
        </p>
        <p className={p}>
          Expected return and inflation are assumptions you enter, not sourced
          forecasts. Singapore CPI history is published by{" "}
          <a
            href="https://www.singstat.gov.sg/find-data/explore-data-themes/economy-prices/consumer-price-index/latest-news-data"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            SingStat
          </a>
          .
        </p>
        <p className={p}>
          Zero income and the 90 cap are a deliberate design choice, not an
          error (see section 2): accumulation is not applicable rather than
          zero, its 10% weight is not redistributed, and a missing weight is
          never moved elsewhere.
        </p>
      </section>

      <FaqSection faqs={METHODOLOGY_FAQS} heading="16. Frequently asked questions" collapsible />
    </div>
  );
}
