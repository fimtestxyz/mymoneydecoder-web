/**
 * Decision-flow infographic — "Should You Max Out SRS?" Five
 * questions, then the conclusion. Pure markup so the text stays exact;
 * the Instagram PNG twin lives in ~/workspace/mmd-srs-infographics/.
 */

const QUESTIONS = [
  "Do you pay meaningful income tax?",
  "Do you have sufficient liquid cash?",
  "Do you have room under the tax-relief cap?",
  "Can you leave the money invested for the long term?",
  "Does SRS fit your FIRE timeline?",
] as const;

export default function SrsDecisionFlow() {
  return (
    <section
      aria-labelledby="srs-flow-heading"
      className="rounded-card border border-sage bg-ivory px-6 py-8 text-center sm:px-10"
    >
      <h2
        id="srs-flow-heading"
        className="font-display text-2xl font-extrabold leading-tight text-navy sm:text-3xl"
      >
        Should You Max Out SRS?
      </h2>
      <div className="mx-auto mt-8 flex max-w-xl flex-col items-center">
        {QUESTIONS.map((question) => (
          <div key={question} className="flex w-full flex-col items-center">
            <div className="w-full rounded-xl border border-sage bg-white px-5 py-4">
              <p className="font-display text-base font-bold leading-snug text-navy sm:text-lg">
                {question}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="py-1 font-display text-xl font-extrabold leading-none text-emerald-dark"
            >
              ↓
            </span>
          </div>
        ))}
        <div className="w-full rounded-xl bg-emerald px-5 py-4">
          <p className="font-display text-base font-extrabold leading-snug text-ivory sm:text-lg">
            Then SRS may be worth considering.
          </p>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-xl border-t border-sage pt-5 font-display text-lg font-extrabold text-navy">
        Don&rsquo;t maximise SRS. Optimise your freedom.
      </p>
    </section>
  );
}
