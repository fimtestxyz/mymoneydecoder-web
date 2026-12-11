/**
 * Visual — "Four ways our own minds spend the money first".
 * A 2×2 card grid for the four biases in the banking article: each
 * card names the bias in plain words, shows what it looks like in a
 * Singapore day, what it costs, and the one counter-move. The scenes
 * are illustrative composites of patterns the author saw in twenty
 * years in banking, not real clients — the footnote says so.
 *
 * No props (next-mdx-remote v6 drops non-string props, and this
 * visual needs none). Colours come from the site's Tailwind tokens
 * only; the four card accents are the site's chart palette
 * (emerald / gold / navy / slate), one per bias.
 */
const BIASES = [
  {
    number: "1",
    name: "Present bias",
    plain: "Today feels bigger than ten years from now.",
    looksLike:
      "The S$8 bubble tea today beats S$8 a day that could grow for decades.",
    costs: "The future always loses to right now.",
    fix: "Decide once, on payday — the money leaves before you see it.",
    accent: "border-emerald",
    motif: "present",
  },
  {
    number: "2",
    name: "Loss aversion",
    plain: "A fall hurts more than an equal gain feels good.",
    looksLike: "Your portfolio dips and your finger hovers over Sell.",
    costs: "You sell at the bottom and lock the loss in.",
    fix: "Judge the plan, not the price on the screen.",
    accent: "border-gold",
    motif: "loss",
  },
  {
    number: "3",
    name: "Status quo bias",
    plain: "Whatever is set up stays set up — including nothing.",
    looksLike:
      "The transfer you meant to set up in January is still not set up in December.",
    costs: "A year of “next month” is a year of nothing saved.",
    fix: "One transfer, set up today, beats a perfect plan next year.",
    accent: "border-navy",
    motif: "status",
  },
  {
    number: "4",
    name: "Anchoring",
    plain: "The first number you see becomes the yardstick.",
    looksLike:
      "Once you have seen S$1,780 a month, every other number gets measured against it.",
    costs: "You judge a plan by a number that was never a target.",
    fix: "Ask what the number must cover — rent, food, MRT — not how it compares.",
    accent: "border-slate",
    motif: "anchor",
  },
] as const;

/**
 * Small motif per bias, drawn with plain divs and SVG (aria-hidden —
 * the card text carries the meaning). Present bias: today looms
 * large, the future shrinks. Loss aversion: the down arrow is
 * longer than the up arrow. Status quo: a flat line. Anchoring: a
 * pin stuck on a number line.
 */
function Motif({ kind }: { kind: (typeof BIASES)[number]["motif"] }) {
  if (kind === "present") {
    return (
      <div className="flex h-10 items-end gap-1.5" aria-hidden="true">
        <div className="w-6 rounded-t bg-emerald" style={{ height: "100%" }} />
        <div className="w-6 rounded-t bg-sage" style={{ height: "30%" }} />
      </div>
    );
  }
  if (kind === "loss") {
    return (
      <svg
        viewBox="0 0 48 40"
        className="h-10 w-12"
        aria-hidden="true"
      >
        <path
          d="M14 24 L14 12 M10 16 L14 12 L18 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-emerald-dark"
        />
        <path
          d="M34 8 L34 30 M30 26 L34 30 L38 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-gold-dark"
        />
      </svg>
    );
  }
  if (kind === "status") {
    return (
      <svg
        viewBox="0 0 48 40"
        className="h-10 w-12"
        aria-hidden="true"
      >
        <line
          x1="4"
          y1="20"
          x2="44"
          y2="20"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="5 4"
          className="text-navy"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 40" className="h-10 w-12" aria-hidden="true">
      <line
        x1="4"
        y1="30"
        x2="44"
        y2="30"
        stroke="currentColor"
        strokeWidth="2"
        className="text-slate"
      />
      <circle cx="14" cy="30" r="4" className="fill-slate" />
      <path
        d="M14 26 L14 12 M10 16 L14 12 L18 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-slate"
      />
    </svg>
  );
}

export default function BiasesVisual() {
  return (
    <figure
      aria-label="Four biases that spend your money first: present bias, loss aversion, status quo bias and anchoring — what each looks like, what it costs, and the fix"
      className="my-8 overflow-hidden rounded-card border border-sage bg-white"
    >
      <figcaption className="border-b border-sage bg-ivory px-6 py-4 font-display text-lg font-extrabold text-navy">
        Four ways our own minds spend the money first
      </figcaption>
      <div className="grid gap-4 px-6 py-6 sm:grid-cols-2">
        {BIASES.map((bias) => (
          <article
            key={bias.name}
            className={`rounded-xl border border-sage border-t-4 ${bias.accent} bg-ivory/60 p-4`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-slate">
                  {bias.number} · {bias.name}
                </p>
                <p className="mt-1 font-display text-base font-bold leading-snug text-navy">
                  {bias.plain}
                </p>
              </div>
              <Motif kind={bias.motif} />
            </div>
            <dl className="mt-3 space-y-2 text-sm leading-relaxed">
              <div>
                <dt className="font-bold text-navy">Looks like</dt>
                <dd className="text-slate">{bias.looksLike}</dd>
              </div>
              <div>
                <dt className="font-bold text-navy">Costs you</dt>
                <dd className="text-slate">{bias.costs}</dd>
              </div>
              <div>
                <dt className="font-bold text-navy">The fix</dt>
                <dd className="text-slate">{bias.fix}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <p className="border-t border-sage bg-ivory px-6 py-3 text-xs leading-relaxed text-slate/80">
        Illustrative scenes, not real clients — composites of patterns
        seen over twenty years in banking. The biases themselves are
        well established in behavioural economics.
      </p>
    </figure>
  );
}
