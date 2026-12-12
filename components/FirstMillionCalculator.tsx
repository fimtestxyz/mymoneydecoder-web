"use client";

import { useMemo, useState } from "react";
import { firstMillionOutcome } from "@/lib/first-million-calculator";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * FirstMillionCalculator — embedded in "How Singaporeans Make
 * Their First S$1 Million".
 *
 * Four inputs, verdict first: years to S$1m, the age it lands,
 * and who does the work (contributions vs growth). The return
 * slider is an illustrative assumption, labelled not guaranteed
 * wherever it appears. Inputs never leave the device: no
 * analytics, no storage.
 */

const PRESETS = [
  { label: "S$2,000/mo", monthly: 2000 },
  { label: "S$3,000/mo", monthly: 3000 },
  { label: "S$5,000/mo", monthly: 5000 },
];

const DEFAULTS = { age: 32, startingAmount: 20000, monthly: 3000, returnPct: 5 };

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}

function fmtYears(years: number): string {
  return `${years.toFixed(1)} years`;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function SliderField({
  id,
  label,
  hint,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold leading-tight text-navy">
          {label}
        </label>
        <span className="shrink-0 text-sm font-bold text-navy tabular-nums">
          {display}
        </span>
      </div>
      {hint && <p className="mt-0.5 text-xs leading-relaxed text-slate">{hint}</p>}
      <div className="mt-2 flex items-center gap-3">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          aria-label={label}
          className="fire-slider min-w-0 flex-1"
        />
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          aria-label={`${label} (number)`}
          className="h-11 w-24 shrink-0 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy tabular-nums focus:border-emerald-dark focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function FirstMillionCalculator() {
  const [age, setAge] = useState(DEFAULTS.age);
  const [startingAmount, setStartingAmount] = useState(DEFAULTS.startingAmount);
  const [monthly, setMonthly] = useState(DEFAULTS.monthly);
  const [returnPct, setReturnPct] = useState(DEFAULTS.returnPct);

  const result = useMemo(
    () =>
      firstMillionOutcome({
        age,
        startingAmount,
        monthlyInvesting: monthly,
        annualReturn: returnPct / 100,
      }),
    [age, startingAmount, monthly, returnPct],
  );

  const contributionShare = Math.round((result.contributions / 1_000_000) * 100);
  const growthShare = 100 - contributionShare;
  const arrivalYear =
    result.years === null
      ? null
      : 2026 + Math.round(result.years); // article year; avoids unstable prerender clock

  return (
    <section
      id="first-million-calculator"
      aria-label="First million calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8"
    >
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Your first million, on your numbers
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        An illustration, not a forecast: the return is your assumption
        and is not guaranteed. Inputs stay on your device; analytics
        records usage events, never your figures. Educational only.
      </p>

      <div
        className="mt-5 flex flex-wrap gap-2"
        role="group"
        aria-label="Monthly investing preset"
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.monthly}
            type="button"
            onClick={() => setMonthly(preset.monthly)}
            aria-pressed={monthly === preset.monthly}
            className={`min-h-11 rounded-full border px-4 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              monthly === preset.monthly
                ? "border-navy bg-navy text-ivory"
                : "border-sage bg-white text-navy hover:border-emerald-dark hover:text-emerald-dark"
            }`}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setAge(DEFAULTS.age);
            setStartingAmount(DEFAULTS.startingAmount);
            setMonthly(DEFAULTS.monthly);
            setReturnPct(DEFAULTS.returnPct);
          }}
          className="min-h-11 rounded-full border border-sage bg-white px-4 py-2.5 text-sm font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Reset
        </button>
      </div>

      <div className="mt-6 space-y-5">
        <SliderField
          id="fm-age"
          label="Your age today"
          value={age}
          min={18}
          max={65}
          step={1}
          display={`${age}`}
          onChange={setAge}
        />
        <SliderField
          id="fm-start"
          label="Already invested (liquid, not CPF or home)"
          value={startingAmount}
          min={0}
          max={500000}
          step={5000}
          display={fmtSGD(startingAmount)}
          onChange={setStartingAmount}
        />
        <SliderField
          id="fm-monthly"
          label="Kept and invested every month"
          hint="Household surplus after mortgage, children and parents — the amount that survives upgrades."
          value={monthly}
          min={0}
          max={10000}
          step={100}
          display={`${fmtSGD(monthly)}/mo`}
          onChange={setMonthly}
        />
        <SliderField
          id="fm-return"
          label="Illustrative return a year — not guaranteed"
          hint="Sensitivity only. The monthly amount is the lever you control; the return is not."
          value={returnPct}
          min={0}
          max={8}
          step={0.5}
          display={`${returnPct.toFixed(1)}%`}
          onChange={setReturnPct}
        />
      </div>

      <div
        className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory"
        aria-label="Your first million result"
        aria-live="polite"
      >
        {result.alreadyThere ? (
          <>
            <p className="text-sm font-bold uppercase tracking-wide text-gold">
              Already there
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
              S$1,000,000+
            </p>
            <p className="mt-2 leading-relaxed text-ivory/85">
              On these inputs the liquid million is behind you. The
              sharper question is whether it is enough for the month
              you want — that is a Freedom Number question, not a
              million question.
            </p>
          </>
        ) : result.years === null ? (
          <>
            <p className="text-sm font-bold uppercase tracking-wide text-gold">
              Not on these inputs
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
              No arrival date
            </p>
            <p className="mt-2 leading-relaxed text-ivory/85">
              With nothing invested monthly and no growth assumed, the
              balance never reaches S$1 million. Move the monthly
              slider — that is the lever that starts the clock.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-bold uppercase tracking-wide text-gold">
              First liquid million in
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
              {fmtYears(result.years)}
            </p>
            <p className="mt-1 text-ivory/85 tabular-nums">
              Age {Math.round(result.ageAtMillion ?? age)}
              {arrivalYear !== null && <> · around {arrivalYear}</>} · at
              an illustrative {returnPct.toFixed(1)}% a year, not
              guaranteed, ignoring tax and fees.
            </p>
            <div
              className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-ivory/20"
              role="img"
              aria-label={`Of the S$1 million, ${contributionShare}% is money you put in and ${growthShare}% is illustrative growth`}
            >
              <div
                className="h-full bg-gold"
                style={{ width: `${contributionShare}%` }}
              />
              <div
                className="h-full bg-emerald"
                style={{ width: `${growthShare}%` }}
              />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ivory/85 tabular-nums">
              You put in {fmtSGD(result.contributions)} (
              {contributionShare}%). Illustrative growth adds{" "}
              {fmtSGD(result.growth)} ({growthShare}%). Early on, you
              do almost all the work; compounding only takes over in
              the last stretch.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ivory/75 tabular-nums">
              Milestones:{" "}
              {result.milestones
                .map((m) =>
                  m.years === null
                    ? `${fmtSGD(m.amount)} — not reached`
                    : `${fmtSGD(m.amount)} in ${fmtYears(m.years)}`,
                )
                .join(" · ")}
              .
            </p>
          </>
        )}
      </div>

      {result.leverYearsEarlier !== null && result.leverYearsEarlier > 0.05 && (
        <TopLeverCard
          title={`Invest S$500 a month more — arrive about ${result.leverYearsEarlier.toFixed(1)} years earlier`}
        >
          <p>
            On your inputs, the monthly amount beats the return
            assumption: S$500 more kept every month moves the date by
            about {result.leverYearsEarlier.toFixed(1)} years at the
            same illustrative {returnPct.toFixed(1)}% (not guaranteed).
            That is one bonus deployed instead of spent, or one
            upgrade deferred.
          </p>
        </TopLeverCard>
      )}

      <NextActions
        actions={[
          {
            title: "Check whether the million is actually enough",
            detail:
              "A liquid million at a 4% withdrawal rate supports about S$3,333 a month, illustrative and not guaranteed. Your Freedom Number starts from your month, not the round number.",
            href: "/tools/freedom-calculator",
            linkLabel: "Take the Full Freedom Score",
          },
          {
            title: "Put the liquid layer on a system",
            detail:
              "Roles first, products second: cash buffer, CPF base layer, then the invested surplus this calculator assumes you keep adding to.",
            href: "/articles/multi-asset-portfolio-construction",
            linkLabel: "Multi-asset portfolio construction",
          },
          {
            title: "Use the tax layers in the right order",
            detail:
              "CPF top-up relief and SRS only pay if you have tax to save. Sequence them after the surplus exists, not instead of it.",
            href: "/articles/srs-singapore-2026",
            linkLabel: "SRS in Singapore",
          },
        ]}
      />
    </section>
  );
}
