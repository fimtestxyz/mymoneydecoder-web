/**
 * BlueprintReportOutline — "Inside the future Blueprint Report".
 *
 * A static outline of what the paid Blueprint Report PDF will contain
 * when it launches. It is deliberately NOT a product page: the report
 * does not exist yet, there is no price, no checkout and no payment.
 * Shared by the Blueprint page tier panel and the end of the
 * questionnaire review screen, so the two never drift apart.
 *
 * Copy rules: educational only, no personalised advice, no specific
 * product recommendations, no target returns. The report launches for
 * individual plans first; household reports follow later (household
 * PDF is Phase 6 in the questionnaire's own header comment).
 */
const REPORT_CONTENTS = [
  {
    title: "Scenarios",
    description:
      "Five what-if levers — save more, spend less, retire later or earlier, a different return, extra income — each re-run through the same calculation.",
  },
  {
    title: "Projections",
    description:
      "Your wealth year by year to the plan-until age, in nominal terms, with today's-dollars alongside — never mixed.",
  },
  {
    title: "Sensitivity analysis",
    description:
      "How your Freedom Date moves when returns, inflation or spending change.",
  },
  {
    title: "Checklist",
    description:
      "The actions that move your Freedom Date earliest, in order, so you know what to do first.",
  },
  {
    title: "Methodology",
    description:
      "Every assumption, formula and version, stated in full — the same methodology this questionnaire already uses.",
  },
] as const;

export default function BlueprintReportOutline() {
  return (
    <div className="rounded-2xl border border-gold/60 bg-gold/10 px-6 py-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Coming later
      </p>
      <h3 className="mt-2 font-display text-xl font-extrabold text-navy">
        Inside the future Blueprint Report
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        The downloadable Blueprint Report is not available yet. When it
        launches, it will contain:
      </p>
      <ul className="mt-4 space-y-3">
        {REPORT_CONTENTS.map((item) => (
          <li key={item.title} className="text-sm leading-relaxed">
            <strong className="text-navy">{item.title} — </strong>
            <span className="text-slate">{item.description}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-relaxed text-slate">
        The report launches for individual plans first; household reports
        follow later. There is no price yet and no payment — nothing here
        is for sale.
      </p>
      <p className="mt-4 text-sm leading-relaxed">
        <a
          href="#blueprint-report-notify"
          className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
        >
          Notify me when the Blueprint Report launches →
        </a>
      </p>
    </div>
  );
}
