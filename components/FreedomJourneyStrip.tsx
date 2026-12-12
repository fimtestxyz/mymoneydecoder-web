import Link from "next/link";

const STEPS = [
  {
    step: "Step 1",
    time: "2 minutes · 4 figures",
    title: "Basic Freedom Score",
    description:
      "Your Freedom Number: the lump sum that could cover your spending, and how much of it you already have.",
    cta: "Start with the quick check →",
    href: "/#basic-freedom-check",
  },
  {
    step: "Step 2",
    time: "About 2 minutes · 4 screens",
    title: "Full Freedom Score",
    description:
      "One score from 0 to 100, your Freedom Number, and the age you could get there — plus what's still missing.",
    cta: "Take the Full Freedom Score →",
    href: "/tools/freedom-calculator",
  },
  {
    step: "Step 3",
    time: "8 short steps",
    title: "Freedom Footprint",
    description:
      "Your score becomes a plan with a date on it: what to do first, and what changes if life does.",
    cta: "Build your footprint →",
    href: "/tools/freedom-blueprint",
  },
] as const;

/**
 * FreedomJourneyStrip — "Your freedom, in three steps".
 *
 * The guide to the three freedom tiers: Basic Freedom Score (homepage
 * check) → Full Freedom Score (five-dimension assessment) → Freedom
 * Footprint (dated plan). Each step carries the user's figures forward,
 * so nothing is typed twice. Rendered on the homepage directly under
 * the Basic Freedom Check and at the top of the /tools index; the
 * tool pages link back here with a "Step N of 3" marker.
 *
 * `currentStep` (homepage redesign, 2026-12-11): the step the
 * visitor is already on renders as a "You are here" marker instead
 * of a link. The homepage passes 1 — the strip sits directly below
 * the check, so linking back up would be a loop. The /tools index
 * passes nothing, so all three steps keep their links there.
 */
export default function FreedomJourneyStrip({
  currentStep,
  embedded = false,
}: {
  currentStep?: 1 | 2 | 3;
  /** Render without the outer page container, for pages that already
   * provide one (tools index, pillar hubs, Step 2/3 tool pages) —
   * avoids double-nested containers narrowing the card. */
  embedded?: boolean;
}) {
  return (
    <section
      id="freedom-journey"
      aria-labelledby="freedom-journey-heading"
      className="scroll-mt-24"
    >
      <div className={embedded ? "" : "mx-auto max-w-container-reading px-4 py-12 sm:px-6"}>
        <div className="rounded-[28px] border border-sage/80 bg-white px-5 py-10 shadow-card sm:px-10">
          <h2
            id="freedom-journey-heading"
            className="text-center font-display text-3xl font-extrabold tracking-tight text-navy"
          >
            Your freedom, in three steps
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-lg leading-relaxed text-slate">
            Start with a number. Then a score. Then a plan. Each step
            carries your figures forward — you never type the same
            numbers twice.
          </p>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {STEPS.map((step, index) => {
              const isCurrent =
                currentStep !== undefined && index + 1 === currentStep;
              return (
                <li key={step.title}>
                  <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                    {step.step} · {step.time}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-extrabold leading-tight text-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">
                    {step.description}
                  </p>
                  {isCurrent ? (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark">
                      <span aria-hidden="true">●</span> You are here
                    </p>
                  ) : (
                    <Link
                      href={step.href}
                      className="mt-3 inline-block text-sm font-semibold text-emerald-dark hover:text-navy"
                    >
                      {step.cta}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="mx-auto mt-10 max-w-xl text-center text-sm leading-relaxed text-slate">
            <em>
              FIRE just means work becomes a choice, not a must. You
              don&apos;t need to know the jargon to use any of this.
            </em>
          </p>
          <p className="mx-auto mt-2 max-w-xl text-center text-xs leading-relaxed text-slate/80">
            Your inputs stay on your device; results are measured in
            bands, never exact figures. These are
            estimates for learning, not advice — change any figure and the
            answers change with it.
          </p>
        </div>
      </div>
    </section>
  );
}
