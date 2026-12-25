import JourneyCarryLink from "@/components/JourneyCarryLink";

/**
 * HomepageJourneyStepper — the one journey language (Journey
 * Phase 1, 2026-12-15). Retires the homepage "Four steps"
 * Discover/Understand/Plan/Improve banner in favour of the same
 * three steps /tools already uses: See your number → Score
 * yourself → See your action plan. Titles, proper names and times
 * match FreedomJourneyStrip's STEPS so the two never drift in
 * wording; this is the compact stepper visual, not the card
 * strip (the Step 2/3 cards were removed 2026-12-14 as
 * confusing — this stays a one-line orientation marker).
 *
 * Placement: below the Basic Freedom Check and the trust strip,
 * so nothing stands between
 * the hero and the first input. Step 1 is where the visitor
 * already is, so it renders as a "You are here" marker instead
 * of a link back up the page; Steps 2-3 link onward with the
 * same wealth_tool_click events as the journey strip.
 *
 * The file keeps its HomepageStepsBanner name so this change
 * stays a content swap with no deletions; the export is renamed
 * for what it now is.
 */
const STEPS = [
  {
    number: "1",
    step: "Step 1",
    time: "About 2 minutes · 4 figures",
    title: "See your number",
    name: "Basic Freedom Check",
    href: "#basic-freedom-check",
    tool: "basic-freedom-check",
  },
  {
    number: "2",
    step: "Step 2",
    time: "About 2 minutes · 7 sections, 4 screens",
    title: "Score yourself",
    name: "Full Freedom Score",
    href: "/tools/freedom-calculator",
    tool: "freedom-calculator",
  },
  {
    number: "3",
    step: "Step 3",
    time: "About 5–8 minutes · 8 short steps",
    title: "See your action plan",
    name: "Freedom Blueprint",
    href: "/tools/freedom-blueprint",
    tool: "freedom-blueprint",
  },
] as const;

export default function HomepageJourneyStepper() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="homepage-journey-heading"
      className="scroll-mt-24 border-b border-sage bg-white"
    >
      <div className="mx-auto max-w-container-standard px-5 py-10 sm:px-6 sm:py-12">
        <h2
          id="homepage-journey-heading"
          className="text-center font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl"
        >
          Your freedom, in three steps
        </h2>
        <ol className="relative mx-auto mt-8 grid max-w-3xl gap-6 sm:grid-cols-3 sm:gap-4">
          {/* Connector line behind the step circles, wide screens. */}
          <span
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-5 hidden h-px bg-gold/60 sm:block"
          />
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center"
            >
              <span
                aria-hidden="true"
                className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy font-display text-base font-bold text-gold ring-4 ring-white"
              >
                {step.number}
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-eyebrow text-emerald-dark">
                  {step.step} · {step.time}
                </span>
                {step.number === "1" ? (
                  <span className="mt-1 block font-display text-lg font-extrabold leading-tight text-navy">
                    {step.title}
                  </span>
                ) : (
                  <JourneyCarryLink
                    destination={
                      step.tool === "freedom-blueprint"
                        ? "blueprint"
                        : "score"
                    }
                    href={step.href}
                    events={[
                      {
                        event: "wealth_tool_click" as const,
                        tool: step.tool,
                        location: "homepage-stepper",
                      },
                      ...(step.tool === "freedom-calculator"
                        ? [
                            {
                              event: "full_freedom_score_click" as const,
                              location: "homepage-stepper",
                            },
                          ]
                        : []),
                    ]}
                    className="mt-1 inline-flex min-h-[44px] items-center font-display text-lg font-extrabold leading-tight text-navy hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-dark focus-visible:ring-offset-2 sm:min-h-0"
                  >
                    {step.title} →
                  </JourneyCarryLink>
                )}
                <span className="mt-0.5 block text-xs font-semibold uppercase tracking-eyebrow text-gold-dark">
                  {step.name}
                </span>
                {step.number === "1" && (
                  <span className="mt-1 block text-sm font-semibold text-emerald-dark">
                    <span aria-hidden="true">●</span> You are here
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-center text-sm text-slate">
          Done Step 1? Your figures carry into Steps 2 and 3 from
          here. Starting at Step 2 or 3, you will enter them there.
        </p>
      </div>
    </section>
  );
}
