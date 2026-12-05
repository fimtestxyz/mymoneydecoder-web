import Link from "next/link";

/**
 * Freedom Score disclaimer — shown on the calculator input page and
 * on the result page.
 *
 * PLACEHOLDER — NOT the spec §16 verbatim text. The §16 "Important
 * Disclaimer" wording was not available to the Phase 3–5 implementer
 * (it is not in this repo and was not included in the handoff), so
 * this box assembles the site's existing disclaimer language
 * (components/Disclaimer.tsx + the calculator's own disclaimer line)
 * as a stand-in. Replace FREEDOM_SCORE_DISCLAIMER_TEXT verbatim with
 * the §16 text as soon as it is supplied, and remove this comment.
 * Do not ship the placeholder as if it were the approved §16 text.
 */
export const FREEDOM_SCORE_DISCLAIMER_TEXT =
  "This calculator provides illustrative estimates for educational purposes only. " +
  "It does not constitute financial, investment, tax or legal advice, and it is not " +
  "a recommendation to buy or sell any product. Your Freedom Score describes your " +
  "position today under the assumptions you entered — it does not guarantee retirement " +
  "readiness, and different assumptions produce different results. Figures and rules " +
  "change over time; verify details with the original source before acting on them. " +
  "Consider speaking to a licensed adviser before making financial decisions.";

export default function FreedomScoreDisclaimer() {
  return (
    <aside
      aria-label="Important disclaimer"
      className="mt-4 rounded-lg border border-sage border-l-4 border-l-gold bg-sage/50 px-5 py-4"
    >
      <p className="text-sm leading-relaxed text-slate">
        <strong className="text-navy">Important Disclaimer:</strong>{" "}
        {FREEDOM_SCORE_DISCLAIMER_TEXT}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        <Link
          href="/freedom-score-methodology"
          className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
        >
          How we calculate your Freedom Score
        </Link>{" "}
        ·{" "}
        <Link
          href="/legal/disclaimer"
          className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
        >
          Financial Disclaimer
        </Link>
      </p>
    </aside>
  );
}
