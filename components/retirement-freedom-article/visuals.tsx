import Link from "next/link";
import {
  HOUSEHOLD_SCENARIOS,
  formatInvestableAssets,
  formatSingaporeDollars,
  freedomGap,
  incomeCoveragePercent,
} from "@/lib/retirement-freedom-article";

const panelClass =
  "my-8 overflow-hidden rounded-3xl border border-sage bg-white shadow-sm";
const eyebrowClass =
  "text-xs font-bold uppercase tracking-[0.18em] text-emerald";

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate/70">
        {label}
      </dt>
      <dd className="mt-1 font-display text-xl font-extrabold text-navy sm:text-2xl">
        {value}
      </dd>
    </div>
  );
}

export function RetirementKeyTakeawaysVisual() {
  const takeaways = [
    {
      value: "S$3m ≠ freedom",
      label: "Assets alone do not decide",
    },
    {
      value: "Paid vs mortgage",
      label: "Housing changes monthly needs",
    },
    {
      value: "S$500 vs S$5,000",
      label: "Illustrative monthly Freedom Gaps",
    },
    {
      value: "45 → 65",
      label: "Inflation compounds; CPF LIFE comes later",
    },
  ];

  return (
    <figure
      className="my-8 overflow-hidden rounded-3xl border border-sage bg-white shadow-sm"
      aria-labelledby="retirement-key-takeaways-title"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 bg-ivory px-5 py-5 sm:px-8">
        <div>
          <p className={eyebrowClass}>Key takeaways</p>
          <p
            id="retirement-key-takeaways-title"
            className="mt-1 font-display text-2xl font-extrabold leading-tight text-navy"
          >
            S$3 million is a starting point, not the answer.
          </p>
        </div>
        <p className="font-display text-sm font-bold text-emerald">
          Wealth ≠ freedom
        </p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {takeaways.map((takeaway, index) => (
          <section
            key={takeaway.value}
            className={`min-w-0 px-4 py-5 sm:px-6 ${
              index % 2 === 1 ? "bg-sage/35" : "bg-white"
            } ${index >= 2 ? "border-t border-sage lg:border-t-0" : ""}`}
            aria-label={`${takeaway.value}: ${takeaway.label}`}
          >
            <p className="font-display text-lg font-extrabold leading-tight text-navy sm:text-xl">
              {takeaway.value}
            </p>
            <p className="mt-2 text-sm leading-snug text-slate">
              {takeaway.label}
            </p>
          </section>
        ))}
      </div>
      <figcaption className="bg-navy px-5 py-4 text-center font-display font-bold leading-relaxed text-ivory sm:px-8">
        Desired spending − sustainable non-employment income ={" "}
        <span className="text-gold">Freedom Gap</span>
      </figcaption>
    </figure>
  );
}

export function RetirementOpeningComparison() {
  const stretched = HOUSEHOLD_SCENARIOS[2];
  const closer = HOUSEHOLD_SCENARIOS[0];
  const cards = [
    {
      household: stretched,
      kicker: "Household C · Private home with mortgage",
      summary:
        "Joint-highest investable assets in this comparison, but high monthly commitments leave the largest gap.",
      dark: true,
    },
    {
      household: closer,
      kicker: "Household A · Fully paid HDB",
      summary:
        "Half the investable assets of Household C, yet much closer to covering monthly spending without employment income.",
      dark: false,
    },
  ];

  return (
    <figure className={panelClass} aria-labelledby="opening-comparison-title">
      <div className="bg-navy px-5 py-6 text-ivory sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          The S$3 million question
        </p>
        <p
          id="opening-comparison-title"
          className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl"
        >
          More wealth does not always mean more freedom.
        </p>
        <p className="mt-3 max-w-2xl leading-relaxed text-ivory/85">
          Two households can hold substantial assets and face very different
          monthly realities. This opening comparison uses the illustrative
          Household C and Household A scenarios explored below; it does not
          assign either household a home value or net worth.
        </p>
      </div>
      <div className="grid md:grid-cols-2">
        {cards.map(({ household, kicker, summary, dark }) => (
          <section
            key={household.id}
            className={`px-5 py-6 sm:px-8 ${dark ? "bg-ivory" : "bg-sage/40"}`}
            aria-label={kicker}
          >
            <p className={eyebrowClass}>{kicker}</p>
            <p className="mt-2 font-display text-xl font-extrabold text-navy">
              {household.label}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate">{summary}</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
              <Metric
                label="Investable assets"
                value={formatInvestableAssets(household.investableAssets)}
              />
              <Metric
                label="Monthly spending"
                value={formatSingaporeDollars(household.monthlySpending)}
              />
              <Metric
                label="Investment income"
                value={`${formatSingaporeDollars(household.monthlyInvestmentIncome)}/mo`}
              />
              <Metric
                label="Freedom Gap"
                value={`${formatSingaporeDollars(
                  freedomGap(
                    household.monthlySpending,
                    household.monthlyInvestmentIncome,
                  ),
                )}/mo`}
              />
            </dl>
          </section>
        ))}
      </div>
      <figcaption className="border-t border-sage px-5 py-4 text-sm text-slate sm:px-8">
        Scroll to see why housing, spending and income coverage can matter as
        much as the headline asset figure. ↓
      </figcaption>
    </figure>
  );
}

export function WealthFreedomConcepts() {
  const concepts = [
    {
      number: "01",
      title: "Net Worth",
      definition: "What you own minus what you owe.",
      detail: "A balance-sheet snapshot at a point in time.",
    },
    {
      number: "02",
      title: "Cash Flow",
      definition: "How much money comes in and goes out.",
      detail: "The monthly movement behind the snapshot.",
    },
    {
      number: "03",
      title: "Financial Freedom",
      definition:
        "How much of your lifestyle can be supported without employment income.",
      detail: "The degree of control you have over your time.",
    },
  ];

  return (
    <figure className={panelClass} aria-label="Net worth, cash flow and financial freedom compared">
      <div className="grid sm:grid-cols-3">
        {concepts.map((concept, index) => (
          <section
            key={concept.title}
            className={`px-5 py-6 sm:px-6 ${index === 2 ? "bg-navy text-ivory" : "bg-white"}`}
          >
            <p className={`font-display text-sm font-extrabold ${index === 2 ? "text-gold" : "text-emerald"}`}>
              {concept.number}
            </p>
            <p className={`mt-3 font-display text-xl font-extrabold ${index === 2 ? "text-ivory" : "text-navy"}`}>
              {concept.title}
            </p>
            <p className={`mt-2 leading-relaxed ${index === 2 ? "text-ivory/90" : "text-slate"}`}>
              {concept.definition}
            </p>
            <p className={`mt-3 text-sm leading-relaxed ${index === 2 ? "text-ivory/70" : "text-slate/75"}`}>
              {concept.detail}
            </p>
          </section>
        ))}
      </div>
      <figcaption className="border-t border-sage bg-ivory px-5 py-5 font-display text-lg font-bold leading-relaxed text-navy sm:px-8">
        Your net worth tells you how wealthy you are. Your cash flow tells you
        how your money works. Your financial freedom tells you how much
        control you have over your time.
      </figcaption>
    </figure>
  );
}

export function HousingBalanceSheet() {
  return (
    <figure className={panelClass} aria-labelledby="housing-balance-title">
      <div className="px-5 py-6 sm:px-8">
        <p className={eyebrowClass}>A simple balance sheet</p>
        <p id="housing-balance-title" className="mt-2 font-display text-2xl font-extrabold text-navy">
          Where wealth is held matters
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Three parts of a household balance sheet">
          {[
            ["Home equity", "Housing security; not automatically monthly income."],
            ["Investable assets", "Assets that may support spending or produce income."],
            ["Outstanding liabilities", "Loans and commitments that still need monthly cash flow."],
          ].map(([title, text], index) => (
            <div
              key={title}
              className={`rounded-2xl px-4 py-4 ${index === 1 ? "bg-sage" : index === 2 ? "bg-gold/20" : "bg-ivory"}`}
            >
              <p className="font-display font-extrabold text-navy">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate">{text}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="grid border-t border-sage md:grid-cols-2">
        <section className="px-5 py-6 sm:px-8" aria-label="Fully paid home scenario">
          <p className={eyebrowClass}>Scenario 1</p>
          <p className="mt-2 font-display text-xl font-extrabold text-navy">Fully paid home</p>
          <div className="mt-3 space-y-2 text-slate">
            <p>Property provides housing security.</p>
            <p>No outstanding mortgage repayment.</p>
            <p>Investment assets can focus on supporting lifestyle expenses.</p>
          </div>
        </section>
        <section className="bg-ivory px-5 py-6 sm:px-8" aria-label="Home with outstanding mortgage scenario">
          <p className={eyebrowClass}>Scenario 2</p>
          <p className="mt-2 font-display text-xl font-extrabold text-navy">
            Home with outstanding mortgage
          </p>
          <div className="mt-3 space-y-2 text-slate">
            <p>Property may have substantial value.</p>
            <p>The outstanding loan creates a monthly financial commitment.</p>
            <p>Investment assets must support both lifestyle and housing costs.</p>
          </div>
        </section>
      </div>
      <figcaption className="border-t border-sage px-5 py-4 font-semibold text-navy sm:px-8">
        Property value is not equivalent to liquid retirement income.
      </figcaption>
    </figure>
  );
}

export function CpfLifeTimeline() {
  const milestones = [
    {
      age: "45",
      title: "Potential early-retirement period",
      text: "Spending may need to be supported from investable assets and other non-employment income before CPF LIFE payouts begin.",
    },
    {
      age: "55",
      title: "CPF milestones",
      text: "CPF retirement-account milestones and applicable withdrawal rules become relevant, subject to each member’s balances and CPF rules.",
    },
    {
      age: "65",
      title: "CPF LIFE payouts can begin",
      text: "CPF LIFE can become a future income layer from age 65, subject to eligibility and CPF rules. Investment income and CPF LIFE may then work together.",
    },
  ];

  return (
    <figure className={panelClass} aria-labelledby="cpf-timeline-title">
      <div className="px-5 py-6 sm:px-8">
        <p className={eyebrowClass}>Your future income layer</p>
        <p id="cpf-timeline-title" className="mt-2 font-display text-2xl font-extrabold text-navy">
          CPF LIFE arrives later in the timeline
        </p>
        <ol className="mt-7 space-y-0" style={{ listStyle: "none", paddingLeft: 0 }}>
          {milestones.map((milestone, index) => (
            <li key={milestone.age} className="relative flex gap-4 pb-7 last:pb-0" style={{ marginBottom: 0 }}>
              {index < milestones.length - 1 && (
                <span aria-hidden="true" className="absolute left-6 top-12 h-[calc(100%-3rem)] w-px bg-sage" />
              )}
              <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy font-display font-extrabold text-ivory">
                {milestone.age}
              </span>
              <div className="min-w-0 pt-1">
                <p className="font-display text-lg font-extrabold text-navy">{milestone.title}</p>
                <p className="mt-1 leading-relaxed text-slate">{milestone.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm leading-relaxed text-slate">
          No CPF LIFE payout figure is assumed in this article. For the
          retirement-sum and payout context, read{" "}
          <Link href="/articles/how-much-wealth-retire-singapore">
            How Much Wealth Do You Need to Retire Comfortably in Singapore?
          </Link>
          .
        </p>
      </div>
    </figure>
  );
}

export function FreedomGapVisual() {
  const spending = 8_000;
  const income = 7_000;
  const gap = freedomGap(spending, income);
  const coverage = incomeCoveragePercent(spending, income);

  return (
    <figure className="my-8 overflow-hidden rounded-3xl bg-navy text-ivory shadow-sm" aria-labelledby="freedom-gap-title">
      <div className="px-5 py-7 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          The signature concept
        </p>
        <p id="freedom-gap-title" className="mt-3 font-display text-2xl font-extrabold leading-snug sm:text-3xl">
          Freedom Gap = Desired Monthly Spending − Sustainable Monthly
          Non-Employment Income
        </p>
        <dl className="mt-7 grid grid-cols-3 gap-3 sm:gap-6">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-ivory/65">Spending</dt>
            <dd className="mt-1 font-display text-xl font-extrabold sm:text-3xl">{formatSingaporeDollars(spending)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-ivory/65">Income</dt>
            <dd className="mt-1 font-display text-xl font-extrabold sm:text-3xl">{formatSingaporeDollars(income)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-gold">Gap</dt>
            <dd className="mt-1 font-display text-xl font-extrabold text-gold sm:text-3xl">{formatSingaporeDollars(gap)}</dd>
          </div>
        </dl>
        <div
          className="mt-7 flex h-12 overflow-hidden rounded-full bg-ivory/15"
          role="img"
          aria-label={`${coverage}% of monthly spending is covered by non-employment income; ${100 - coverage}% remains as the Freedom Gap.`}
        >
          <div className="flex items-center justify-center bg-emerald px-2 text-sm font-bold text-ivory" style={{ width: `${coverage}%` }}>
            {coverage}% covered
          </div>
          <div className="flex items-center justify-center bg-gold px-1 text-xs font-bold text-navy" style={{ width: `${100 - coverage}%` }}>
            {100 - coverage}%
          </div>
        </div>
        <p className="mt-5 leading-relaxed text-ivory/85">
          The smaller the gap, the closer the household is to supporting its
          lifestyle without employment income.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ivory/70">
          The Freedom Gap is an educational indicator, not a guarantee of
          retirement readiness. Income sustainability, inflation, portfolio
          risk and future obligations must also be considered.
        </p>
      </div>
    </figure>
  );
}
