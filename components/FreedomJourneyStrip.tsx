import Link from "next/link";
import TrackedLink from "@/components/TrackedLink";
import { buttonClasses } from "@/lib/button-classes";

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

  // Homepage Plan stage (2026-12-12): the page arc is Discover →
  // Understand → Plan → Improve, one action per stage. Step 1 is
  // the Basic check above, so Plan shows only Steps 2–3, one
  // primary CTA, and the two non-journey tools demoted to text
  // links (their wealth_tool_click events are preserved).
  if (currentStep === 1) {
    const planSteps = STEPS.slice(1);
    return (
      <section
        id="freedom-journey"
        aria-labelledby="freedom-journey-heading"
        className="scroll-mt-24 bg-white"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6 sm:py-16">
          <p className="text-center text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            03 · Plan
          </p>
          <h2
            id="freedom-journey-heading"
            className="mt-3 text-center font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl"
          >
            Turn your number into a plan
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-lg leading-relaxed text-slate">
            You have a number. Now score it, put a date on it, and
            see what to do first. Your figures carry over — no typing
            twice.
          </p>
          <ol className="mx-auto mt-10 grid max-w-2xl gap-8 sm:grid-cols-2 sm:gap-6">
            {planSteps.map((step) => (
              <li
                key={step.title}
                className="rounded-card border border-sage bg-ivory p-5 shadow-card"
              >
                <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                  {step.step} · {step.time}
                </p>
                <h3 className="mt-2 font-display text-xl font-extrabold leading-tight text-navy">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-8 text-center">
            <TrackedLink
              href="/tools/freedom-calculator"
              events={[
                {
                  event: "wealth_tool_click",
                  tool: "freedom-calculator",
                  location: "homepage-plan",
                },
                {
                  event: "full_freedom_score_click",
                  location: "homepage-plan",
                },
              ]}
              className={buttonClasses({
                variant: "navy",
                size: "lg",
                className: "min-h-[52px]",
              })}
            >
              Take the Full Freedom Score
            </TrackedLink>
            <p className="mt-3 text-sm text-slate">
              Then{" "}
              <TrackedLink
                href="/tools/freedom-blueprint"
                events={[
                  {
                    event: "wealth_tool_click",
                    tool: "freedom-blueprint",
                    location: "homepage-plan",
                  },
                ]}
                className="inline-flex min-h-[44px] items-center font-semibold text-emerald-dark hover:text-navy"
              >
                build your Freedom Footprint →
              </TrackedLink>
            </p>
          </div>
          <p className="mt-6 text-center text-sm text-slate">
            Prefer to explore?{" "}
            <TrackedLink
              href="/tools/fire"
              events={[
                {
                  event: "wealth_tool_click",
                  tool: "fire",
                  location: "homepage-plan",
                },
              ]}
              className="inline-flex min-h-[44px] items-center font-medium text-emerald-dark hover:text-navy"
            >
              FIRE &amp; Freedom Planner
            </TrackedLink>
            {" · "}
            <TrackedLink
              href="/tools/passive-income"
              events={[
                {
                  event: "wealth_tool_click",
                  tool: "passive-income",
                  location: "homepage-plan",
                },
              ]}
              className="inline-flex min-h-[44px] items-center font-medium text-emerald-dark hover:text-navy"
            >
              Passive Income Calculator
            </TrackedLink>
          </p>
          <p className="mx-auto mt-4 max-w-xl text-center text-xs leading-relaxed text-slate/80">
            Your inputs stay on your device; results are measured in
            bands, never exact figures. Estimates for learning, not
            advice.
          </p>
        </div>
      </section>
    );
  }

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
