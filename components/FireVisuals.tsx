import Link from "next/link";
import Reveal from "@/components/Reveal";

/**
 * FireVisuals — the "See the maths" section on /fire-and-freedom.
 *
 * Two code-built visuals (CSS bars and boxes, brand tokens only —
 * navy, gold, emerald, sage, ivory; no images, no new dependencies,
 * responsive down to 390px). Every figure is either arithmetic
 * verified here or re-verified in the linked article:
 *
 * - Worked example: S$5,000/mo → S$60,000/yr → ×25 → S$1,500,000
 *   → 4% pays S$60,000/yr (S$5,000/mo). The featured article states
 *   the same: "S$60,000 a year needs about S$1.50 million at 4%".
 * - Horizon bars: the same S$60,000/yr needs about S$2.07m at 2.9%
 *   (60,000 / 0.029 = 2,068,966); Morningstar's 2025 base case falls
 *   from 3.9% over 30 years to 2.9% over 50 — both from the featured
 *   article "Your FIRE number hides three things".
 * - Lean vs Fat: Lean S$30–45k/yr → roughly S$750k–S$1.1m at 25×
 *   (45,000 × 25 = 1,125,000, rounded as the article rounds it);
 *   Fat S$120k+/yr → roughly S$3m or more (120,000 × 25 =
 *   3,000,000). The ranges are the article's own illustrative
 *   ranges ("Fat FIRE vs Lean FIRE"), not Singapore targets.
 */

/** Steps of the 25× worked example, with the operator between each pair. */
const FLOW_STEPS = [
  {
    value: "S$5,000",
    unit: "a month",
    note: "Your spending — the only input that matters.",
    highlight: false,
    dark: false,
  },
  {
    value: "S$60,000",
    unit: "a year",
    note: "Twelve months of it.",
    highlight: false,
    dark: false,
  },
  {
    value: "S$1,500,000",
    unit: "your Freedom Number",
    note: "Twenty-five times a year of spending.",
    highlight: true,
    dark: false,
  },
  {
    value: "S$5,000",
    unit: "a month, back again",
    note: "4% of the number pays S$60,000 a year.",
    highlight: false,
    dark: true,
  },
] as const;

const FLOW_OPERATORS = ["× 12", "× 25", "at 4%"] as const;

export default function SeeTheMaths() {
  return (
    <section aria-labelledby="see-the-maths-heading" className="mt-16">
      <Reveal variant="wipe">
        <h2
          id="see-the-maths-heading"
          className="font-display text-2xl font-extrabold text-navy"
        >
          See the maths
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-slate">
          No spreadsheets, no jargon. Two pictures of how a Freedom
          Number is actually built — and why it moves.
        </p>
      </Reveal>

      {/* Visual A — the 25× rule as a worked example, then the
          honest caveat: the horizon moves the number. */}
      <Reveal delay={80}>
        <div className="mt-6 rounded-card border border-sage bg-white p-6 shadow-card sm:p-8">
          <h3 className="font-display text-xl font-extrabold text-navy">
            The number, drawn out
          </h3>
          <p className="mt-2 leading-relaxed text-slate">
            Say you spend S$5,000 a month. Watch what the famous 25×
            rule does with it.
          </p>

          <ol className="mt-6 flex flex-col gap-2 lg:flex-row lg:items-stretch lg:gap-0">
            {FLOW_STEPS.map((step, i) => (
              <li key={step.value + step.unit} className="contents">
                <div
                  className={
                    step.dark
                      ? "flex-1 rounded-card bg-navy p-5 text-center"
                      : step.highlight
                        ? "flex-1 rounded-card border-2 border-gold bg-ivory p-5 text-center"
                        : "flex-1 rounded-card border border-sage bg-ivory/60 p-5 text-center"
                  }
                >
                  <p
                    className={
                      step.dark
                        ? "font-display text-3xl font-extrabold tracking-tight text-gold"
                        : "font-display text-3xl font-extrabold tracking-tight text-navy"
                    }
                  >
                    {step.value}
                  </p>
                  <p
                    className={
                      step.dark
                        ? "mt-1 text-sm font-semibold text-ivory"
                        : "mt-1 text-sm font-semibold text-navy"
                    }
                  >
                    {step.unit}
                  </p>
                  <p
                    className={
                      step.dark
                        ? "mt-2 text-sm leading-relaxed text-ivory/80"
                        : "mt-2 text-sm leading-relaxed text-slate"
                    }
                  >
                    {step.note}
                  </p>
                </div>
                {i < FLOW_OPERATORS.length && (
                  <div
                    aria-hidden="true"
                    className="flex flex-col items-center justify-center gap-1 py-1 lg:px-3 lg:py-0"
                  >
                    <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-navy">
                      {FLOW_OPERATORS[i]}
                    </span>
                    <span className="text-lg leading-none text-gold-dark">
                      <span className="lg:hidden">↓</span>
                      <span className="hidden lg:inline">→</span>
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-slate">
            Illustrative — your spending is the only input that matters.
            Change it, and every number after it changes too.
          </p>

          <h4 className="mt-8 font-display text-lg font-bold text-navy">
            But the horizon moves the number
          </h4>
          <p className="mt-1 leading-relaxed text-slate">
            The same S$60,000 a year costs more when the money has to
            last longer:
          </p>
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold text-navy">
                  4% · about 30 years
                </span>
                <span className="font-display text-lg font-extrabold text-navy">
                  S$1.50m
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-sage/70">
                <div
                  className="h-full rounded-full bg-emerald"
                  style={{ width: "72.5%" }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold text-navy">
                  2.9% · about 50 years
                </span>
                <span className="font-display text-lg font-extrabold text-navy">
                  about S$2.07m
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-sage/70">
                <div
                  className="h-full rounded-full bg-gold"
                  style={{ width: "100%" }}
                />
              </div>
            </div>
          </div>
          <p className="mt-4 leading-relaxed text-slate">
            25× and 4% feel certain, but Morningstar&apos;s base case
            falls from 3.9% over 30 years to 2.9% over 50. So treat the
            number as a starting point, not a promise.{" "}
            <Link
              href="/articles/problem-with-chasing-a-number-financial-freedom"
              className="font-semibold text-emerald-dark hover:text-navy"
            >
              Read why your FIRE number hides three things →
            </Link>
          </p>
        </div>
      </Reveal>

      {/* Visual B — Lean vs Fat as two weeks, priced. The morning
          vignettes and the ranges are the Lean vs Fat article's own
          words and figures. */}
      <Reveal delay={80}>
        <div className="mt-6 rounded-card border border-sage bg-white p-6 shadow-card sm:p-8">
          <h3 className="font-display text-xl font-extrabold text-navy">
            Lean or Fat? Design the week, then price it
          </h3>
          <p className="mt-2 leading-relaxed text-slate">
            Which week are you actually building towards? Two good
            mornings. Neither is better — they simply cost different
            amounts to keep.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-card border border-sage bg-ivory/60 p-5">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                Lean FIRE
              </p>
              <p className="mt-3 leading-relaxed text-slate">
                <em>
                  Kopi near a paid-up HDB, a walk to the market, the
                  MRT only if you feel like it.
                </em>
              </p>
              <p className="mt-4 flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold text-navy">
                  S$30–45k a year
                </span>
                <span className="text-slate">spending</span>
              </p>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-sage/70">
                <div
                  className="h-full rounded-full bg-emerald"
                  style={{ width: "37.5%" }}
                />
              </div>
              <p className="mt-4 font-display text-2xl font-extrabold tracking-tight text-navy">
                ×25 → roughly S$750k–S$1.1m
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                Sooner, with less slack.
              </p>
            </div>

            <div className="rounded-card border border-sage bg-ivory/60 p-5">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                Fat FIRE
              </p>
              <p className="mt-3 leading-relaxed text-slate">
                <em>
                  A condo breakfast, a helper helping with the home,
                  parents supported, travel booked without checking the
                  calendar twice.
                </em>
              </p>
              <p className="mt-4 flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold text-navy">
                  S$120k+ a year
                </span>
                <span className="text-slate">spending</span>
              </p>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-sage/70">
                <div
                  className="h-full rounded-full bg-gold"
                  style={{ width: "100%" }}
                />
              </div>
              <p className="mt-4 font-display text-2xl font-extrabold tracking-tight text-navy">
                ×25 → roughly S$3m or more
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                Later, with more room.
              </p>
            </div>
          </div>

          <p className="mt-6 text-center font-display text-lg font-bold text-navy">
            Same freedom, different month.
          </p>
          <p className="mt-2 text-center text-sm leading-relaxed text-slate">
            Illustrative ranges, not Singapore targets.{" "}
            <Link
              href="/articles/fat-fire-vs-lean-fire"
              className="font-semibold text-emerald-dark hover:text-navy"
            >
              Read Lean vs Fat FIRE →
            </Link>{" "}
            ·{" "}
            <Link
              href="/articles/why-fat-fire-is-about-lifestyle-design"
              className="font-semibold text-emerald-dark hover:text-navy"
            >
              Read why Fat FIRE is about lifestyle design →
            </Link>
          </p>
        </div>
      </Reveal>
    </section>
  );
}
