import Link from "next/link";
import Disclosure from "@/components/calculator/Disclosure";

/**
 * Freedom Score disclaimer — shown on the calculator input page and
 * on the result page.
 *
 * Verbatim text of spec §16 ("Important Disclaimer"), supplied in the
 * user specification. Do not paraphrase or edit without the user's
 * word. The "Important Disclaimer:" heading is rendered by the
 * component below; the four paragraphs here are the §16 body, verbatim,
 * joined with blank lines.
 */
export const FREEDOM_SCORE_DISCLAIMER_TEXT =
  "The MyMoneyDecoder Freedom Score is an educational assessment designed to help users understand their financial independence progress based on the information and assumptions they provide.\n\n" +
  "It is not financial advice, investment advice, a recommendation to buy or sell financial products, or a guarantee of future financial outcomes.\n\n" +
  "Calculations and projections are illustrative and depend on assumptions including investment returns, inflation, expenses, income sustainability and withdrawal rates. Actual outcomes may differ materially.\n\n" +
  "Users should independently assess their financial circumstances and seek appropriately qualified professional advice where necessary before making significant financial decisions.";

/**
 * Supplementary educational-indicator line. This is NOT part of the
 * verbatim §16 text above and must never be merged into it: the §16
 * box stays word-for-word. It states what §16 does not — that the
 * score is not a probability of success or a guarantee of retirement
 * readiness, and that outcomes depend on the user's circumstances.
 */
export const FREEDOM_SCORE_EDUCATIONAL_NOTE =
  "The Freedom Score is an educational indicator — not a probability of success, not a guarantee of retirement readiness, and not a recommendation. Outcomes depend on your circumstances, returns, inflation, spending and assumptions.";

export function FreedomScoreEducationalNote() {
  return (
    <p className="mt-3 text-sm leading-relaxed text-slate">
      {FREEDOM_SCORE_EDUCATIONAL_NOTE}
    </p>
  );
}

export default function FreedomScoreDisclaimer({
  collapsible = false,
  includeEducationalNote = false,
}: {
  /** Collapse the full verbatim disclaimer behind a clear summary. */
  collapsible?: boolean;
  /** Include the separate educational-indicator note after the verbatim text. */
  includeEducationalNote?: boolean;
} = {}) {
  const body = (
    <>
      <div className="text-sm leading-relaxed text-slate">
        {FREEDOM_SCORE_DISCLAIMER_TEXT.split("\n\n").map(
          (paragraph, index) => (
            <p
              key={paragraph.slice(0, 24)}
              className={index === 0 ? "" : "mt-2"}
            >
              {index === 0 && (
                <>
                  <strong className="text-navy">Important Disclaimer:</strong>{" "}
                </>
              )}
              {paragraph}
            </p>
          ),
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        <Link
          href="/freedom-score-methodology"
          className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
        >
          How we calculate your Freedom Score
        </Link>{" "}
        ·{" "}
        <Link
          href="/legal/disclaimer"
          className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
        >
          Financial Disclaimer
        </Link>
      </p>
      {includeEducationalNote && <FreedomScoreEducationalNote />}
    </>
  );

  if (collapsible) {
    return (
      <Disclosure
        title="Important disclaimer"
        detail="Educational only — not financial advice"
        className="mt-4"
      >
        <div aria-label="Important disclaimer">{body}</div>
      </Disclosure>
    );
  }

  return (
    <aside
      aria-label="Important disclaimer"
      className="mt-4 rounded-lg border border-sage border-l-4 border-l-gold bg-sage/50 px-5 py-4"
    >
      {body}
    </aside>
  );
}
