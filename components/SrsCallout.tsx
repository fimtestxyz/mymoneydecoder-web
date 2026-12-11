import Link from "next/link";

/**
 * Top key callout — sits immediately below the article hero. Wording
 * is the brief's, verbatim. Note the deliberate distinction the
 * article makes: S$15,300 is the tax RELIEF (the income taken off the
 * tax bill), not the tax saved — the cash saved is the relief times
 * the reader's marginal rate, at most S$3,672.
 */
export default function SrsCallout() {
  return (
    <section
      aria-labelledby="srs-callout-heading"
      className="rounded-2xl bg-navy px-6 py-7 text-ivory sm:px-8"
    >
      <p className="inline-block rounded-full border border-gold/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
        SRS Season 2026
      </p>
      <h2
        id="srs-callout-heading"
        className="mt-4 font-display text-2xl font-extrabold leading-tight text-ivory"
      >
        Before You Max Out Your SRS…
      </h2>
      <p className="mt-3 leading-relaxed text-ivory/85">
        The goal isn&rsquo;t to maximise every tax-saving opportunity.
      </p>
      <p className="mt-2 leading-relaxed text-ivory/85">
        The goal is to make the right money decisions for the life you want.
      </p>
      <p className="mt-4 font-display text-lg font-bold leading-snug text-ivory">
        S$15,300 of tax relief sounds great — but is it right for YOUR
        freedom plan?
      </p>
      <Link
        href="/tools/freedom-calculator"
        className="mt-6 inline-block rounded-full bg-gold px-6 py-3 font-display text-base font-bold text-navy transition-colors hover:bg-gold/85"
      >
        Take the Full Freedom Score →
      </Link>
    </section>
  );
}
