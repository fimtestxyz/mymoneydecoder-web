import Link from "next/link";
import TrackedLink from "@/components/TrackedLink";
import JourneyCarryLink from "@/components/JourneyCarryLink";
import { buttonClasses } from "@/lib/button-classes";

/**
 * Job-first labels (2026-12-13): the three proper names all read
 * "Freedom + noun", and Step 2 already promises a number and an
 * age, so "Full Freedom Score" vs "Freedom Footprint" did not say
 * which does what. The card title now states the job in plain
 * words — See your number → Score yourself → See your action plan —
 * with the proper name kept underneath for recognition, search
 * and the canonical CTA. URLs, events and calculator_type are
 * unchanged; this is display copy only.
 */
const STEPS = [
  {
    step: "Step 1",
    time: "About 2 minutes · 4 figures",
    title: "See your number",
    name: "Basic Freedom Check",
    description:
      "A quick first look: the lump sum that could cover your spending, and how much of it you already have.",
    cta: "Start the Basic Freedom Check →",
    href: "/#basic-check",
    tool: null,
  },
  {
    step: "Step 2",
    time: "About 2 minutes · 7 sections, 4 screens",
    title: "Score yourself",
    name: "Full Freedom Score",
    description:
      "The check-up: one score from 0 to 100 — how close you are, what is strong, what is missing. A score, not yet a plan.",
    cta: "Get your Full Freedom Score →",
    href: "/tools/freedom-calculator",
    tool: "freedom-calculator",
  },
  {
    step: "Step 3",
    time: "About 5–8 minutes · 8 short steps",
    title: "See your action plan",
    name: "Freedom Blueprint",
    description:
      "An illustrative educational action plan, after your score: a date to aim for, what to do first, and what changes if life does. Not personalised financial advice.",
    cta: "See your Freedom Blueprint →",
    href: "/tools/freedom-blueprint",
    tool: "freedom-blueprint",
  },
] as const;

/**
 * FreedomJourneyStrip — "Your freedom, in three steps".
 *
 * The guide to the three freedom tiers: Basic Freedom Check (homepage
 * check) → Full Freedom Score (five-dimension assessment) → Freedom
 * Blueprint (illustrative educational action plan). Each step carries the user's figures forward,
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

  // Homepage Plan stage: the page arc is Discover → Understand →
  // Plan → Improve, one action per stage. The Step 2/3 cards
  // were removed 2026-12-14 (confusing); Plan is now one plain
  // invitation to the Full Freedom Score, the Freedom Blueprint
  // as a secondary link, and the side calculators as text links
  // (their wealth_tool_click events are preserved).
  if (currentStep === 1) {
    return (
      <section
        id="freedom-journey"
        aria-labelledby="freedom-journey-heading"
        className="scroll-mt-24 bg-white"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6 sm:py-16">
          <p className="text-center text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Steps 2 and 3
          </p>
          <h2
            id="freedom-journey-heading"
            className="mt-3 text-center font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl"
          >
            Turn your number into an action plan
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-lg leading-relaxed text-slate">
            You have your number. The Full Freedom Score shows how
            close you are, what is strong and what is missing — one
            score from 0 to 100, about 2 minutes. Done the check
            above? Your figures carry over from here too — if not,
            you will enter them in Step 2.
          </p>
          <div className="mt-8 text-center">
            <JourneyCarryLink
              destination="score"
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
              Get your Full Freedom Score — about 2 minutes
            </JourneyCarryLink>
            <p className="mt-3 text-sm text-slate">
              Then{" "}
              <JourneyCarryLink
                destination="blueprint"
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
                see your Freedom Blueprint →
              </JourneyCarryLink>
            </p>
          </div>
          <p className="mt-6 text-center text-sm text-slate">
            Side calculators, one question each:{" "}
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
              Freedom Number planner (FIRE)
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
            {" · "}
            <TrackedLink
              href="/tools/net-worth"
              events={[
                {
                  event: "wealth_tool_click",
                  tool: "net-worth",
                  location: "homepage-plan",
                },
              ]}
              className="inline-flex min-h-[44px] items-center font-medium text-emerald-dark hover:text-navy"
            >
              What am I worth?
            </TrackedLink>
            {" · "}
            <Link
              href="/tools"
              className="inline-flex min-h-[44px] items-center font-semibold text-emerald-dark hover:text-navy"
            >
              All calculators →
            </Link>
          </p>
          <p className="mx-auto mt-4 max-w-xl text-center text-xs leading-relaxed text-slate/80">
            Exact figures are not sent to us. Analytics records
            usage, choices and banded results; a cookie identifier
            is used only if you accept analytics cookies.
            Estimates for learning, not advice.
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
            See your number. Then score yourself. Then see your
            action plan. Do Step 1 first and your figures carry forward —
            starting at Step 2 or 3, you will enter them there.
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
                  <p className="mt-1 text-xs font-semibold uppercase tracking-eyebrow text-gold-dark">
                    {step.name}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate">
                    {step.description}
                  </p>
                  {isCurrent ? (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark">
                      <span aria-hidden="true">●</span> You are here
                    </p>
                  ) : step.tool === "freedom-calculator" ||
                    step.tool === "freedom-blueprint" ? (
                    <JourneyCarryLink
                      destination={
                        step.tool === "freedom-calculator"
                          ? "score"
                          : "blueprint"
                      }
                      href={step.href}
                      events={
                        step.tool
                          ? [
                              {
                                event: "wealth_tool_click" as const,
                                tool: step.tool,
                                location: "journey-strip",
                              },
                              ...(step.tool === "freedom-calculator"
                                ? [
                                    {
                                      event: "full_freedom_score_click" as const,
                                      location: "journey-strip",
                                    },
                                  ]
                                : []),
                            ]
                          : []
                      }
                      className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-emerald-dark hover:text-navy"
                    >
                      {step.cta}
                    </JourneyCarryLink>
                  ) : (
                    <TrackedLink
                      href={step.href}
                      events={[]}
                      className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-emerald-dark hover:text-navy"
                    >
                      {step.cta}
                    </TrackedLink>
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
            Exact figures are not sent to us. Basic Check is
            tab-only; Full Score and Blueprint drafts stay on this
            device until you delete them. Analytics records usage,
            choices and banded results; a cookie identifier is used
            only if you accept analytics cookies.
            These are
            estimates for learning, not advice — change any figure and the
            answers change with it.
          </p>
        </div>
      </div>
    </section>
  );
}
