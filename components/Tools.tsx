import { FEATURED_TOOLS, PILLARS } from "@/content/site";
import {
  GaugeIcon,
  IncomeBarsIcon,
  ProjectionIcon,
  TargetIcon,
} from "@/components/icons";
import TrackedLink, {
  type TrackedClickEvent,
} from "@/components/TrackedLink";
import type { JSX } from "react";
import { cardHoverClasses } from "@/components/Card";

/**
 * Homepage featured tools (Homepage Final Requirements §5) — exactly
 * four cards, all live: Full Freedom Score, FIRE & Freedom Planner,
 * Passive Income Calculator, Freedom Footprint. "FIRE & Freedom
 * Planner" is the FIRE & Freedom Planner and "Freedom Footprint" is
 * the plan tool (freedom framework: Basic → Full → Footprint,
 * 2026-12-11); the card labels are the framework names and the links
 * are the live tools. Net Worth Decoder left
 * this featured set — it stays live on the /tools index and on its
 * own page. No tool is presented as live unless it is — all four of
 * these are. The Basic Freedom Score remains the primary entry point;
 * these cards carry no hero-competing CTAs.
 */
const TOOL_QUESTIONS: Record<string, string> = {
  "/tools/freedom-calculator": "How ready am I, really?",
  "/tools/fire": "When could work become optional?",
  "/tools/passive-income": "Could my investments pay me?",
  "/tools/freedom-blueprint": "What would my plan look like?",
};

/**
 * Per-tool card verbs (homepage redesign, 2026-12-11): each card
 * carries the question forward instead of a generic "Open".
 * Kept short for the 2-column mobile grid.
 */
const TOOL_CTAS: Record<string, string> = {
  "/tools/freedom-calculator": "Take the Full Freedom Score",
  "/tools/fire": "See your date",
  "/tools/passive-income": "Check your income",
  "/tools/freedom-blueprint": "Build your plan",
};

/**
 * One visual per calculator (2026-12-10): a line icon in a tinted
 * tile at the top of each card, so the four calculators read as
 * visuals first instead of four blocks of text. Tints use the chart
 * palette (emerald / gold / navy / slate), one per tool; the icons
 * are aria-hidden — the card title still carries the meaning.
 */
const TOOL_VISUALS: Record<
  string,
  { icon: (props: { className?: string }) => JSX.Element; tile: string }
> = {
  "/tools/freedom-calculator": {
    icon: GaugeIcon,
    tile: "bg-emerald/10 text-emerald-dark",
  },
  "/tools/fire": { icon: TargetIcon, tile: "bg-gold/15 text-gold-dark" },
  "/tools/passive-income": {
    icon: IncomeBarsIcon,
    tile: "bg-navy/10 text-navy",
  },
  "/tools/freedom-blueprint": {
    icon: ProjectionIcon,
    tile: "bg-slate/10 text-slate",
  },
};

export default function Tools() {
  return (
    <section aria-labelledby="tools-heading" className="bg-white">
      <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6 sm:py-16">
        <p className="text-center text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          Wealth tools
        </p>
        <h2
          id="tools-heading"
          className="mx-auto mt-3 max-w-container-reading text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          What are you trying to decide?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate">
          Pick the question. Each tool answers one, in minutes.
        </p>

        {/* 2 columns from mobile up, 4 on desktop — the same
            mobile-first pattern as the pillars grid (grid-cols-2),
            so two calculators sit side by side on a phone. Cards
            are compact on mobile (smaller tile, title and body) and
            roomier from sm up. */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {FEATURED_TOOLS.map((tool) => {
            const pillar =
              PILLARS.find((p) => p.slug === tool.pillar)?.title ?? "";
            // Every tool card click fires wealth_tool_click; the
            // Full Freedom Score card also fires
            // full_freedom_score_click (§6.4). The tool identifier is
            // the href slug, so the Freedom Footprint card fires
            // wealth_tool_click with tool "freedom-blueprint".
            const events: TrackedClickEvent[] = [
              {
                event: "wealth_tool_click",
                tool: tool.href.replace("/tools/", ""),
                location: "homepage-tools",
              },
            ];
            if (tool.href === "/tools/freedom-calculator") {
              events.push({
                event: "full_freedom_score_click",
                location: "homepage-tools",
              });
            }
            const visual = TOOL_VISUALS[tool.href];
            const VisualIcon = visual?.icon;
            // The Full Freedom Score is Step 2 of the journey — the
            // next step after the homepage check — so its card is
            // marked and given a stronger border instead of reading
            // as one of four equals (homepage redesign, 2026-12-11).
            const isNextStep = tool.href === "/tools/freedom-calculator";
            const cardCta = TOOL_CTAS[tool.href] ?? "Open";
            return (
              <article
                key={tool.href}
                className={`flex flex-col rounded-card border bg-ivory p-4 shadow-card ${cardHoverClasses} sm:p-5 ${
                  isNextStep
                    ? "border-emerald/70 shadow-card"
                    : "border-sage"
                }`}
              >
                {isNextStep && (
                  <p className="mb-3">
                    <span className="inline-flex rounded-full bg-emerald/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-eyebrow text-emerald-dark">
                      Next step
                    </span>
                  </p>
                )}
                {VisualIcon && (
                  <div
                    aria-hidden="true"
                    className={`flex h-11 w-11 items-center justify-center rounded-card sm:h-14 sm:w-14 ${visual.tile}`}
                  >
                    <VisualIcon className="h-6 w-6 sm:h-7 sm:w-7" />
                  </div>
                )}
                <p className="mt-3 font-display text-xs font-bold text-gold-dark sm:mt-4 sm:text-sm">
                  {pillar}
                </p>
                <h3 className="mt-2 font-display text-base font-bold text-navy sm:mt-3 sm:text-xl">
                  <TrackedLink
                    href={tool.href}
                    events={events}
                    className="hover:text-emerald-dark"
                  >
                    {tool.title}
                  </TrackedLink>
                </h3>
                <p className="mt-1 font-display text-sm font-bold leading-snug text-navy sm:text-base">
                  {TOOL_QUESTIONS[tool.href] ?? tool.description}
                </p>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-slate sm:text-sm">
                  {tool.description}
                </p>
                <TrackedLink
                  href={tool.href}
                  events={events}
                  className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-emerald-dark hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald"
                  ariaLabel={cardCta.includes(tool.title) ? cardCta : `${cardCta} — ${tool.title}`}
                >
                  {cardCta} →
                </TrackedLink>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
