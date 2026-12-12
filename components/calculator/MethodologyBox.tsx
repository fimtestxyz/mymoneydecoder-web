import Link from "next/link";

/**
 * MethodologyBox — the shared methodology + assumptions/limitations
 * disclosure for calculator pages (2.0 spec §6A/§6E: transparent
 * methodology, assumptions/limitations shown).
 *
 * Every calculator shows, on the page itself, how its headline figure
 * is worked out and what it does not do — the visitor never has to
 * leave the page to find the method, and the full methodology page is
 * one link away. The defaults below are the Freedom Score wording
 * (the short form of /freedom-score-methodology; keep the two in sync).
 * Other calculators pass their own title, method and limits; pass
 * methodologyHref={null} when there is no dedicated methodology page
 * to link to. The method and limits are plain strings so the wording
 * lives in one place per calculator and cannot drift from the page.
 */

const FREEDOM_SCORE_METHOD = [
  "Five dimensions, each scored 0–100 and weighted into your total: Financial Progress 35%, Passive Income 25%, Resilience 20%, Accumulation 10%, Flexibility 10%.",
  "Your Freedom Number is your annual retirement spending divided by your withdrawal rate (for example S$60,000 a year ÷ 4% = S$1,500,000). The rate is an assumption you choose, not a guaranteed sustainable rate.",
  "Accessible investable assets — cash and listed investments, net of other liabilities (non-property debt) — are what can fund freedom, so borrowing to invest does not raise your score. CPF counts toward net worth only, never as accessible capital; your home's equity is shown separately and is not counted as accessible capital.",
  "Passive income counts only the sustainable part: return of capital is tracked separately and excluded, and every income figure is self-reported, never described as verified.",
  "A dimension that cannot be calculated from what you entered is marked provisional and contributes 0 — its weight is never redistributed. A provisional score is not final; completing the missing inputs usually raises it, but adding debts lowers it.",
];

const FREEDOM_SCORE_LIMITS = [
  "It does not model tax, market volatility, or income that changes over time (other than CPF LIFE starting and any planned property sale). The projected Freedom Age is one deterministic path at your assumed return — an illustration, not a forecast.",
  "It is general education, not financial advice, and not a recommendation to buy or sell any product. Figures are estimates based on the assumptions you enter.",
];

export default function MethodologyBox({
  title = "How your Freedom Score is worked out",
  method = FREEDOM_SCORE_METHOD,
  limits = FREEDOM_SCORE_LIMITS,
  methodologyHref = "/freedom-score-methodology",
  methodologyLabel = "Read the full methodology →",
  plain = false,
}: {
  /** Heading for the box; names the figure being explained. */
  title?: string;
  /** How the headline figure is worked out, one bullet each. */
  method?: string[];
  /** What the calculator does not do, one bullet each. */
  limits?: string[];
  /** Link to the full methodology page; null when there is none. */
  methodologyHref?: string | null;
  /** Label for the methodology link. */
  methodologyLabel?: string;
  /** Render without card/visible heading, for use inside a disclosure. */
  plain?: boolean;
}) {
  return (
    <aside
      aria-label="How this calculator works"
      className={
        plain
          ? ""
          : "mt-10 rounded-card border border-sage bg-white p-6 shadow-card sm:p-8"
      }
    >
      {!plain && (
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          Methodology
        </p>
      )}
      <h2
        className={
          plain
            ? "sr-only"
            : "mt-2 font-display text-2xl font-extrabold text-navy"
        }
      >
        {title}
      </h2>
      <ul
        className={`${plain ? "" : "mt-4"} list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate sm:text-base`}
      >
        {method.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3 className="mt-6 font-display text-lg font-bold text-navy">
        What this calculator does not do
      </h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate sm:text-base">
        {limits.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {methodologyHref !== null && (
        <p className="mt-6 text-sm leading-relaxed text-slate">
          <Link
            href={methodologyHref}
            className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            {methodologyLabel}
          </Link>
        </p>
      )}
    </aside>
  );
}
