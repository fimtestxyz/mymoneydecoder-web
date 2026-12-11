import Link from "next/link";
import Disclosure from "@/components/calculator/Disclosure";
import {
  HOUSEHOLD_SCENARIOS,
  SINGAPORE_BENCHMARKS,
  formatInvestableAssets,
  formatSingaporeDollars,
  freedomGap,
  incomeCoveragePercent,
} from "@/lib/retirement-freedom-article";
import { TOKENS } from "@/lib/tokens";

const panelClass =
  "my-8 overflow-hidden rounded-panel border border-sage bg-white shadow-card";
const eyebrowClass =
  "text-xs font-bold uppercase tracking-eyebrow text-emerald-dark";

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate/80">
        {label}
      </dt>
      <dd className="mt-1 font-display text-xl font-extrabold text-navy sm:text-2xl">
        {value}
      </dd>
    </div>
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
        <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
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
            <p className={`font-display text-sm font-extrabold ${index === 2 ? "text-gold" : "text-emerald-dark"}`}>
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
              className={`rounded-card px-4 py-4 ${index === 1 ? "bg-sage" : index === 2 ? "bg-gold/20" : "bg-ivory"}`}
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
        <div className="mt-7 rounded-panel bg-ivory px-4 py-5 sm:px-6">
          <p className="font-display text-lg font-extrabold text-navy">
            CPF payout ladder — turning 55 in 2026
          </p>
          <div className="mt-4 space-y-4">
            {SINGAPORE_BENCHMARKS.cpfTurning55In2026.map((item) => (
              <div key={item.label}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-navy">{item.label}</p>
                  <p className="font-display font-extrabold text-navy">
                    {formatBenchmarkDollars(item.sum)} → about {formatBenchmarkDollars(item.monthlyPayoutFrom65)}/mo
                  </p>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-sage/70" role="img" aria-label={`${item.label} ${formatBenchmarkDollars(item.sum)}, estimated payout about ${formatBenchmarkDollars(item.monthlyPayoutFrom65)} a month from age 65`}>
                  <div className="h-full rounded-full bg-emerald" style={{ width: `${(item.monthlyPayoutFrom65 / 3440) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate">
            Male Standard Plan estimates from age 65; payouts may adjust. Source:{" "}
            <a href="https://www.cpf.gov.sg/member/infohub/educational-resources/what-is-the-cpf-retirement-sum" target="_blank" rel="noopener noreferrer">CPF Retirement Sum guide</a>.
          </p>
        </div>
        <div className="mt-5 rounded-panel bg-navy px-4 py-5 text-ivory sm:px-6" role="img" aria-label="Longevity horizon: a resident aged 65 is expected to live to 86.6, another 21.6 years, based on preliminary 2025 SingStat data.">
          <div className="flex items-center justify-between gap-3 font-display font-extrabold">
            <span>Age 65</span><span className="text-gold">+21.6 years</span><span>86.6</span>
          </div>
          <div className="mt-3 h-3 rounded-full bg-gradient-to-r from-emerald via-gold to-ivory" />
          <p className="mt-3 text-sm leading-relaxed text-ivory/85">
            Expected life horizon after 65, preliminary 2025 data. Plan for a long life, not just a retirement date.{" "}
            <a href="https://www.singstat.gov.sg/find-data/explore-data-themes/population/death-and-life-expectancy/latest-news-data" target="_blank" rel="noopener noreferrer" className="font-semibold text-gold">SingStat source</a>
          </p>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-slate">
          For broader context, read{" "}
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
    <figure className="my-8 overflow-hidden rounded-panel bg-navy text-ivory shadow-card" aria-labelledby="freedom-gap-title">
      <div className="px-5 py-7 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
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
          <div className="flex items-center justify-center bg-emerald-dark px-2 text-sm font-bold text-ivory" style={{ width: `${coverage}%` }}>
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

function formatBenchmarkDollars(value: number): string {
  return `S$${value.toLocaleString("en-SG", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function SingaporeSkylineIllustration() {
  return (
    <svg
      viewBox="0 0 640 190"
      className="h-auto w-full"
      role="img"
      aria-label="Illustration of Singapore HDB blocks, a condominium, trees and an MRT train."
    >
      <rect width="640" height="190" rx="24" fill="var(--color-sage)" opacity="0.45" />
      <circle cx="552" cy="42" r="24" fill="var(--color-gold)" />
      {[28, 92, 156].map((x, building) => (
        <g key={x}>
          <rect x={x} y={52 + building * 8} width="52" height={104 - building * 8} rx="5" fill={building === 1 ? TOKENS.white : "var(--color-ivory)"} stroke="var(--color-navy)" strokeWidth="2" />
          {[0, 1, 2, 3].map((row) =>
            [0, 1].map((col) => (
              <rect key={`${row}-${col}`} x={x + 10 + col * 22} y={66 + building * 8 + row * 20} width="12" height="10" rx="2" fill={row === building ? "var(--color-gold)" : "var(--color-sage)"} />
            )),
          )}
        </g>
      ))}
      <rect x="250" y="34" width="78" height="122" rx="8" fill="var(--color-navy)" />
      {[0, 1, 2, 3, 4].map((row) =>
        [0, 1, 2].map((col) => (
          <rect key={`${row}-${col}`} x={264 + col * 20} y={50 + row * 20} width="12" height="11" rx="2" fill={row === 2 && col === 1 ? "var(--color-gold)" : "var(--color-ivory)"} opacity="0.92" />
        )),
      )}
      <path d="M356 156v-58m0 0c-24 0-34-14-34-30m34 30c24 0 34-14 34-30" stroke="var(--color-emerald)" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx="322" cy="58" r="24" fill="var(--color-emerald)" opacity="0.82" />
      <circle cx="390" cy="58" r="24" fill="var(--color-emerald)" opacity="0.65" />
      <rect x="430" y="104" width="168" height="38" rx="18" fill={TOKENS.white} stroke="var(--color-navy)" strokeWidth="2" />
      <path d="M430 124h168" stroke="var(--color-emerald)" strokeWidth="7" />
      {[452, 492, 532].map((x) => (
        <rect key={x} x={x} y="112" width="28" height="14" rx="4" fill="var(--color-sage)" />
      ))}
      <path d="M18 164h604" stroke="var(--color-navy)" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <text x="54" y="182" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-navy)">HDB</text>
      <text x="289" y="182" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-navy)">Condo</text>
      <text x="514" y="182" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-navy)">MRT</text>
    </svg>
  );
}

export function SingaporeBenchmarks() {
  const maxDwelling = Math.max(
    ...SINGAPORE_BENCHMARKS.retireePerMemberByDwelling.map((item) => item.amount),
  );
  const basket = ["Home", "Kopi & food", "MRT", "Family", "Healthcare", "Travel"];
  return (
    <figure className={panelClass} aria-labelledby="singapore-benchmarks-title">
      <div className="px-5 py-6 sm:px-8">
        <p className={eyebrowClass}>Singapore benchmarks · 2023</p>
        <p id="singapore-benchmarks-title" className="mt-2 font-display text-2xl font-extrabold text-navy">
          The average retiree household spent S$2,349 a month
        </p>
        <div className="mt-5">
          <SingaporeSkylineIllustration />
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-4">
          <Metric label="All resident households" value="S$5,931/mo" />
          <Metric label="Retiree households 65+" value="S$2,349/mo" />
          <Metric label="Per household member" value="S$1,986/mo" />
          <Metric label="Per retiree member" value="S$1,383.60/mo" />
        </dl>

        <div className="mt-7" aria-label="Housing, food and transport made up 63.2 percent of resident household expenditure">
          <div className="flex h-11 overflow-hidden rounded-full text-xs font-extrabold text-ivory" role="img" aria-label="Housing 29.8 percent, food 20.0 percent and transport 13.4 percent, totalling 63.2 percent.">
            <span className="flex items-center justify-center bg-navy" style={{ width: "29.8%" }}>Housing 29.8%</span>
            <span className="flex items-center justify-center bg-emerald" style={{ width: "20%" }}>Food 20%</span>
            <span className="flex items-center justify-center bg-gold text-navy" style={{ width: "13.4%" }}>13.4%</span>
            <span className="flex flex-1 items-center justify-center bg-sage text-navy">Other</span>
          </div>
          <p className="mt-2 text-sm text-slate">Housing, food and transport = <strong className="text-navy">63.2%</strong> of resident household spending.</p>
        </div>

        <div className="mt-7">
          <p className="font-display text-lg font-extrabold text-navy">Retiree spending per member, by home type</p>
          <div className="mt-4 space-y-3">
            {SINGAPORE_BENCHMARKS.retireePerMemberByDwelling.map((item) => (
              <div key={item.label} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-2 text-sm sm:grid-cols-[11rem_1fr_auto] sm:gap-3">
                <span className="font-semibold text-slate">{item.label}</span>
                <span className="h-3 overflow-hidden rounded-full bg-sage/60" role="img" aria-label={`${item.label}: ${formatBenchmarkDollars(item.amount)} per household member per month`}>
                  <span className="block h-full rounded-full bg-emerald" style={{ width: `${(item.amount / maxDwelling) * 100}%` }} />
                </span>
                <span className="font-display font-extrabold text-navy">{formatBenchmarkDollars(item.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7 rounded-card bg-ivory px-4 py-4">
          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">Your monthly life basket</p>
          <ul className="mt-3 flex flex-wrap gap-2" style={{ listStyle: "none", paddingLeft: 0 }}>
            {basket.map((item) => (
              <li key={item} className="rounded-full border border-sage bg-white px-3 py-1.5 text-sm font-semibold text-navy" style={{ marginBottom: 0 }}>{item}</li>
            ))}
          </ul>
        </div>

        <Disclosure title="How to read these benchmarks" detail="Averages, not a retirement target" className="mt-5">
          <div className="space-y-3 leading-relaxed text-slate">
            <p>Retiree households are households made up solely of non-employed people aged 65 and above in the 2023 Household Expenditure Survey. The figures describe those retirees in 2023; they are not a recommendation for your retirement.</p>
            <p>Owner-occupied housing can also involve imputed rent that is excluded where applicable, so a paid-up home may look cheaper in cash spending than its full economic housing cost.</p>
            <p>
              Sources:{" "}
              <a href="https://www.singstat.gov.sg/files/ef8b6bed-8176-433d-a436-c5b47d1273f6.pdf" target="_blank" rel="noopener noreferrer">SingStat HES 2023</a>{" "}
              and the{" "}
              <a href="https://www.singstat.gov.sg/publication-resources/report-on-the-household-expenditure-survey-2023" target="_blank" rel="noopener noreferrer">HES 2023 report</a>.
            </p>
          </div>
        </Disclosure>
      </div>
    </figure>
  );
}
