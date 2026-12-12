"use client";

/**
 * Group A results insights panel — shared by the Basic Freedom Check,
 * the Full Freedom Score and the Freedom Footprint.
 *
 * Three things, in order, below each calculator's verdict (the
 * verdict stays first on mobile):
 *  1. The single biggest lever the user controls, quantified by
 *     re-running that calculator's existing engine at a standardised
 *     S$500-a-month move (lib/result-insights-a.ts — no new maths).
 *  2. What-if sliders that live-update the headline figures through
 *     the same engine, with a reset back to the base result.
 *  3. At most three ranked next actions, each quantified where the
 *     engine supports it and linked to a verified article/tool.
 *
 * Education framing throughout: illustrative figures from the user's
 * own inputs, qualifiers attached, no product recommendations. No
 * analytics events fire from this panel — slider values are typed
 * figures and never leave the device.
 */
import {
  useDeferredValue,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { formatSgd } from "@/lib/freedom-number";
import type {
  BasicFreedomCheckInput,
  BasicFreedomCheckResult,
} from "@/lib/basic-freedom-check";
import type {
  FreedomScoreV2Inputs,
  FreedomScoreV2Result,
} from "@/lib/freedom-score-v2";
import type { BlueprintResult } from "@/lib/blueprint-engine/engine";
import type { BlueprintInputs } from "@/lib/blueprint-engine/types";
import {
  basicLeversA,
  basicRankedActionsA,
  basicReturnSensitivityA,
  basicWhatIfResultA,
  blueprintLeversA,
  blueprintRankedActionsA,
  blueprintWhatIfResultA,
  clampBlueprintAgeShiftA,
  formatMonthsEarlierA,
  fullLeversA,
  fullRankedActionsA,
  fullReturnSensitivityA,
  fullWhatIfResultA,
  topLeverHeadlineA,
  BASIC_WHAT_IF_ZERO_A,
  BLUEPRINT_WHAT_IF_ZERO_A,
  FULL_WHAT_IF_ZERO_A,
  type BasicWhatIfA,
  type BlueprintWhatIfA,
  type FullWhatIfA,
  type RankedActionA,
} from "@/lib/result-insights-a";

function WhatIfSlider({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex min-h-11 items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-display text-sm font-bold text-navy">
          {label}
        </label>
        <output
          htmlFor={id}
          className="shrink-0 font-display text-base font-extrabold text-emerald-dark tabular-nums"
        >
          {valueText}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-11 w-full cursor-pointer accent-emerald"
      />
    </div>
  );
}

function Stat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="min-h-[5.5rem] rounded-panel bg-white/80 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-slate">
        {label}
      </p>
      <p className="mt-1 font-display text-xl font-extrabold leading-tight text-navy tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-slate tabular-nums">
        {detail}
      </p>
    </div>
  );
}

function InsightsShell({
  headline,
  sensitivity,
  whatIfTitle,
  sliders,
  stats,
  onReset,
  isReset,
  actions,
  footnote,
}: {
  headline: string;
  sensitivity: string | null;
  whatIfTitle: string;
  sliders: ReactNode;
  stats: ReactNode;
  onReset: () => void;
  isReset: boolean;
  actions: RankedActionA[];
  footnote: string;
}) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="mt-10 border-t border-sage/80 pt-8"
    >
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        What would move this most
      </p>
      <h3
        id={headingId}
        className="mt-2 max-w-2xl font-display text-2xl font-extrabold tracking-tight text-navy"
      >
        {headline}
      </h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        Compared like-for-like at the same S$500-a-month move, re-run
        through the same calculation as your result above — an
        illustration from your own figures, not a recommendation.
      </p>
      {sensitivity !== null && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
          {sensitivity}
        </p>
      )}

      <div className="mt-6 rounded-panel border border-sage bg-sage/30 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="font-display text-lg font-extrabold text-navy">
            {whatIfTitle}
          </h4>
          <button
            type="button"
            onClick={onReset}
            disabled={isReset}
            className="min-h-11 rounded-full border border-navy bg-white px-4 py-2 text-sm font-bold text-navy pressable hover:border-emerald-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reset to my result
          </button>
        </div>
        <div className="mt-2 grid gap-x-8 sm:grid-cols-3">{sliders}</div>
        <div className="mt-4 grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
          {stats}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate">{footnote}</p>
      </div>

      <h4 className="mt-8 font-display text-lg font-extrabold text-navy">
        Ranked next actions
      </h4>
      <ol className="mt-4 space-y-5">
        {actions.map((action, index) => (
          <li key={action.id} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy font-display text-base font-extrabold text-ivory tabular-nums"
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="font-display text-base font-bold text-navy">
                {action.title}
              </p>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate tabular-nums">
                {action.detail}
              </p>
              <Link
                href={action.href}
                className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
              >
                {action.linkLabel} →
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function moneyDeltaText(delta: number, lowerWord: string): string {
  if (delta === 0) return "Same as your result";
  return delta > 0
    ? `${formatSgd(delta)} ${lowerWord} than your result`
    : `${formatSgd(-delta)} higher than your result`;
}

/* ------------------------------------------------------------------ */
/* Basic Freedom Check                                                 */
/* ------------------------------------------------------------------ */

export function BasicResultInsightsA({
  input,
  result,
}: {
  input: BasicFreedomCheckInput;
  result: BasicFreedomCheckResult;
}) {
  const [deltas, setDeltas] = useState<BasicWhatIfA>(BASIC_WHAT_IF_ZERO_A);
  const uid = useId();
  const levers = useMemo(() => basicLeversA(input, result), [input, result]);
  const sensitivity = useMemo(
    () => basicReturnSensitivityA(input, result),
    [input, result],
  );
  const actions = useMemo(
    () => basicRankedActionsA(levers, result),
    [levers, result],
  );
  const isReset =
    deltas.extraMonthlySaving === 0 &&
    deltas.monthlySpendingCut === 0 &&
    deltas.returnDeltaPp === 0;
  // Deferred so the slider thumb tracks the pointer/keyboard even
  // while the engine re-runs; stats catch up a frame later.
  const deferredDeltas = useDeferredValue(deltas);
  const scenario = useMemo(
    () =>
      isReset ? result : basicWhatIfResultA(input, deferredDeltas),
    [input, deferredDeltas, isReset, result],
  );
  const spendMax = Math.min(
    2000,
    Math.floor(Math.max(0, input.monthlyRetirementExpenses - 1) / 50) * 50,
  );
  const monthsEarlier =
    result.projectedFreedom !== null && scenario.projectedFreedom !== null
      ? result.projectedFreedom.monthsToFreedom -
        scenario.projectedFreedom.monthsToFreedom
      : null;

  return (
    <InsightsShell
      headline={topLeverHeadlineA(levers)}
      sensitivity={sensitivity}
      whatIfTitle="Try it: what if you changed one thing?"
      isReset={isReset}
      onReset={() => setDeltas(BASIC_WHAT_IF_ZERO_A)}
      footnote="Illustrative only, at your assumed return and inflation — not a forecast and not advice. Your result above does not change; this explores copies of your figures on this device."
      sliders={
        <>
          <WhatIfSlider
            id={`${uid}-save`}
            label="Save more each month"
            valueText={`+${formatSgd(deltas.extraMonthlySaving)}/mo`}
            min={0}
            max={2000}
            step={50}
            value={deltas.extraMonthlySaving}
            onChange={(value) =>
              setDeltas((d) => ({ ...d, extraMonthlySaving: value }))
            }
          />
          {spendMax >= 50 && (
            <WhatIfSlider
              id={`${uid}-spend`}
              label="Spend less in retirement"
              valueText={`−${formatSgd(deltas.monthlySpendingCut)}/mo`}
              min={0}
              max={spendMax}
              step={50}
              value={Math.min(deltas.monthlySpendingCut, spendMax)}
              onChange={(value) =>
                setDeltas((d) => ({ ...d, monthlySpendingCut: value }))
              }
            />
          )}
          <WhatIfSlider
            id={`${uid}-return`}
            label="Return assumption (sensitivity)"
            valueText={`+${deltas.returnDeltaPp.toFixed(2)} pp`}
            min={0}
            max={2}
            step={0.25}
            value={deltas.returnDeltaPp}
            onChange={(value) =>
              setDeltas((d) => ({ ...d, returnDeltaPp: value }))
            }
          />
        </>
      }
      stats={
        <>
          <Stat
            label="Freedom Number"
            value={
              scenario.freedomNumber !== null
                ? formatSgd(scenario.freedomNumber)
                : "Not calculable"
            }
            detail={moneyDeltaText(
              (result.freedomNumber ?? 0) - (scenario.freedomNumber ?? 0),
              "lower",
            )}
          />
          <Stat
            label="Projected freedom"
            value={
              scenario.projectedFreedom !== null
                ? scenario.projectedFreedom.monthsToFreedom === 0
                  ? "Already covered"
                  : `Around age ${Math.round(scenario.projectedFreedom.ageAtFreedom)}`
                : "Not by age 100"
            }
            detail={
              isReset
                ? "Same as your result"
                : formatMonthsEarlierA(monthsEarlier)
            }
          />
          <Stat
            label="Wealth gap"
            value={
              scenario.wealthGap !== null
                ? formatSgd(scenario.wealthGap)
                : "Not calculable"
            }
            detail={moneyDeltaText(
              (result.wealthGap ?? 0) - (scenario.wealthGap ?? 0),
              "smaller",
            )}
          />
        </>
      }
      actions={actions}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Full Freedom Score                                                  */
/* ------------------------------------------------------------------ */

export function FullResultInsightsA({
  inputs,
  result,
}: {
  inputs: FreedomScoreV2Inputs;
  result: FreedomScoreV2Result;
}) {
  const [deltas, setDeltas] = useState<FullWhatIfA>(FULL_WHAT_IF_ZERO_A);
  const uid = useId();
  const levers = useMemo(() => fullLeversA(inputs, result), [inputs, result]);
  const sensitivity = useMemo(
    () => fullReturnSensitivityA(inputs, result),
    [inputs, result],
  );
  const actions = useMemo(() => fullRankedActionsA(levers), [levers]);
  const isReset =
    deltas.extraMonthlySaving === 0 &&
    deltas.monthlySpendingCut === 0 &&
    deltas.returnDeltaPp === 0;
  const deferredDeltas = useDeferredValue(deltas);
  const scenario = useMemo(
    () =>
      isReset ? result : fullWhatIfResultA(inputs, result, deferredDeltas),
    [inputs, result, deferredDeltas, isReset],
  );
  const spendMax =
    inputs.annualRetirementExpenses !== null
      ? Math.min(
          2000,
          Math.floor(
            Math.max(0, inputs.annualRetirementExpenses / 12 - 1) / 50,
          ) * 50,
        )
      : 0;
  const baseAge = result.projectedFreedomAge.age;
  const scenAge = scenario?.projectedFreedomAge.age ?? null;
  const monthsEarlier =
    baseAge !== null && scenAge !== null ? (baseAge - scenAge) * 12 : null;
  const baseGap =
    result.freedomNumber.value !== null &&
    result.accessibleInvestableAssets !== null
      ? Math.max(
          0,
          result.freedomNumber.value - result.accessibleInvestableAssets,
        )
      : null;
  const scenGap =
    scenario !== null &&
    scenario.freedomNumber.value !== null &&
    scenario.accessibleInvestableAssets !== null
      ? Math.max(
          0,
          scenario.freedomNumber.value - scenario.accessibleInvestableAssets,
        )
      : null;

  return (
    <InsightsShell
      headline={topLeverHeadlineA(levers)}
      sensitivity={sensitivity}
      whatIfTitle="Try it: what if you changed one thing?"
      isReset={isReset}
      onReset={() => setDeltas(FULL_WHAT_IF_ZERO_A)}
      footnote={`Illustrative only, under your other assumptions — not a forecast and not advice. Your Freedom Score stays ${result.score.total} / 100 on your base figures; these sliders move the projected Freedom Age and Freedom Number only.`}
      sliders={
        <>
          <WhatIfSlider
            id={`${uid}-save`}
            label="Invest more each month"
            valueText={`+${formatSgd(deltas.extraMonthlySaving)}/mo`}
            min={0}
            max={2000}
            step={50}
            value={deltas.extraMonthlySaving}
            onChange={(value) =>
              setDeltas((d) => ({ ...d, extraMonthlySaving: value }))
            }
          />
          {spendMax >= 50 && (
            <WhatIfSlider
              id={`${uid}-spend`}
              label="Spend less in retirement"
              valueText={`−${formatSgd(deltas.monthlySpendingCut)}/mo`}
              min={0}
              max={spendMax}
              step={50}
              value={Math.min(deltas.monthlySpendingCut, spendMax)}
              onChange={(value) =>
                setDeltas((d) => ({ ...d, monthlySpendingCut: value }))
              }
            />
          )}
          {inputs.realReturnBeforeFreedom !== null && (
            <WhatIfSlider
              id={`${uid}-return`}
              label="Real-return assumption (sensitivity)"
              valueText={`+${deltas.returnDeltaPp.toFixed(2)} pp`}
              min={0}
              max={2}
              step={0.25}
              value={deltas.returnDeltaPp}
              onChange={(value) =>
                setDeltas((d) => ({ ...d, returnDeltaPp: value }))
              }
            />
          )}
        </>
      }
      stats={
        <>
          <Stat
            label="Projected Freedom Age"
            value={scenAge !== null ? `Age ${scenAge}` : "Not yet projected"}
            detail={
              isReset
                ? "Same as your result"
                : formatMonthsEarlierA(monthsEarlier)
            }
          />
          <Stat
            label="Freedom Number"
            value={
              scenario?.freedomNumber.value != null
                ? formatSgd(scenario.freedomNumber.value)
                : "Not set yet"
            }
            detail={moneyDeltaText(
              (result.freedomNumber.value ?? 0) -
                (scenario?.freedomNumber.value ?? 0),
              "lower",
            )}
          />
          <Stat
            label="Freedom Gap"
            value={scenGap !== null ? formatSgd(scenGap) : "Not calculable yet"}
            detail={
              baseGap !== null && scenGap !== null
                ? moneyDeltaText(baseGap - scenGap, "smaller")
                : "Add the missing figures to compare"
            }
          />
        </>
      }
      actions={actions}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Freedom Footprint (Blueprint)                                       */
/* ------------------------------------------------------------------ */

export function BlueprintResultInsightsA({
  inputs,
  result,
}: {
  inputs: BlueprintInputs;
  result: BlueprintResult;
}) {
  const [deltas, setDeltas] = useState<BlueprintWhatIfA>(
    BLUEPRINT_WHAT_IF_ZERO_A,
  );
  const uid = useId();
  // Deferred: the Accelerator is four full engine runs, and the
  // review screen recomputes on every assumption keystroke — the
  // lever panel catches up a frame later instead of blocking typing.
  const deferredInputs = useDeferredValue(inputs);
  const levers = useMemo(
    () => blueprintLeversA(deferredInputs),
    [deferredInputs],
  );
  const actions = useMemo(() => blueprintRankedActionsA(levers), [levers]);
  const isReset =
    deltas.extraMonthlySaving === 0 &&
    deltas.monthlySpendingCut === 0 &&
    deltas.targetAgeShiftYears === 0;
  const deferredDeltas = useDeferredValue(deltas);
  const scenario = useMemo(
    () =>
      isReset ? result : blueprintWhatIfResultA(inputs, deferredDeltas),
    [inputs, deferredDeltas, isReset, result],
  );
  const discretionary = inputs.expenses.reduce(
    (sum, line) =>
      sum + Math.max(0, line.monthlyDesired - line.monthlyEssential),
    0,
  );
  const spendMax = Math.min(2000, Math.floor(discretionary / 50) * 50);
  const ageShiftMin = Math.max(-5, clampBlueprintAgeShiftA(inputs, -5));
  const ageShiftMax = Math.min(5, clampBlueprintAgeShiftA(inputs, 5));
  const baseTargetAge = inputs.persons[0]?.targetFreedomAge ?? 0;
  const monthsEarlier =
    result.freedomMonthsFromAsOf !== null &&
    scenario?.freedomMonthsFromAsOf != null
      ? result.freedomMonthsFromAsOf - scenario.freedomMonthsFromAsOf
      : null;

  if (levers.length === 0) return null;

  return (
    <InsightsShell
      headline={topLeverHeadlineA(levers)}
      sensitivity={null}
      whatIfTitle="Try it: what if you changed one thing?"
      isReset={isReset}
      onReset={() => setDeltas(BLUEPRINT_WHAT_IF_ZERO_A)}
      footnote="Illustrative projections from your own inputs and assumptions — general educational information, not personalised advice. Your plan above does not change; this explores copies of your figures on this device."
      sliders={
        <>
          <WhatIfSlider
            id={`${uid}-save`}
            label="Invest more each month"
            valueText={`+${formatSgd(deltas.extraMonthlySaving)}/mo`}
            min={0}
            max={2000}
            step={50}
            value={deltas.extraMonthlySaving}
            onChange={(value) =>
              setDeltas((d) => ({ ...d, extraMonthlySaving: value }))
            }
          />
          {spendMax >= 50 && (
            <WhatIfSlider
              id={`${uid}-spend`}
              label="Spend less (desired spending)"
              valueText={`−${formatSgd(deltas.monthlySpendingCut)}/mo`}
              min={0}
              max={spendMax}
              step={50}
              value={Math.min(deltas.monthlySpendingCut, spendMax)}
              onChange={(value) =>
                setDeltas((d) => ({ ...d, monthlySpendingCut: value }))
              }
            />
          )}
          {ageShiftMax > ageShiftMin && (
            <WhatIfSlider
              id={`${uid}-age`}
              label="Target freedom age"
              valueText={`Age ${baseTargetAge + deltas.targetAgeShiftYears}`}
              min={ageShiftMin}
              max={ageShiftMax}
              step={1}
              value={deltas.targetAgeShiftYears}
              onChange={(value) =>
                setDeltas((d) => ({ ...d, targetAgeShiftYears: value }))
              }
            />
          )}
        </>
      }
      stats={
        <>
          <Stat
            label="Freedom Date"
            value={scenario?.freedomDateLabel ?? "Not calculable"}
            detail={
              isReset
                ? "Same as your plan"
                : formatMonthsEarlierA(monthsEarlier)
            }
          />
          <Stat
            label="Footprint score"
            value={
              scenario !== null ? `${scenario.score.total} / 100` : "—"
            }
            detail={
              scenario !== null && scenario.score.total !== result.score.total
                ? `${scenario.score.total > result.score.total ? "+" : ""}${scenario.score.total - result.score.total} vs your plan, under this scenario`
                : "Same as your plan"
            }
          />
          <Stat
            label="FI target — desired"
            value={
              scenario !== null ? formatSgd(scenario.fiTargetDesired) : "—"
            }
            detail={moneyDeltaText(
              result.fiTargetDesired - (scenario?.fiTargetDesired ?? 0),
              "lower",
            )}
          />
        </>
      }
      actions={actions}
    />
  );
}
