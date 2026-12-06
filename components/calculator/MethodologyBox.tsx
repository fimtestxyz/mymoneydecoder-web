import Link from "next/link";

/**
 * MethodologyBox — the shared methodology + assumptions/limitations
 * disclosure for calculator pages (2.0 spec §6A/§6E: transparent
 * methodology, assumptions/limitations shown).
 *
 * Every calculator shows, on the page itself, how its headline figure
 * is worked out and what it does not do — the visitor never has to
 * leave the page to find the method, and the full methodology page is
 * one link away. The Freedom Score wording here is the short form of
 * /freedom-score-methodology; keep the two in sync.
 */

export default function MethodologyBox() {
  return (
    <aside
      aria-label="How this calculator works"
      className="mt-10 rounded-2xl border border-sage bg-white p-6 shadow-sm sm:p-8"
    >
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
        Methodology
      </p>
      <h2 className="mt-2 font-display text-2xl font-extrabold text-navy">
        How your Freedom Score is worked out
      </h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate sm:text-base">
        <li>
          Five dimensions, each scored 0–100 and weighted into your total:
          Financial Progress 35%, Passive Income 25%, Financial Resilience
          20%, Wealth Accumulation 10%, Lifestyle Flexibility 10%.
        </li>
        <li>
          Your Freedom Number is your annual retirement spending divided by
          your withdrawal rate (for example S$60,000 a year ÷ 4% =
          S$1,500,000). The rate is an assumption you choose, not a
          guaranteed sustainable rate.
        </li>
        <li>
          Accessible investable assets — cash and listed investments — are
          what can fund freedom. CPF counts toward net worth only, never as
          accessible capital; your home&apos;s equity is shown separately
          and is not counted as accessible capital.
        </li>
        <li>
          Passive income counts only the sustainable part: return of
          capital is tracked separately and excluded, and every income
          figure is self-reported, never described as verified.
        </li>
        <li>
          A dimension that cannot be calculated from what you entered is
          marked provisional and contributes 0 — its weight is never
          redistributed, so a partial score is a floor that can only rise
          as you complete your inputs.
        </li>
      </ul>
      <h3 className="mt-6 font-display text-lg font-bold text-navy">
        What this calculator does not do
      </h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate sm:text-base">
        <li>
          It does not model tax, market volatility, or income that changes
          over time (other than CPF LIFE starting and any planned property
          sale). The projected Freedom Age is one deterministic path at
          your assumed return — an illustration, not a forecast.
        </li>
        <li>
          It is general education, not financial advice, and not a
          recommendation to buy or sell any product. Figures are estimates
          based on the assumptions you enter.
        </li>
      </ul>
      <p className="mt-6 text-sm leading-relaxed text-slate">
        <Link
          href="/freedom-score-methodology"
          className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
        >
          Read the full methodology →
        </Link>
      </p>
    </aside>
  );
}
