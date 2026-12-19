/**
 * CpfLifeVisuals — plain-language visuals for the FRS article.
 * CPF LIFE payouts are CPF Board estimates (turning 55 in 2026,
 * from 65, male Standard Plan; may adjust). Budgets are labelled
 * examples, not official figures. Inflation bars are arithmetic
 * at an assumed 2.5% a year.
 */

const BUDGET = [
  { label: "Hawker + home food", amount: 600, note: "Most meals simple, some treats" },
  { label: "Utilities + conservancy", amount: 250, note: "Lights, water, town council" },
  { label: "Household + personal", amount: 200, note: "Groceries, toiletries, small repairs" },
  { label: "Kopi, family, fun", amount: 170, note: "The part that makes it a life" },
  { label: "Polyclinic + health", amount: 150, note: "Routine care, set aside monthly" },
  { label: "MRT + bus", amount: 100, note: "Getting around, no car" },
  { label: "Phone", amount: 30, note: "One basic plan" },
];

const SCENARIOS = [
  {
    title: "Basic month, home paid off",
    spend: "S$1,500/mo",
    verdict: "Yes",
    tone: "bg-emerald-dark text-ivory",
    lines: ["FRS pays about S$1,780", "About S$280 spare", "Basic sum S$950 is not enough"],
  },
  {
    title: "Comfortable, on your own",
    spend: "S$2,500/mo",
    verdict: "Close",
    tone: "bg-gold text-navy",
    lines: ["FRS covers about 71%", "Gap about S$720/mo", "Your savings cover the gap"],
  },
  {
    title: "Basic month + rent a room",
    spend: "S$2,400/mo",
    verdict: "No",
    tone: "bg-navy text-ivory",
    lines: ["About S$620 short", "Rent breaks the budget", "Enhanced S$3,440 would cover it"],
  },
  {
    title: "Couple, both hit the FRS",
    spend: "S$4,000/mo",
    verdict: "Mostly",
    tone: "bg-emerald-dark text-ivory",
    lines: ["Two payouts: about S$3,560", "Covers about 89%", "One roof, one fridge, two floors"],
  },
];

const INFLATION = [
  { label: "At 65, today", value: 1780, display: "S$1,780" },
  { label: "10 years later", value: 1391, display: "buys like S$1,391" },
  { label: "20 years later", value: 1086, display: "buys like S$1,086" },
];

const DAY = [
  { time: "Morning", what: "Kopi and breakfast at the hawker centre, market after" },
  { time: "Midday", what: "Home for lunch, rest, no boss checking the clock" },
  { time: "Afternoon", what: "MRT to see family, polyclinic on the days you need it" },
  { time: "Evening", what: "Walk around the estate, dinner at home, early night" },
];

function Shell({
  eyebrow,
  title,
  footnote,
  children,
}: {
  eyebrow: string;
  title: string;
  footnote: string;
  children: React.ReactNode;
}) {
  return (
    <section className="not-prose my-10 rounded-panel border border-sage bg-white p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">{eyebrow}</p>
      <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-navy">{title}</h3>
      <div className="mt-5">{children}</div>
      <p className="mt-5 text-sm leading-relaxed text-slate">{footnote}</p>
    </section>
  );
}

function BudgetBreakdown() {
  return (
    <Shell
      eyebrow="Example basic month · home paid off"
      title="Where a S$1,500 month goes"
      footnote="An example to change, not an official budget. Your hawker, health and family costs will differ. CPF LIFE at the Full Retirement Sum pays about S$1,780 a month (CPF Board estimate, from 65, turning 55 in 2026; may adjust) — about S$280 above this month."
    >
      <ul className="space-y-3">
        {BUDGET.map((row) => (
          <li key={row.label}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-semibold text-navy">{row.label}</span>
              <span className="font-bold tabular-nums text-navy">S${row.amount}</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-sage/50" aria-hidden="true">
              <div
                className="h-full rounded-full bg-emerald-dark"
                style={{ width: `${Math.max(4, (row.amount / 600) * 100)}%` }}
              />
            </div>
            <p className="mt-0.5 text-sm text-slate">{row.note}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-sage pt-3 font-display text-lg font-extrabold text-navy">
        Total S$1,500 <span className="text-emerald-dark">· payout about S$1,780 · spare about S$280</span>
      </p>
    </Shell>
  );
}

function ScenarioCards() {
  return (
    <Shell
      eyebrow="Four lives, one payout"
      title="Survive, live, or fall short?"
      footnote="Example spending; payouts are CPF Board estimates from 65 for members turning 55 in 2026 (male Standard Plan) and may adjust. Enhanced sum estimate about S$3,440 a month."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {SCENARIOS.map((card) => (
          <article key={card.title} className="rounded-panel border border-sage bg-ivory p-4">
            <div className="flex items-start justify-between gap-3">
              <h4 className="font-display text-lg font-extrabold leading-tight text-navy">{card.title}</h4>
              <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${card.tone}`}>
                {card.verdict}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate">Spending {card.spend}</p>
            <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-slate">
              {card.lines.map((line) => (
                <li key={line} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  {line}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Shell>
  );
}

function InflationErosion() {
  return (
    <Shell
      eyebrow="Same payout, rising prices"
      title="S$1,780 slowly buys less"
      footnote="Arithmetic at an assumed 2.5% inflation a year; the Standard Plan payout is broadly flat. The Escalating Plan starts lower and rises 2% a year (CPF Board). Your savings need to cover what prices eat."
    >
      <ul className="space-y-4">
        {INFLATION.map((row) => (
          <li key={row.label}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-semibold text-navy">{row.label}</span>
              <span className="font-bold tabular-nums text-navy">{row.display}</span>
            </div>
            <div className="mt-1 h-4 overflow-hidden rounded-full bg-sage/50" aria-hidden="true">
              <div
                className="h-full rounded-full bg-navy"
                style={{ width: `${(row.value / 1780) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function DayInLife() {
  return (
    <Shell
      eyebrow="What the money feels like"
      title="A normal day on the basic month"
      footnote="Not a promise and not everyone's life — a picture of the S$1,500 example above. No car, no helper, no big trips. Simple, calm, and yours to plan."
    >
      <ol className="space-y-0">
        {DAY.map((row, index) => (
          <li key={row.time} className="relative flex gap-4 pb-5 last:pb-0">
            {index < DAY.length - 1 && (
              <span aria-hidden="true" className="absolute left-[7px] top-5 h-full w-px bg-sage" />
            )}
            <span aria-hidden="true" className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-emerald-dark bg-gold" />
            <div>
              <p className="font-display font-extrabold text-navy">{row.time}</p>
              <p className="text-sm leading-relaxed text-slate">{row.what}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 rounded-panel bg-navy p-4 text-sm leading-relaxed text-ivory">
        Each month the payout lands, the bills get paid, and there is a little left for kopi with
        friends. That is the floor doing its job.
      </p>
    </Shell>
  );
}

export default function CpfLifeVisual({ variant }: { variant?: string }) {
  if (variant === "budget") return <BudgetBreakdown />;
  if (variant === "scenarios") return <ScenarioCards />;
  if (variant === "inflation") return <InflationErosion />;
  return <DayInLife />;
}
