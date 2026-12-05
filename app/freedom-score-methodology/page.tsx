import Link from "next/link";
import FreedomScoreDisclaimer from "@/components/FreedomScoreDisclaimer";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How We Calculate Your Freedom Score",
  description:
    "How the MyMoneyDecoder Freedom Score is calculated: the five dimensions and their weights, the Freedom Number, CPF and property treatment, sustainable passive income, emergency reserves, lifestyle flexibility, withdrawal-rate assumptions and the limitations of the score. Educational information, not financial advice.",
  path: "/freedom-score-methodology",
});

const h2 =
  "mt-10 font-display text-2xl font-extrabold text-navy first:mt-0";
const p = "mt-3 text-base leading-relaxed text-slate";
const list = "mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-slate";
const formula =
  "mt-3 rounded-lg bg-sage/50 px-4 py-3 font-mono text-sm leading-relaxed text-navy";

export default function FreedomScoreMethodologyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools · Freedom Score
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        How We Calculate Your MyMoneyDecoder Freedom Score
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        The Freedom Score is one number, 0–100, that describes your
        financial position today under the assumptions you enter. This
        page shows every formula, assumption and limitation behind it,
        so you can check the arithmetic yourself.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        All figures are in today&apos;s dollars (S$) unless stated
        otherwise. The calculator rounds displayed dollar amounts to the
        nearest dollar; the score itself is the only figure rounded by
        the calculation (to the nearest whole number).
      </p>
      <div className="mt-8">
        <FreedomScoreDisclaimer />
      </div>

      <section aria-labelledby="what-it-measures" className="mt-10">
        <h2 id="what-it-measures" className={h2}>
          1. What the score measures
        </h2>
        <p className={p}>
          The score measures how close your accessible capital and your
          recurring income are to supporting the lifestyle you want, how
          resilient that position is to a shock, how fast you are
          accumulating, and how flexible your lifestyle is under
          different ways of working. It is a snapshot of a position, not
          a prediction and not a plan: change any assumption and the
          score changes with it.
        </p>
        <p className={p}>
          A score of 100 means your figures show the indicators of
          financial independence under your own assumptions. It does not
          guarantee retirement — assumptions change over time, markets
          move, and spending changes. The bands are: 0–19 Early Financial
          Journey, 20–39 Building Financial Foundations, 40–59 Growing
          Financial Freedom, 60–79 Approaching Financial Independence,
          80–99 Financially Strong, 100 Financial Independence Indicators
          Achieved.
        </p>
      </section>

      <section aria-labelledby="five-dimensions">
        <h2 id="five-dimensions" className={h2}>
          2. The five dimensions and their weights
        </h2>
        <p className={p}>
          The overall score is the weighted sum of five dimensions, each
          scored 0–100:
        </p>
        <ul className={list}>
          <li>
            <strong className="text-navy">Financial Progress — 35%.</strong>{" "}
            Accessible investable assets against your Freedom Number.
          </li>
          <li>
            <strong className="text-navy">Passive Income — 25%.</strong>{" "}
            How much of your retirement spending sustainable passive
            income covers.
          </li>
          <li>
            <strong className="text-navy">Resilience — 20%.</strong> How
            many months of essential spending your liquid assets cover.
          </li>
          <li>
            <strong className="text-navy">Accumulation — 10%.</strong> Your
            savings rate against a 50% reference rate.
          </li>
          <li>
            <strong className="text-navy">Flexibility — 10%.</strong> How
            much of your retirement spending recurring income covers under
            your selected way of working.
          </li>
        </ul>
        <p className={formula}>
          Overall score = round( Financial Progress × 0.35 + Passive
          Income × 0.25 + Resilience × 0.20 + Accumulation × 0.10 +
          Flexibility × 0.10 )
        </p>
        <p className={p}>
          A dimension that cannot be calculated — because an input is
          missing — is labelled provisional, contributes 0 to the total,
          and its weight is never redistributed to the other dimensions.
          The overall score is then flagged provisional: it is a floor
          that can only rise as the missing information is completed.
          When annual income is exactly zero, the accumulation dimension
          is not applicable rather than zero — it is not scored, and its
          10% weight is still not redistributed, so a fully covered
          retiree&apos;s overall score caps at 90 by design.
        </p>
        <p className={p}>
          Missing is not the same as zero. A blank field means
          &ldquo;not provided&rdquo;; a zero means &ldquo;provided as
          zero&rdquo;. Zero passive income with expenses provided scores
          0 and is complete — zero is data, not missing.
        </p>
      </section>

      <section aria-labelledby="fi-progress">
        <h2 id="fi-progress" className={h2}>
          3. Financial progress — how close you are to your Freedom Number
        </h2>
        <p className={formula}>
          Financial Progress = min( accessible investable assets ÷ Freedom
          Number × 100, 100 )
        </p>
        <p className={p}>
          Accessible investable assets are liquid assets (cash, savings,
          fixed deposits and other liquid deposits) plus listed
          investments at current market value (Singapore stocks, overseas
          stocks, ETFs, REITs, bonds, unit trusts and other marketable
          securities). Each sum is counted only when at least one of its
          components was provided.
        </p>
        <p className={p}>
          The Freedom Number is explained in section 7. If either figure
          is missing, this dimension is provisional.
        </p>
      </section>

      <section aria-labelledby="passive-income">
        <h2 id="passive-income" className={h2}>
          4. Sustainable passive income
        </h2>
        <p className={formula}>
          Sustainable passive income = bank interest + bond interest +
          sustainable dividends + sustainable REIT distributions + net
          rental income + other recurring passive income
        </p>
        <p className={p}>
          Dividends and REIT distributions count here only excluding any
          return-of-capital portion. Return of capital is tracked
          separately and excluded: it is your own capital coming back,
          not income the capital produced. Gross distributions are
          tracked separately and never added.
        </p>
        <p className={p}>
          Net rental income is gross rent minus operating expenses
          (expenses, maintenance, property tax and other operating
          costs), annualised. Mortgage payments are not deducted from
          rental income: the mortgage is already reflected in the
          property&apos;s equity and in monthly debt payments, so
          deducting it again would double-count.
        </p>
        <p className={formula}>
          Passive Income dimension = min( lifestyle coverage × 100, 100
          ), where lifestyle coverage = sustainable passive income ÷
          annual retirement expenses. Essential coverage = sustainable
          passive income ÷ annual essential expenses.
        </p>
        <p className={p}>
          All income figures are self-reported — entered by you, and
          never described as verified. The calculator cannot verify them.
        </p>
      </section>

      <section aria-labelledby="cpf">
        <h2 id="cpf" className={h2}>
          5. How CPF is treated
        </h2>
        <p className={p}>
          CPF balances (Ordinary, Special, Retirement and MediSave
          Accounts) are shown separately and count toward net worth only.
          CPF is never part of accessible capital, so it is never treated
          as capital you can spend before retirement.
        </p>
        <p className={p}>
          CPF LIFE is a future recurring income stream, not a lump sum.
          The expected monthly payout is annualised and counted only from
          its commencement age, and only inside the projected Freedom Age
          simulation. Balances and the payout are never counted twice.
        </p>
      </section>

      <section aria-labelledby="property">
        <h2 id="property" className={h2}>
          6. How property equity is treated
        </h2>
        <p className={formula}>
          Property equity = market value − mortgage outstanding
        </p>
        <p className={p}>
          Owner-occupied equity is excluded from accessible capital: you
          cannot spend your home. Investment and other property equity is
          shown separately and counts toward net worth. A planned sale or
          downsizing contributes net sale proceeds — sale price minus
          mortgage outstanding minus transaction costs — only inside the
          projected Freedom Age simulation, at the planned age; from that
          age the property stops earning rent in the simulation, because
          it has been sold.
        </p>
        <p className={p}>
          Net worth is the sum of accessible investable assets, CPF
          balances, property equity and other assets, minus other
          liabilities. Mortgage liabilities are never double-counted:
          property equity is already net of each mortgage, and the
          mortgage is not also subtracted as a separate liability. When
          any component is missing, the total is an honest lower bound,
          labelled as such with the missing components listed.
        </p>
      </section>

      <section aria-labelledby="freedom-number">
        <h2 id="freedom-number" className={h2}>
          7. The Freedom Number
        </h2>
        <p className={formula}>
          Freedom Number = annual retirement expenses ÷ withdrawal rate
        </p>
        <p className={p}>
          The withdrawal rate is chosen by you from 2.5%, 3%, 3.5% or 4%
          (default 4%). It is an assumption, not a guarantee: a lower
          rate gives a larger Freedom Number, and different rates produce
          different results. Passive income is deliberately not netted
          out of the Freedom Number — it is recognised in the
          passive-income and flexibility dimensions instead, so each
          dimension stays independently readable.
        </p>
      </section>

      <section aria-labelledby="reserves">
        <h2 id="reserves" className={h2}>
          8. Emergency reserves
        </h2>
        <p className={formula}>
          Emergency-fund months = liquid assets ÷ monthly essential
          expenses. Resilience = min( emergency-fund months ÷ 12 × 100,
          100 )
        </p>
        <p className={p}>
          The reference is 12 months of essential spending. Only liquid
          assets count — cash, savings and fixed deposits — never stocks
          or CPF. Monthly debt payments are compared separately with
          monthly recurring household income (after-tax income plus
          sustainable passive income, divided by 12) as a debt-obligation
          indicator; it is shown alongside resilience, not scored.
        </p>
      </section>

      <section aria-labelledby="flexibility">
        <h2 id="flexibility" className={h2}>
          9. Lifestyle flexibility
        </h2>
        <p className={formula}>
          Flexibility = min( max( (sustainable passive income + expected
          recurring income under the selected scenario) ÷ annual
          retirement expenses, 0 ) × 100, 100 )
        </p>
        <p className={p}>
          All five scenarios are shown — full-time work, part-time work,
          self-employment, career break and complete retirement — each
          with its expected annual recurring income, its annual cash flow
          (scenario income plus passive income minus retirement
          spending), and whether it covers essential and lifestyle
          spending. The score uses the scenario you select; the others
          are shown for comparison.
        </p>
        <p className={p}>
          Flexibility is a coverage ratio. It is never described as a
          probability of success.
        </p>
      </section>

      <section aria-labelledby="limitations">
        <h2 id="limitations" className={h2}>
          10. Limitations — what the score does not do
        </h2>
        <ul className={list}>
          <li>
            It does not model tax, changing income streams over time
            (other than CPF LIFE commencement and planned property
            sales), estate planning, or market volatility. The projected
            Freedom Age is a single deterministic path at your assumed
            real return.
          </li>
          <li>
            The Freedom Number is the simple expenses ÷ withdrawal-rate
            multiple. It does not shrink as the freedom age rises, and it
            does not net off passive income.
          </li>
          <li>
            The projection&apos;s annual amount invested is held constant
            in real terms — it does not grow with salary — and the
            portfolio is floored at zero.
          </li>
          <li>
            All income figures are self-reported; the calculator cannot
            verify them.
          </li>
          <li>
            A provisional overall score is a partial (floor) score, not a
            like-for-like comparison with a complete score.
          </li>
          <li>
            The projected Freedom Age is &ldquo;not yet projected&rdquo;
            rather than invented when the inputs cannot support a
            credible projection — for example when retirement expenses,
            starting capital or a real-return assumption are missing, or
            when the number is never reached by the longevity age.
          </li>
        </ul>
      </section>

      <section aria-labelledby="withdrawal-rate">
        <h2 id="withdrawal-rate" className={h2}>
          11. Withdrawal-rate assumptions
        </h2>
        <p className={p}>
          The withdrawal rate answers: what share of your capital could
          you draw each year? At 4%, the Freedom Number is 25 times
          annual retirement spending; at 3%, it is about 33 times; at
          2.5%, 40 times. A lower rate is a more cautious assumption — it
          asks for more capital for the same spending — and a higher rate
          asks for less. The rate you choose is shown on your results
          page alongside the number it produced, and you can change it to
          see how the number moves. The rate is your assumption, not a
          fact about markets.
        </p>
        <p className={p}>
          The projection uses a real return — a nominal return adjusted
          for inflation: real return = (1 + nominal return) ÷ (1 +
          inflation) − 1. The calculator collects the nominal return and
          inflation you assume and converts them before projecting, in
          today&apos;s dollars.
        </p>
      </section>

      <section aria-labelledby="not-a-guarantee">
        <h2 id="not-a-guarantee" className={h2}>
          12. Why the score is not a guarantee of retirement readiness
        </h2>
        <p className={p}>
          A score describes a position under your own assumptions. It
          cannot guarantee retirement readiness, because the assumptions
          themselves are uncertain: spending changes, income changes,
          markets do not move in a straight line, and rules — CPF
          included — change over time. A score of 100 means the figures
          you entered show the indicators of financial independence
          today; it does not mean you can safely retire, and it is never
          presented that way.
        </p>
        <p className={p}>
          Treat the score as a way to see which part of your position
          matters most — the dimensions, the gap to your Freedom Number,
          and the assumptions behind them — and review it when your
          figures or your plans change.
        </p>
        <p className="mt-6">
          <Link
            href="/tools/freedom-calculator"
            className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
          >
            Calculate your Freedom Score →
          </Link>
        </p>
      </section>
    </div>
  );
}
