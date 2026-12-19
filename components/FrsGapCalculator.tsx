"use client";

import { useMemo, useState } from "react";
import { frsOutcome } from "@/lib/frs-gap-calculator";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * FrsGapCalculator — embedded in "Hitting the Full Retirement
 * Sum Today". Example only: SA interest 4%, future FRS growth
 * assumed 3.5% a year, salary contributions excluded.
 * Inputs never leave the device.
 */

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function SliderField({
  id, label, hint, value, min, max, step, display, onChange,
}: {
  id: string; label: string; hint?: string; value: number;
  min: number; max: number; step: number;
  display: string; onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold leading-tight text-navy">{label}</label>
        <span className="shrink-0 text-sm font-bold text-navy tabular-nums">{display}</span>
      </div>
      {hint && <p className="mt-0.5 text-xs leading-relaxed text-slate">{hint}</p>}
      <div className="mt-2 flex items-center gap-3">
        <input id={id} type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          aria-label={label} className="fire-slider min-w-0 flex-1" />
        <input type="number" inputMode="decimal" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          aria-label={`${label} (number)`}
          className="h-11 w-32 shrink-0 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy tabular-nums focus:border-emerald-dark focus:outline-none" />
      </div>
    </div>
  );
}

export default function FrsGapCalculator() {
  const [age, setAge] = useState(40);
  const [sa, setSa] = useState(150000);
  const [topUp, setTopUp] = useState(0);

  const result = useMemo(
    () => frsOutcome({ age, saBalance: sa, monthlyTopUp: topUp }),
    [age, sa, topUp],
  );

  return (
    <section id="frs-gap-calculator" aria-label="Full Retirement Sum gap calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8">
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Are you on track for your FRS?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        An example, not a forecast. It grows your Special Account at
        4% a year and assumes the Full Retirement Sum keeps rising
        3.5% a year, as announced for 2027. Salary contributions are
        not included, so most working readers will do better than
        this. Your numbers stay on your device.
      </p>

      <div className="mt-6 space-y-5">
        <SliderField id="frs-age" label="Your age today"
          value={age} min={25} max={55} step={1}
          display={`${age}`} onChange={setAge} />
        <SliderField id="frs-sa" label="Special Account balance today"
          hint="Before 55. After 55, use your Retirement Account balance."
          value={sa} min={0} max={500000} step={1000}
          display={fmtSGD(sa)} onChange={setSa} />
        <SliderField id="frs-topup" label="Monthly cash top-up you might add"
          hint="Optional. Top-ups earn the same 4% in this example."
          value={topUp} min={0} max={3000} step={10}
          display={`${fmtSGD(topUp)}/mo`} onChange={setTopUp} />
      </div>

      <div className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory" aria-label="Your FRS result" aria-live="polite">
        <p className="text-sm font-bold uppercase tracking-wide text-gold">Your example at 55</p>
        <ul className="mt-3 space-y-3">
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">Your projected balance</span>
            <span className="tabular-nums text-ivory/90">about {fmtSGD(result.projectedWithTopUps)}</span>
            <span className="w-full text-sm text-ivory/75">
              {fmtSGD(sa)} grown at 4% for {result.years} years
              {topUp > 0 ? `, plus ${fmtSGD(topUp)} a month of top-ups` : ""}.
              Extra interest and salary contributions would add more.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">Your cohort&apos;s FRS, estimated</span>
            <span className="tabular-nums text-ivory/90">about {fmtSGD(result.cohortFrs)}</span>
            <span className="w-full text-sm text-ivory/75">
              Today&apos;s S$220,400 (turning 55 in 2026) grown at an assumed
              3.5% a year. Your actual sum is fixed in the year you turn 55.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-display text-lg font-extrabold">
              {result.onTrack ? "You clear it in this example" : "Monthly top-up to close the gap"}
            </span>
            <span className="tabular-nums text-ivory/90">
              {result.onTrack
                ? `about ${fmtSGD(result.surplus)} above`
                : `about ${fmtSGD(result.monthlyNeeded)}/mo`}
            </span>
            <span className="w-full text-sm text-ivory/75">
              {result.onTrack
                ? "Money above your FRS at 55 stays flexible — see the withdrawal rules below."
                : "From now until 55, on top of interest alone. Working contributions shrink this fast."}
            </span>
          </li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          The point is not the exact gap. It is knowing whether time
          and interest are already doing the heavy lifting for you.
        </p>
      </div>

      <TopLeverCard title="Time is the lever, not the top-up">
        <p>
          At 4%, money in the Special Account roughly doubles every
          18 years. Starting the gap-closing early — or simply not
          touching what is already there — beats a big top-up at 54.
        </p>
      </TopLeverCard>

      <NextActions actions={[
        { title: "See how CPF fits the whole plan", detail: "The five numbers to know before optimising any one of them.", href: "/articles/wealth-foundations-five-numbers", linkLabel: "Read the five numbers" },
        { title: "How much wealth is enough?", detail: "CPF LIFE is the floor; your portfolio covers the gap above it.", href: "/articles/how-much-wealth-retire-singapore", linkLabel: "Read how much is enough" },
        { title: "See your whole freedom picture", detail: "Retirement income is one line in the full plan.", href: "/tools/freedom-calculator", linkLabel: "Take the Full Freedom Score" },
      ]} />
    </section>
  );
}
