import TrackedCtaLink from "@/components/TrackedCtaLink";

const CALCULATOR_HREF = "/tools/freedom-calculator";

/**
 * Final conversion section (brief v1.0 §8) — the homepage's closing
 * call to action. The primary CTA is the Freedom Score calculator.
 * The newsletter follows as a separate, secondary section
 * (components/Newsletter), so it never competes with this CTA.
 */
export default function FinalConversion() {
  return (
    <section
      aria-labelledby="final-conversion-heading"
      className="bg-white"
    >
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <h2
          id="final-conversion-heading"
          className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          Your Financial Freedom Journey Starts with Understanding.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate">
          Explore practical wealth insights, interactive tools and financial
          intelligence designed to help you make more informed decisions.
        </p>
        <div className="mt-8">
          <TrackedCtaLink
            href={CALCULATOR_HREF}
            ctaId="final_conversion_freedom_score"
            ctaLabel="Calculate My Freedom Score"
            location="final_conversion"
            className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Calculate My Freedom Score
          </TrackedCtaLink>
        </div>
      </div>
    </section>
  );
}
