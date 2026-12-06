import Reveal from "@/components/Reveal";
import FreedomNumberExplorer from "@/components/FreedomNumberExplorer";
import TrackedCtaLink from "@/components/TrackedCtaLink";

const CALCULATOR_HREF = "/tools/freedom-calculator";

/**
 * Homepage Freedom Number Explorer section (brief v1.0 §4, section 3).
 *
 * A scenario explorer, clearly distinct from the full Freedom Score
 * calculator: it explores one number — the wealth needed for a given
 * monthly retirement spending level — using monthly expenses × 12 ÷
 * withdrawal rate. It computes no Freedom Score. The full calculator
 * remains the sole source of a personalised score.
 */
export default function FreedomNumberSection() {
  return (
    <section
      aria-labelledby="freedom-number-heading"
      className="bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
            Freedom Number Explorer
          </p>
          <h2
            id="freedom-number-heading"
            className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Know Your Freedom Number.
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
            Explore how your desired lifestyle, retirement spending and
            assumptions influence the wealth you may need to achieve
            financial independence.
          </p>
        </Reveal>

        <Reveal className="mt-12">
          <FreedomNumberExplorer />
        </Reveal>

        <Reveal className="mt-8">
          <p className="max-w-3xl text-sm leading-relaxed text-slate">
            How it works: your Freedom Number is your monthly retirement
            expenses × 12 ÷ your withdrawal rate. Change either input and
            the required capital changes with it — a higher spending level
            or a lower withdrawal rate both need more wealth. The
            withdrawal rate is an illustrative assumption, not a guaranteed
            sustainable rate, and this explorer is a scenario tool: it does
            not assess your assets, income or Freedom Score.
          </p>
          <div className="mt-6">
            <TrackedCtaLink
              href={CALCULATOR_HREF}
              ctaId="freedom_number_explorer_full_calculator"
              ctaLabel="Explore My Financial Freedom"
              location="freedom_number_explorer"
              className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
            >
              Explore My Financial Freedom
            </TrackedCtaLink>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              Ready for the full picture? Calculate your Freedom Score from
              your own numbers.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
