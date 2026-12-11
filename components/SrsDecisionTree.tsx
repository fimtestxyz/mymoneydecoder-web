/**
 * Your SRS Decision — the decision tree as two checklists: when SRS
 * may make sense, and when not to automatically max it out.
 */

const MAY_MAKE_SENSE = [
  "Meaningful taxable income",
  "Sufficient emergency cash",
  "Long investment horizon",
  "Room under the personal relief cap",
] as const;

const DONT_AUTO_MAX = [
  "Need liquidity",
  "Pursuing very early retirement",
  "Limited taxable income",
  "Already reached the relief cap",
] as const;

export default function SrsDecisionTree() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-emerald/60 bg-emerald/5 px-5 py-5">
        <h3 className="font-display text-lg font-extrabold text-emerald-dark">
          SRS may make sense
        </h3>
        <p className="mt-1 text-sm text-slate">
          If you have all four of these:
        </p>
        <ul className="mt-3 space-y-2.5">
          {MAY_MAKE_SENSE.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-sm leading-relaxed text-slate"
            >
              <span aria-hidden="true" className="font-bold text-emerald-dark">
                ✔
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-gold/70 bg-gold/10 px-5 py-5">
        <h3 className="font-display text-lg font-extrabold text-navy">
          Don&rsquo;t automatically max it out
        </h3>
        <p className="mt-1 text-sm text-slate">If any of these is true:</p>
        <ul className="mt-3 space-y-2.5">
          {DONT_AUTO_MAX.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-sm leading-relaxed text-slate"
            >
              <span aria-hidden="true" className="font-bold text-gold-dark">
                ✔
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
