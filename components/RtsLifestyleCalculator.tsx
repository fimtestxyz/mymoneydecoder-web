"use client";

import { useMemo, useState } from "react";

/**
 * RtsLifestyleCalculator — embedded in the RTS Link article.
 *
 * Compares the monthly cost of living in Singapore with living in
 * Johor Bahru and commuting on the RTS Link, then translates the
 * difference into Freedom Number terms (annual saving × 25).
 *
 * Defaults are midpoints of the sourced ranges cited in the article:
 * - Family: Woodlands four-room median rent S$3,100; Bukit Chagar
 *   two-bedroom asking rents S$694–1,009 (default S$850).
 * - Solo renter: Woodlands room S$650–950 (default S$800); JB
 *   one-bedroom asking rents S$442–788 (default S$615), which with
 *   the default commute lands inside the cited S$652–1,110
 *   one-bedroom-plus-train range.
 * - Fare S$6 is the middle of the S$5–S$7 ministerial estimate.
 *   No fare has been announced.
 *
 * Inputs never leave the device: no analytics, no storage.
 */

type PresetId = "family" | "solo";

const PRESETS: Record<
  PresetId,
  { label: string; sgRent: number; jbRent: number; note: string }
> = {
  family: {
    label: "Family (whole flat)",
    sgRent: 3100,
    jbRent: 850,
    note: "Woodlands four-room median S$3,100 vs Bukit Chagar two-bedroom asking rents S$694–1,009.",
  },
  solo: {
    label: "Solo renter",
    sgRent: 800,
    jbRent: 615,
    note: "Woodlands room S$650–950 vs JB one-bedroom asking rents S$442–788, before the fare.",
  },
};

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}

/** Fare display at 2dp — S$5.50 must not round to "S$6". */
export function formatRtsFareSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0.00";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(value).toFixed(2)}`;
}

/**
 * JB month for display: floored at S$0. A weekend saving larger
 * than rent + commute would otherwise show a negative month cost;
 * the saving maths keeps using the full entered figure (see the
 * note rendered when `floored` is true).
 */
export function rtsJbMonthlyDisplay(jbMonthly: number): {
  display: number;
  floored: boolean;
} {
  if (!Number.isFinite(jbMonthly)) return { display: 0, floored: false };
  return { display: Math.max(0, jbMonthly), floored: jbMonthly < 0 };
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
        <span className="shrink-0 text-sm font-bold text-navy">{display}</span>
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
          className="h-11 w-24 shrink-0 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy focus:border-emerald-dark focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function RtsLifestyleCalculator() {
  const [preset, setPreset] = useState<PresetId>("family");
  const [sgRent, setSgRent] = useState(PRESETS.family.sgRent);
  const [jbRent, setJbRent] = useState(PRESETS.family.jbRent);
  const [fare, setFare] = useState(6);
  const [days, setDays] = useState(22);
  const [weekendSaving, setWeekendSaving] = useState(0);

  function applyPreset(id: PresetId) {
    setPreset(id);
    setSgRent(PRESETS[id].sgRent);
    setJbRent(PRESETS[id].jbRent);
  }

  const result = useMemo(() => {
    const commute = fare * 2 * days;
    const sgMonthly = sgRent;
    const jbMonthly = jbRent + commute - weekendSaving;
    const monthlySaving = sgMonthly - jbMonthly;
    const annualSaving = monthlySaving * 12;
    // Freedom Number = annual expenses × 25, so a permanently lower
    // month lowers the number you need by annual saving × 25.
    const freedomImpact = annualSaving * 25;
    const monthsOfSgRent =
      sgMonthly > 0 ? annualSaving / sgMonthly : 0;
    return {
      commute,
      sgMonthly,
      jbMonthly,
      monthlySaving,
      annualSaving,
      freedomImpact,
      monthsOfSgRent,
    };
  }, [sgRent, jbRent, fare, days, weekendSaving]);

  const saving = result.monthlySaving >= 0;
  const jbDisplay = rtsJbMonthlyDisplay(result.jbMonthly);

  return (
    <section
      id="rts-lifestyle-calculator"
      aria-label="RTS lifestyle comparison calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8"
    >
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Try your own month: Singapore vs JB + RTS
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        An illustration on your inputs and the fare estimate — not a
        quote. Inputs stay on your device; analytics records usage
        events, never your figures. Educational only.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Household preset">
        {(Object.keys(PRESETS) as PresetId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => applyPreset(id)}
            aria-pressed={preset === id}
            className={`min-h-11 rounded-full border px-4 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              preset === id
                ? "border-navy bg-navy text-ivory"
                : "border-sage bg-white text-navy hover:border-emerald-dark hover:text-emerald-dark"
            }`}
          >
            {PRESETS[id].label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate">{PRESETS[preset].note}</p>

      <div className="mt-6 space-y-5">
        <SliderField
          id="rts-sg-rent"
          label="Rent in Singapore (a month)"
          value={sgRent}
          min={0}
          max={6000}
          step={50}
          display={fmtSGD(sgRent)}
          onChange={setSgRent}
        />
        <SliderField
          id="rts-jb-rent"
          label="Rent in JB (a month, in S$)"
          hint="Asking rents near Bukit Chagar; convert your own listing if you have one."
          value={jbRent}
          min={0}
          max={3000}
          step={25}
          display={fmtSGD(jbRent)}
          onChange={setJbRent}
        />
        <SliderField
          id="rts-fare"
          label="RTS fare, one way"
          hint="Estimate only — no fare has been announced. S$5–S$7 is a ministerial estimate."
          value={fare}
          min={5}
          max={7}
          step={0.5}
          display={formatRtsFareSGD(fare)}
          onChange={setFare}
        />
        <SliderField
          id="rts-days"
          label="Commute days a month (one commuter)"
          value={days}
          min={0}
          max={31}
          step={1}
          display={`${days} days`}
          onChange={setDays}
        />
        <SliderField
          id="rts-weekend-saving"
          label="Weekend / grocery saving in JB (a month)"
          hint="Your figure, not ours. One Dec 2026 comparison found a JB grocery basket 28–48% cheaper — enter what that is worth to your household."
          value={weekendSaving}
          min={0}
          max={1000}
          step={25}
          display={fmtSGD(weekendSaving)}
          onChange={setWeekendSaving}
        />
      </div>

      <div className="flex flex-col">
      <div className="order-2 mt-4 grid gap-3 sm:order-1 sm:mt-6 sm:grid-cols-2">
        <div className="rounded-panel border border-sage bg-white p-5">
          <p className="text-sm font-bold uppercase tracking-wide text-slate">
            Living in Singapore
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-navy tabular-nums">
            {fmtSGD(result.sgMonthly)}
            <span className="text-base font-bold text-slate">/month</span>
          </p>
          <p className="mt-1 text-sm text-slate">Rent only, as entered.</p>
        </div>
        <div className="rounded-panel border border-sage bg-white p-5">
          <p className="text-sm font-bold uppercase tracking-wide text-slate">
            Living in JB + RTS
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-navy tabular-nums">
            {fmtSGD(jbDisplay.display)}
            <span className="text-base font-bold text-slate">/month</span>
          </p>
          <p className="mt-1 text-sm text-slate">
            {fmtSGD(jbRent)} rent + {fmtSGD(result.commute)} commute
            {weekendSaving > 0 && <> − {fmtSGD(weekendSaving)} weekend saving</>}.
            {jbDisplay.floored &&
              " Your weekend saving is larger than rent plus commute, so the JB month is shown as S$0 — the saving figures still use your full entered saving."}
          </p>
        </div>
      </div>

      <div
        className="not-prose order-1 mt-6 rounded-panel bg-navy p-5 text-ivory sm:order-2 sm:mt-4"
        aria-label="What the difference means"
        aria-live="polite"
      >
        <p className="text-sm font-bold uppercase tracking-wide text-gold">
          {saving ? "You keep" : "It costs you extra"}
        </p>
        <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
          {fmtSGD(Math.abs(result.monthlySaving))}
          <span className="text-lg">/month</span>
        </p>
        <p className="mt-1 text-ivory/85">
          {fmtSGD(Math.abs(result.annualSaving))} a year
          {result.sgMonthly > 0 && (
            <>
              {" "}— about {Math.abs(result.monthsOfSgRent).toFixed(1)} months
              of your Singapore rent, every year
            </>
          )}
          .
        </p>
        <p className="mt-3 leading-relaxed">
          {saving ? (
            <>
              If the cheaper month lasts, your Freedom Number falls by
              about{" "}
              <strong className="text-gold!">
                {fmtSGD(result.freedomImpact)}
              </strong>{" "}
              — every S$100 a month you no longer spend is S$30,000 less
              you need invested to be free (annual saving × 25).
            </>
          ) : (
            <>
              At these inputs JB is the dearer month, so your Freedom
              Number rises by about{" "}
              <strong className="text-gold!">
                {fmtSGD(Math.abs(result.freedomImpact))}
              </strong>
              . The fare eats the rent gap — try the family preset, or
              your own rents.
            </>
          )}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          One commuter, fare at the estimate, JB feeder transport and
          onward MRT excluded. Rent defaults are asking rents and a
          median, as cited in the article — your lease will differ.
        </p>
      </div>
      </div>
    </section>
  );
}
