"use client";

import { useMemo, useState } from "react";
import { rtsInsights, rtsOutcome } from "@/lib/result-insights-c";
import { MAX_MONEY_INPUT } from "@/lib/money-limits";
import {
  NextActions,
  TopLeverCard,
  WhatIfShell,
  WhatIfSlider,
} from "@/components/ResultInsightsC";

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
 *   one-bedroom asking rents S$442–788 (default S$617 midpoint),
 *   which with the default commute gives about S$876 — about S$76
 *   above the S$800 Woodlands-room midpoint.
 * - Round-trip fare S$11.79 = announced S$9 (Woodlands North →
 *   Bukit Chagar) + RM9 (Bukit Chagar → Woodlands North) at
 *   RM9 ≈ S$2.79 on 22 Dec 2026. The ringgit leg moves with FX.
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
    jbRent: 617,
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

/**
 * Break-even JB-rent sentence. When the break-even rent is below
 * S$0, even free JB rent cannot offset the commute — saying rent
 * must "fall to S$0 to break even" would be false.
 */
export function rtsBreakevenJbRentNote(breakevenJbRent: number): string {
  if (!Number.isFinite(breakevenJbRent) || breakevenJbRent < 0) {
    return "Even at S$0 JB rent, the commute alone costs more than your Singapore rent at this fare, so no JB rent can break even.";
  }
  return `JB rent would need to fall to about ${fmtSGD(breakevenJbRent)} a month to break even at your fare.`;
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
  inputMax,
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
  /** Number-box cap; defaults to the slider max. Money fields pass the S$1bn sanity cap so typing is never the limit. */
  inputMax?: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const numberMax = inputMax ?? max;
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
          max={numberMax}
          step={step}
          value={value}
          onChange={(e) =>
            onChange(clamp(Number(e.target.value), min, numberMax))
          }
          aria-label={`${label} (number)`}
          className="h-11 w-32 shrink-0 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy focus:border-emerald-dark focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function RtsLifestyleCalculator() {
  const [preset, setPreset] = useState<PresetId>("family");
  const [sgRent, setSgRent] = useState(PRESETS.family.sgRent);
  const [jbRent, setJbRent] = useState(PRESETS.family.jbRent);
  const [fare, setFare] = useState(11.79);
  const [days, setDays] = useState(22);
  const [weekendSaving, setWeekendSaving] = useState(0);
  // What-if scenario, kept separate from the inputs above so the
  // headline verdict never moves while stress-testing. Defaults to
  // a dearer S$14 round trip (fare rise and/or ringgit strength).
  const [scenarioFare, setScenarioFare] = useState(14);
  const [scenarioCommuters, setScenarioCommuters] = useState(1);
  const [scenarioJbRentDelta, setScenarioJbRentDelta] = useState(0);

  function applyPreset(id: PresetId) {
    setPreset(id);
    setSgRent(PRESETS[id].sgRent);
    setJbRent(PRESETS[id].jbRent);
  }

  const inputs = useMemo(
    () => ({ sgRent, jbRent, roundTripFare: fare, days, weekendSaving }),
    [sgRent, jbRent, fare, days, weekendSaving],
  );
  // Same arithmetic as before, now in lib/result-insights-c so the
  // lever and what-if figures re-run the identical engine.
  const result = useMemo(() => rtsOutcome(inputs), [inputs]);
  const insights = useMemo(() => rtsInsights(inputs), [inputs]);
  const scenario = useMemo(
    () =>
      rtsOutcome({
        ...inputs,
        roundTripFare: scenarioFare,
        commuters: scenarioCommuters,
        jbRent: Math.max(0, jbRent + scenarioJbRentDelta),
      }),
    [inputs, scenarioFare, scenarioCommuters, scenarioJbRentDelta, jbRent],
  );
  const scenarioDelta = scenario.monthlySaving - result.monthlySaving;

  const saving = result.monthlySaving >= 0;
  const lever = insights.topLever;
  const leverTitle =
    lever.id === "second-commuter"
      ? `A second commuter swings the month by ${fmtSGD(Math.abs(lever.deltaMonthly))}`
      : lever.id === "fare-range"
        ? `Every S$1 on the round trip moves the month by ${fmtSGD(Math.abs(lever.deltaMonthly))}`
        : lever.id === "jb-rent"
          ? "JB rent is the swing factor: S$100 less rent is S$100 kept"
          : lever.id === "commute-days"
            ? `Two fewer commute days keep ${fmtSGD(Math.abs(lever.deltaMonthly))} a month`
            : "Weekend spending is the swing factor: S$100 saved is S$100 kept";
  const fareLever = insights.levers.find((l) => l.id === "fare-range");
  const breakeven = insights.breakevenFare;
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
        An illustration on your inputs at the announced fare — not a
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
          max={Math.max(6000, Math.ceil(sgRent / 50) * 50)}
          inputMax={MAX_MONEY_INPUT}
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
          max={Math.max(3000, Math.ceil(jbRent / 25) * 25)}
          inputMax={MAX_MONEY_INPUT}
          step={25}
          display={fmtSGD(jbRent)}
          onChange={setJbRent}
        />
        <SliderField
          id="rts-fare"
          label="RTS round trip a day (S$)"
          hint="Announced 22 Dec 2026: S$9 from Woodlands North + RM9 from Bukit Chagar ≈ S$11.79 at RM9 ≈ S$2.79. Move it if the ringgit moves."
          value={fare}
          min={8}
          max={16}
          step={0.01}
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
          max={Math.max(1000, Math.ceil(weekendSaving / 25) * 25)}
          inputMax={MAX_MONEY_INPUT}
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
          One commuter at the announced fare, JB feeder transport and
          onward MRT excluded. Rent defaults are asking rents and a
          median, as cited in the article — your lease will differ.
        </p>
      </div>
      </div>

      <TopLeverCard title={leverTitle}>
        <p>
          Ranked against the other sensitivities on your inputs, this is
          the biggest single swing: {fmtSGD(Math.abs(lever.deltaMonthly))}
          /month. If the change lasts, every S$1/month of it is S$300
          of Freedom Number (annual saving × 25).
          {fareLever && lever.id !== "fare-range" && (
            <>
              {" "}By comparison, the round-trip fare moving S$1
              (a fare rise or ringgit move) moves the month by{" "}
              {fmtSGD(Math.abs(fareLever.deltaMonthly))}.
            </>
          )}
        </p>
        {breakeven !== null && (
          <p>
            Break-even check: at your rents, the fare would need to be{" "}
            <strong>{formatRtsFareSGD(Math.max(0, breakeven))} a round trip</strong>{" "}
            before the JB month stops being cheaper
            {breakeven > 11.79
              ? " — far above the announced ≈S$11.79 round trip, so the rent gap, not the fare, decides this."
              : breakeven >= 8
                ? " — near the announced ≈S$11.79 round trip, so small fare or ringgit moves genuinely decide this."
                : " — below the announced ≈S$11.79 round trip, so at the announced fare the JB month is the dearer one on these rents. " +
                  rtsBreakevenJbRentNote(insights.breakevenJbRent)}
          </p>
        )}
      </TopLeverCard>

      <WhatIfShell
        title="Stress-test the move"
        intro="Scenario only — your verdict above does not move. Stress-test a dearer round trip, a second commuter, or higher JB rent."
        headline={
          scenario.monthlySaving >= 0
            ? `Keep ${fmtSGD(scenario.monthlySaving)}/month`
            : `Costs ${fmtSGD(Math.abs(scenario.monthlySaving))}/month extra`
        }
        headlineNote={`${scenarioDelta >= 0 ? "+" : "−"}${fmtSGD(Math.abs(scenarioDelta))}/month vs your numbers above · Freedom Number ${scenario.freedomImpact >= 0 ? "falls" : "rises"} by about ${fmtSGD(Math.abs(scenario.freedomImpact))} if it lasts.`}
        resetLabel="Back to round trip at S$14.00"
        onReset={() => {
          setScenarioFare(14);
          setScenarioCommuters(1);
          setScenarioJbRentDelta(0);
        }}
      >
        <WhatIfSlider
          id="rts-whatif-fare"
          label="Round trip a day (S$)"
          hint="Announced round trip ≈S$11.79. Try S$14 for a fare rise or stronger ringgit."
          value={scenarioFare}
          min={8}
          max={20}
          step={0.01}
          display={formatRtsFareSGD(scenarioFare)}
          onChange={setScenarioFare}
        />
        <WhatIfSlider
          id="rts-whatif-commuters"
          label="Commuters in the household"
          value={scenarioCommuters}
          min={1}
          max={2}
          step={1}
          display={`${scenarioCommuters} ${scenarioCommuters === 1 ? "commuter" : "commuters"}`}
          onChange={setScenarioCommuters}
        />
        <WhatIfSlider
          id="rts-whatif-jb-rent"
          label="JB rent vs your figure above"
          value={scenarioJbRentDelta}
          min={-300}
          max={300}
          step={25}
          display={`${scenarioJbRentDelta >= 0 ? "+" : "−"}${fmtSGD(Math.abs(scenarioJbRentDelta))}/month`}
          onChange={setScenarioJbRentDelta}
        />
      </WhatIfShell>

      <NextActions
        actions={[
          {
            title: saving
              ? "Price the cheaper month into your Freedom Number"
              : "Check what the dearer month does to your Freedom Number",
            detail: `Every S$100/month of lasting difference is S$30,000 of Freedom Number (× 12 × 25). Run your own spending through the calculator before treating the gap as freedom.`,
            href: "/tools/freedom-calculator",
            linkLabel: "Freedom Number calculator",
          },
          {
            title: "Sanity-check the rent gap with real listings",
            detail:
              insights.breakevenJbRent < 0
                ? `${rtsBreakevenJbRentNote(insights.breakevenJbRent)} Compare actual asking rents, not the defaults — and check whether fewer commute days or a higher Singapore rent changes the picture.`
                : breakeven !== null && breakeven < 11.79
                  ? `On your inputs JB rent needs to be about ${fmtSGD(insights.breakevenJbRent)}/month or less to break even — compare that with actual asking rents, not the defaults.`
                  : `Your break-even JB rent at this fare is about ${fmtSGD(insights.breakevenJbRent)}/month — any real listing below that keeps the month cheaper.`,
            href: "/articles/how-much-wealth-retire-singapore",
            linkLabel: "How much wealth is enough?",
          },
          {
            title: "Hold a moving buffer before you commit",
            detail: `Three months of the JB month on your inputs is about ${fmtSGD(Math.max(0, result.jbMonthly) * 3)} — deposits, feeder transport and a lease overlap come out of accessible cash, not the monthly saving.`,
            href: "/articles/emergency-fund-size-singapore",
            linkLabel: "Emergency fund sizing",
          },
        ]}
      />
    </section>
  );
}
