"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import {
  FREEDOM_SCORE_EXAMPLE,
  exampleDimensionPoints,
} from "@/lib/freedom-score-example";
import {
  trackHomepageFreedomScoreMethodologyClick,
  trackHomepageFreedomScoreSectionView,
} from "@/lib/analytics";

const METHODOLOGY_HREF = "/freedom-score-methodology";
const CALCULATOR_HREF = "/tools/freedom-calculator";

/**
 * Homepage Freedom Score INTRODUCTION (§4) — after the six-pillar
 * framework, not after the hero.
 *
 * DELIBERATE REVERSAL vs PR #2 (V2 spec): this section is an
 * introduction to the score, NOT a results preview. The Freedom
 * Number explorer and the illustrative results preview are gone
 * (the explorer component is deleted); what remains of the example
 * is the illustrative 72 ring as a visual anchor and the five
 * dimension cards, all labelled illustrative. No figure here
 * belongs to the visitor, and no personal score is computed.
 * The mini-calculator that returns in V2 lives in its own section
 * below this one (components/QuickFreedomEstimate.tsx).
 *
 * Content: the five dimensions and their weights, the three outputs
 * and how they differ, and — in plain words, with no formulas on
 * the page — what the score measures, what information it needs,
 * what makes a score provisional or definitive, the assumptions
 * used, and what the score does not mean. The methodology page
 * carries the formulas and the full definitions.
 *
 * CTA hierarchy: exactly ONE primary button ("Start the Freedom
 * Assessment"). Everything else is a text link.
 */

const SCORE_RING_RADIUS = 84;
const SCORE_RING_CIRCUMFERENCE = 2 * Math.PI * SCORE_RING_RADIUS;

const THREE_OUTPUTS = [
  {
    title: "Freedom Score",
    text: "A single number, 0–100, for how close your figures show you to financial independence today. It is a measure of progress, not a verdict.",
  },
  {
    title: "Freedom Number",
    text: "The asset target that could support your retirement spending. The score measures progress towards it; the number is the destination itself.",
  },
  {
    title: "Projected Freedom Age",
    text: "When your assets could reach the Freedom Number if you keep saving and investing as assumed. A projection under your assumptions — not a promised retirement date.",
  },
];

const KNOW_BEFORE_YOU_START = [
  {
    title: "What the score measures",
    text: "Your progress across five financial dimensions — how close your figures show you to financial independence under your own assumptions. It is a snapshot of a position, not a prediction and not a plan.",
  },
  {
    title: "What financial information is required",
    text: "Income and spending, assets (cash, investments, CPF and property), debts and passive income. A definitive score needs Financial Progress, Passive Income and Resilience complete — that means assets, passive income, liquid assets and essential spending provided.",
  },
  {
    title: "What makes a score provisional or definitive",
    text: "A score is definitive only when every required dimension is complete. Anything else is provisional — a partial weighted score, a floor that can only rise as the missing information is completed, never presented as final and never comparable with a definitive score.",
  },
  {
    title: "The assumptions used",
    text: "A withdrawal rate (the default is 4%), a real return on investments, a target freedom age and a longevity horizon. Change any assumption and the score changes with it — the full calculator shows every assumption and lets you change it.",
  },
  {
    title: "What the score does not mean",
    text: "A score of 100 does not guarantee retirement: assumptions change over time, markets move, and spending changes. The score is educational, not financial advice, and it is not a recommendation to stop working.",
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
      id="freedom-score"
      aria-labelledby="freedom-score-heading"
      className="scroll-mt-20 bg-ivory"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
                Freedom Score
              </p>
              <h2
                id="freedom-score-heading"
                className="mt-3 font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl"
              >
                How close are you to financial freedom?
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate">
                Your wealth journey starts with understanding where you
                stand today.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-slate">
                The Freedom Score measures your progress across five
                financial dimensions. Your financial independence status
                separately assesses whether your existing assets and
                sustainable income can support your desired lifestyle.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <TrackedCtaLink
                  href={CALCULATOR_HREF}
                  ctaId="homepage-freedom-score-assessment"
                  ctaLabel="Start the Freedom Assessment"
                  location="homepage-freedom-score-section"
                  className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
                >
                  Start the Freedom Assessment
                </TrackedCtaLink>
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
              </div>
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
            Three outputs, three different answers
          </h3>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate">
            The full assessment gives you three figures. They answer
            different questions — a good score is not the same as
            having reached your number, and a projected age is not a
            promise.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {THREE_OUTPUTS.map((output) => (
              <article
                key={output.title}
                className="rounded-2xl border border-sage bg-white p-6 shadow-sm"
              >
                <h4 className="font-display text-xl font-bold text-navy">
                  {output.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {output.text}
                </p>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal className="mt-16">
          <h3 className="font-display text-2xl font-extrabold text-navy">
            What to know before you start
          </h3>
          <dl className="mt-8 space-y-6">
            {KNOW_BEFORE_YOU_START.map((item, index) => (
              <div
                key={item.title}
                className="rounded-2xl border border-sage bg-white p-6 shadow-sm"
              >
                <dt className="font-display text-lg font-bold text-navy">
                  <span className="mr-2 text-gold">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  {item.title}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-slate">
                  {item.text}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-center">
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
