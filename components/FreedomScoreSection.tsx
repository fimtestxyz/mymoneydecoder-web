"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import FreedomNumberExplorer from "@/components/FreedomNumberExplorer";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import ResultsBar from "@/components/calculator/ResultsBar";
import {
  FREEDOM_SCORE_EXAMPLE,
  FREEDOM_SCORE_EXAMPLE_NEXT_STEPS,
  exampleDimensionPoints,
} from "@/lib/freedom-score-example";
import { formatSgd } from "@/lib/freedom-number";
import {
  trackHomepageFreedomScoreCtaClick,
  trackHomepageFreedomScoreMethodologyClick,
  trackHomepageFreedomScoreSectionView,
} from "@/lib/analytics";

const METHODOLOGY_HREF = "/freedom-score-methodology";
const CALCULATOR_HREF = "/tools/freedom-calculator";

/**
 * Homepage Freedom Score section — the flagship interactive product
 * experience, placed immediately after the hero.
 *
 * DELIBERATE REVERSAL (Anna's decision, spec as written): the homepage
 * shows an ILLUSTRATIVE example score of 72/100 and computes NO
 * personal score. The live hero mini-calculator that ran the v2 engine
 * on three inputs is removed — the homepage must never generate a
 * personal Freedom Score from insufficient inputs. Every figure in
 * this section comes from lib/freedom-score-example.ts, a fixed
 * labelled illustration. The full calculator remains the sole
 * source of a personalised Freedom Score.
 *
 * USER DECISION 2026-12-06 (overrides brief v1.0 §4, which had the
 * explorer as its own section after the Freedom Score): the Freedom
 * Number explorer sits at the TOP of this section, before the
 * illustrative score, the five dimensions and the results preview.
 * It remains a scenario tool, not a score — it explores one number,
 * the wealth needed for a given monthly retirement spending level,
 * using monthly expenses × 12 ÷ withdrawal rate, and computes no
 * Freedom Score. There is no standalone explorer section any more
 * (components/FreedomNumberSection was deleted with this move).
 *
 * CTA hierarchy: exactly TWO primary buttons in this section —
 * "Explore My Financial Freedom" (explorer) and "Calculate My
 * Freedom Score". Everything else is a text link.
 *
 * 2.0 PHASE 2 (PART 1): the results preview now shows FI progress as
 * a labelled visual bar (accessible assets ÷ Freedom Number, 80%),
 * using the shared ResultsBar from the new calculator interface.
 * Still the same fixed illustration — no personal figures.
 */

const SCORE_RING_RADIUS = 84;
const SCORE_RING_CIRCUMFERENCE = 2 * Math.PI * SCORE_RING_RADIUS;

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Assess",
    text: "Enter financial information.",
  },
  {
    step: "02",
    title: "Decode",
    text: "Understand financial position and gaps.",
  },
  {
    step: "03",
    title: "Design",
    text: "Explore financial independence scenarios.",
  },
];

function ScoreRing() {
  const { score } = FREEDOM_SCORE_EXAMPLE;
  return (
    <div className="relative mx-auto h-56 w-56">
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label={`Illustrative example Freedom Score ${score} out of 100`}
        className="h-full w-full -rotate-90"
      >
        <circle
          cx="100"
          cy="100"
          r={SCORE_RING_RADIUS}
          fill="none"
          strokeWidth="14"
          stroke="currentColor"
          className="text-sage"
        />
        <circle
          cx="100"
          cy="100"
          r={SCORE_RING_RADIUS}
          fill="none"
          strokeWidth="14"
          stroke="currentColor"
          strokeLinecap="round"
          strokeDasharray={SCORE_RING_CIRCUMFERENCE}
          strokeDashoffset={
            SCORE_RING_CIRCUMFERENCE * (1 - score / 100)
          }
          className="text-emerald"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="font-display text-6xl font-extrabold leading-none text-navy">
          {score}
          <span className="text-2xl text-slate">/100</span>
        </p>
        <p className="mt-2 max-w-[10rem] text-sm font-bold leading-snug text-navy">
          {FREEDOM_SCORE_EXAMPLE.bandLabel}
        </p>
      </div>
    </div>
  );
}

export default function FreedomScoreSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewTracked = useRef(false);

  // Section impression, once, when the section enters the viewport.
  // Guarded for SSR (no window) and for runtimes without
  // IntersectionObserver — in both cases the event simply does not
  // fire, and the section still renders.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !viewTracked.current) {
          viewTracked.current = true;
          trackHomepageFreedomScoreSectionView();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const example = FREEDOM_SCORE_EXAMPLE;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="freedom-score-heading"
      className="bg-ivory"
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

        <Reveal className="mt-16">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
                Freedom Score
              </p>
              <h2
                id="freedom-score-heading"
                className="mt-3 font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl"
              >
                Discover Where You Stand on Your Financial Freedom Journey.
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate">
                Your financial position is more than just your net worth.
                Understand your financial readiness across five dimensions
                and discover opportunities to strengthen your financial
                freedom.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={CALCULATOR_HREF}
                  onClick={trackHomepageFreedomScoreCtaClick}
                  className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
                >
                  Calculate My Freedom Score
                </Link>
                <Link
                  href={METHODOLOGY_HREF}
                  onClick={() =>
                    trackHomepageFreedomScoreMethodologyClick(
                      "Understand How It Works",
                    )
                  }
                  className="text-sm font-semibold text-emerald hover:text-navy"
                >
                  Understand How It Works →
                </Link>
              </div>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-slate">
                The Freedom Score measures your progress across five
                financial dimensions. Your financial independence status
                separately assesses whether your existing assets and
                sustainable income can support your desired lifestyle.
              </p>
            </div>

            <div className="rounded-2xl border border-sage bg-white p-6 shadow-xl sm:p-8">
              <p className="text-center">
                <span className="inline-block rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-navy">
                  Illustrative example — not your score
                </span>
              </p>
              <div className="mt-6">
                <ScoreRing />
              </div>
              <p className="mt-6 text-center text-sm leading-relaxed text-slate">
                {example.bandDescription}
              </p>
              <p className="mt-3 text-center text-xs leading-relaxed text-slate/80">
                This example score of 72 does not belong to you. It
                illustrates what a score in this band looks like — your
                own score comes from the full calculator.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-16">
          <h3 className="font-display text-2xl font-extrabold text-navy">
            Five dimensions, one score
          </h3>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate">
            The overall score is the weighted sum of five dimensions, each
            scored 0–100. The figures below are the illustrative
            example&apos;s dimension scores.
          </p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
            {example.dimensions.map((dimension) => (
              <li
                key={dimension.id}
                className="rounded-2xl border border-sage bg-white p-5 shadow-sm"
              >
                <p className="font-display text-3xl font-extrabold text-emerald">
                  {Math.round(dimension.weight * 100)}%
                </p>
                <h4 className="mt-2 font-display text-lg font-bold leading-snug text-navy">
                  {dimension.name}
                </h4>
                <p className="mt-1 text-sm font-semibold text-navy">
                  {dimension.score}/100 ·{" "}
                  {exampleDimensionPoints(dimension)} of{" "}
                  {Math.round(dimension.weight * 100)} points
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {dimension.explanation}
                </p>
                <Link
                  href={`${METHODOLOGY_HREF}#five-dimensions`}
                  onClick={() =>
                    trackHomepageFreedomScoreMethodologyClick(
                      dimension.name,
                    )
                  }
                  className="mt-3 inline-block text-sm font-semibold text-emerald hover:text-navy"
                >
                  Methodology →
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-16">
          <h3 className="font-display text-2xl font-extrabold text-navy">
            How it works
          </h3>
          <ol className="mt-8 grid gap-10 sm:grid-cols-3 lg:gap-6">
            {JOURNEY_STEPS.map((step) => (
              <li key={step.step} className="relative">
                <p className="font-display text-4xl font-extrabold text-gold">
                  {step.step}
                </p>
                <h4 className="mt-3 font-display text-xl font-bold text-navy">
                  {step.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="mt-16">
          <div className="rounded-2xl border border-sage bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
              Results preview
            </p>
            <h3 className="mt-2 font-display text-2xl font-extrabold text-navy">
              What the full calculator shows you
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              Every figure below is from the same illustrative example as
              the 72 above — not your figures. The full calculator
              produces these figures from your own numbers.
            </p>
            <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-sm text-slate">Freedom Score</dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                  {example.score}/100
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate">
                  Current Financial Independence Status
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                  {example.fiStatus}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate">Freedom Number</dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                  {formatSgd(example.freedomNumber)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate">
                  Current Accessible Investable Assets
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                  {formatSgd(example.accessibleInvestableAssets)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate">Freedom Gap</dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                  {formatSgd(example.freedomGap)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate">FI progress</dt>
                <dd className="mt-1">
                  <ResultsBar
                    ratio={example.fiProgress}
                    caption="Accessible investable assets as a share of your Freedom Number."
                  />
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate">
                  Passive Income Coverage
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                  {Math.round(example.passiveIncomeCoverage * 100)}%
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate">
                  Projected Freedom Age
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                  Age {example.projectedFreedomAge}
                </dd>
              </div>
            </dl>
            <div className="mt-6 border-t border-sage pt-6">
              <p className="text-sm font-bold text-navy">
                Five dimension scores (illustrative)
              </p>
              <ul className="mt-3 space-y-2">
                {example.dimensions.map((dimension) => (
                  <li
                    key={dimension.id}
                    className="flex items-baseline justify-between gap-4 text-sm"
                  >
                    <span className="text-slate">
                      {dimension.name} — {dimension.score}/100
                    </span>
                    <span className="shrink-0 font-bold text-navy">
                      {exampleDimensionPoints(dimension)} points
                    </span>
                  </li>
                ))}
                <li className="flex items-baseline justify-between gap-4 border-t border-sage pt-2 text-sm">
                  <span className="font-bold text-navy">Total</span>
                  <span className="shrink-0 font-bold text-navy">
                    {example.score} points
                  </span>
                </li>
              </ul>
            </div>
            <div className="mt-6 border-t border-sage pt-6">
              <p className="text-sm font-bold text-navy">
                Three educational next steps
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate">
                {FREEDOM_SCORE_EXAMPLE_NEXT_STEPS.map((step) => (
                  <li key={step.slice(0, 24)}>{step}</li>
                ))}
              </ul>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-slate/80">
              Illustrative example assumptions: S$5,000 a month in
              retirement spending, a 4% withdrawal rate, S$1,200,000 of
              accessible investable assets, and S$36,000 a year of
              sustainable passive income. The projected age of 50
              additionally assumes the example person is 45, saves
              S$2,000 a month, and earns a 2.91% real return (6% nominal
              less 3% inflation). Change any assumption and the figures
              change — the full calculator lets you enter your own.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-12">
          <p className="text-center">
            <Link
              href={METHODOLOGY_HREF}
              onClick={() =>
                trackHomepageFreedomScoreMethodologyClick(
                  "Explore the Methodology",
                )
              }
              className="text-sm font-semibold text-emerald hover:text-navy"
            >
              Explore the Methodology →
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
