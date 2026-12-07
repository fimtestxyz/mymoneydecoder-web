"use client";

import { useState } from "react";
import {
  DIRECTION_LABELS,
  KIND_DEFAULT_AMOUNTS,
  KIND_DEFAULT_DIRECTIONS,
  SCENARIO_KIND_LABELS,
  SCENARIO_KIND_UNITS,
  capitalFundingGap,
  compareFiProfiles,
  fiChangeSummary,
  freedomAgeRangeText,
  freedomAgeText,
  scenarioLabel,
  type ScenarioAdjustment,
  type ScenarioAdjustmentKind,
} from "@/lib/freedom-score-scenarios";
import {
  FI_CLASSIFICATION_LABELS,
  type FiClassificationStatus,
  type FreedomScoreV2Inputs,
  type FreedomScoreV2Result,
} from "@/lib/freedom-score-v2";
import { formatSgd } from "@/lib/freedom-number";
import ScenarioComparisonChart, {
  type ScenarioChartColumn,
} from "./ScenarioComparisonChart";

/**
 * Scenario comparison (WP3, spec 3.9 + chart 5 of spec 3.8).
 *
 * Base Case vs Scenario A vs Scenario B, computed by running the
 * engine three times from the same base inputs — the scenario columns
 * are what-if illustrations, never predictions, never advice, and
 * never a new score. Changing a scenario never changes the base
 * figures; the Base column is the same result shown elsewhere on
 * this page.
 *
 * Status badge colours are a local copy of the WP1 palette
 * (FiProfileSection.tsx): emerald for Achieved, gold for In
 * Progress, sage for the rest. WP3 branches from main, where
 * FiProfileSection does not exist yet — on the rebase onto WP1,
 * reuse FiProfileSection's STATUS_BADGE instead of this duplicate.
 */
const STATUS_BADGE: Record<FiClassificationStatus, string> = {
  achieved: "bg-emerald/10 text-emerald",
  "in-progress": "bg-gold/20 text-navy",
  "not-yet-achieved": "bg-sage/60 text-navy",
  "insufficient-information": "bg-sage/60 text-slate",
};

function formatCoverage(ratio: number | null | undefined): string {
  if (ratio === null || ratio === undefined || !Number.isFinite(ratio))
    return "—";
  return `${Math.round(ratio * 100)}%`;
}

const cardInputClass =
  "w-full rounded-lg border border-sage bg-white px-3 py-2.5 text-base text-navy focus:border-emerald focus:outline-none";

function clampHint(kind: ScenarioAdjustmentKind): string {
  return kind === "real-return"
    ? "Capped at the edge of the plausible range — the figure you asked for was outside it."
    : "Capped at the lowest meaningful value — the figure you asked for would go below zero.";
}

function ScenarioCard({
  name,
  adjustment,
  onChange,
  clamped,
  baseInputs,
  baseResult,
  idPrefix,
}: {
  name: string;
  adjustment: ScenarioAdjustment;
  onChange: (a: ScenarioAdjustment) => void;
  clamped: boolean;
  baseInputs: FreedomScoreV2Inputs;
  baseResult: FreedomScoreV2Result;
  idPrefix: string;
}) {
  // Free-typing state for the magnitude: the parent only hears about
  // a value on blur (or Enter), so clearing the field to type a new
  // number never snaps back mid-keystroke. An invalid value reverts
  // to the last committed one.
  const [amountText, setAmountText] = useState(String(adjustment.amount));

  const commitAmount = () => {
    const parsed = parseFloat(amountText);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onChange({ ...adjustment, amount: parsed });
      setAmountText(String(parsed));
    } else {
      setAmountText(String(adjustment.amount));
    }
  };

  const step =
    adjustment.kind === "real-return"
      ? 0.5
      : adjustment.kind === "target-age"
        ? 1
        : 50;

  return (
    <div className="rounded-lg border border-sage/60 p-4">
      <p className="font-display text-base font-bold text-navy">{name}</p>
      <label
        htmlFor={`${idPrefix}-kind`}
        className="mt-3 block text-sm font-bold text-navy"
      >
        What changes
      </label>
      <select
        id={`${idPrefix}-kind`}
        value={adjustment.kind}
        onChange={(e) => {
          const kind = e.target.value as ScenarioAdjustmentKind;
          onChange({
            kind,
            direction: KIND_DEFAULT_DIRECTIONS[kind],
            amount: KIND_DEFAULT_AMOUNTS[kind],
          });
        }}
        className={`mt-1 ${cardInputClass}`}
      >
        {(
          Object.keys(SCENARIO_KIND_LABELS) as ScenarioAdjustmentKind[]
        ).map((kind) => (
          <option key={kind} value={kind}>
            {SCENARIO_KIND_LABELS[kind]}
          </option>
        ))}
      </select>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-direction`}
            className="block text-sm font-bold text-navy"
          >
            Direction
          </label>
          <select
            id={`${idPrefix}-direction`}
            value={adjustment.direction}
            onChange={(e) =>
              onChange({
                ...adjustment,
                direction: e.target.value as "up" | "down",
              })
            }
            className={`mt-1 ${cardInputClass}`}
          >
            <option value="up">{DIRECTION_LABELS[adjustment.kind].up}</option>
            <option value="down">
              {DIRECTION_LABELS[adjustment.kind].down}
            </option>
          </select>
        </div>
        <div>
          <label
            htmlFor={`${idPrefix}-amount`}
            className="block text-sm font-bold text-navy"
          >
            {SCENARIO_KIND_UNITS[adjustment.kind] === "years"
              ? "Years"
              : SCENARIO_KIND_UNITS[adjustment.kind] === "percentage points"
                ? "Percentage points"
                : SCENARIO_KIND_UNITS[adjustment.kind]}
          </label>
          <input
            id={`${idPrefix}-amount`}
            type="number"
            inputMode="decimal"
            min="0"
            step={step}
            value={amountText}
            onChange={(e) => setAmountText(e.target.value)}
            onBlur={commitAmount}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className={`mt-1 ${cardInputClass}`}
          />
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate">
        Assumes{" "}
        {(() => {
          const label = scenarioLabel(adjustment, baseInputs, baseResult);
          return label.charAt(0).toLowerCase() + label.slice(1);
        })()}
        .
      </p>
      {clamped && (
        <p className="mt-1 text-sm leading-relaxed text-slate">
          {clampHint(adjustment.kind)}
        </p>
      )}
    </div>
  );
}

export default function ScenarioComparison({
  baseResult,
  scenarioAResult,
  scenarioBResult,
  baseInputs,
  scenarioA,
  scenarioB,
  onScenarioAChange,
  onScenarioBChange,
  scenarioAClamped,
  scenarioBClamped,
}: {
  baseResult: FreedomScoreV2Result;
  scenarioAResult: FreedomScoreV2Result | null;
  scenarioBResult: FreedomScoreV2Result | null;
  baseInputs: FreedomScoreV2Inputs;
  scenarioA: ScenarioAdjustment;
  scenarioB: ScenarioAdjustment;
  onScenarioAChange: (a: ScenarioAdjustment) => void;
  onScenarioBChange: (a: ScenarioAdjustment) => void;
  scenarioAClamped: boolean;
  scenarioBClamped: boolean;
}) {
  const baseGap = capitalFundingGap(baseResult);

  const column = (
    result: FreedomScoreV2Result | null,
  ): { gap: number | null; freedomNumber: number | null } => ({
    gap: result === null ? null : capitalFundingGap(result),
    freedomNumber: result?.freedomNumber.value ?? null,
  });
  const colA = column(scenarioAResult);
  const colB = column(scenarioBResult);

  const changesA =
    scenarioAResult === null
      ? null
      : compareFiProfiles(baseResult.fiProfile, scenarioAResult.fiProfile);
  const changesB =
    scenarioBResult === null
      ? null
      : compareFiProfiles(baseResult.fiProfile, scenarioBResult.fiProfile);

  const chartColumns: ScenarioChartColumn[] = [
    {
      label: "Base Case",
      series: baseResult.projectedWealthSeries,
      freedomNumber: baseResult.freedomNumber.value,
      freedomAge: baseResult.projectedFreedomAge.age,
    },
    {
      label: "Scenario A",
      series: scenarioAResult?.projectedWealthSeries ?? [],
      freedomNumber: scenarioAResult?.freedomNumber.value ?? null,
      freedomAge: scenarioAResult?.projectedFreedomAge.age ?? null,
    },
    {
      label: "Scenario B",
      series: scenarioBResult?.projectedWealthSeries ?? [],
      freedomNumber: scenarioBResult?.freedomNumber.value ?? null,
      freedomAge: scenarioBResult?.projectedFreedomAge.age ?? null,
    },
  ];

  const ageCell = (result: FreedomScoreV2Result | null, isBase: boolean) => {
    if (result === null) return "Not calculable yet";
    const text = freedomAgeText(result.projectedFreedomAge);
    if (!isBase) return text;
    const range = freedomAgeRangeText(result);
    return range === null
      ? text
      : `${text} · ${range} at ±1pp real return`;
  };

  const gapCell = (
    gap: number | null,
    freedomNumber: number | null,
    result: FreedomScoreV2Result | null,
  ) => {
    if (result === null) return "Not calculable yet";
    if (gap === null) return "Not calculable yet";
    const main = gap <= 0 ? "Covered" : `${formatSgd(gap)} to go`;
    return freedomNumber === null
      ? main
      : `${main} · Freedom Number ${formatSgd(freedomNumber)}`;
  };

  return (
    <section
      aria-labelledby="scenario-comparison-heading"
      className="mt-4 rounded-xl border border-sage bg-white px-5 py-4"
    >
      <h3
        id="scenario-comparison-heading"
        className="font-display text-lg font-bold text-navy"
      >
        Compare scenarios — Base Case vs Scenario A vs Scenario B
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-slate">
        What-if illustrations computed from your own figures — not
        predictions, not advice, and not a new score. Changing a
        scenario never changes your base figures.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ScenarioCard
          key={`scenario-a-${scenarioA.kind}`}
          name="Scenario A"
          adjustment={scenarioA}
          onChange={onScenarioAChange}
          clamped={scenarioAClamped}
          baseInputs={baseInputs}
          baseResult={baseResult}
          idPrefix="scenario-a"
        />
        <ScenarioCard
          key={`scenario-b-${scenarioB.kind}`}
          name="Scenario B"
          adjustment={scenarioB}
          onChange={onScenarioBChange}
          clamped={scenarioBClamped}
          baseInputs={baseInputs}
          baseResult={baseResult}
          idPrefix="scenario-b"
        />
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-sage text-left">
              <th scope="col" className="py-2 pr-3 font-display text-navy">
                <span className="sr-only">Measure</span>
              </th>
              <th scope="col" className="py-2 pr-3 font-display text-navy">
                Base Case
              </th>
              <th scope="col" className="py-2 pr-3 font-display text-navy">
                Scenario A
                <span className="block text-xs font-normal text-slate">
                  {scenarioLabel(scenarioA, baseInputs, baseResult)}
                </span>
              </th>
              <th scope="col" className="py-2 font-display text-navy">
                Scenario B
                <span className="block text-xs font-normal text-slate">
                  {scenarioLabel(scenarioB, baseInputs, baseResult)}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-sage/60 align-top">
              <th
                scope="row"
                className="py-3 pr-3 text-left font-bold text-navy"
              >
                Projected Freedom Age
              </th>
              <td className="py-3 pr-3 text-slate">
                {ageCell(baseResult, true)}
              </td>
              <td className="py-3 pr-3 text-slate">
                {ageCell(scenarioAResult, false)}
              </td>
              <td className="py-3 text-slate">
                {ageCell(scenarioBResult, false)}
              </td>
            </tr>
            <tr className="border-b border-sage/60 align-top">
              <th
                scope="row"
                className="py-3 pr-3 text-left font-bold text-navy"
              >
                Capital funding gap
              </th>
              <td className="py-3 pr-3 text-slate">
                {gapCell(baseGap, baseResult.freedomNumber.value, baseResult)}
              </td>
              <td className="py-3 pr-3 text-slate">
                {gapCell(colA.gap, colA.freedomNumber, scenarioAResult)}
              </td>
              <td className="py-3 text-slate">
                {gapCell(colB.gap, colB.freedomNumber, scenarioBResult)}
              </td>
            </tr>
            <tr className="align-top">
              <th
                scope="row"
                className="py-3 pr-3 text-left font-bold text-navy"
              >
                Passive income coverage
              </th>
              <td className="py-3 pr-3 text-slate">
                {formatCoverage(baseResult.lifestyleCoverage)} of retirement
                spending
              </td>
              <td className="py-3 pr-3 text-slate">
                {scenarioAResult === null
                  ? "Not calculable yet"
                  : `${formatCoverage(scenarioAResult.lifestyleCoverage)} of retirement spending`}
              </td>
              <td className="py-3 text-slate">
                {scenarioBResult === null
                  ? "Not calculable yet"
                  : `${formatCoverage(scenarioBResult.lifestyleCoverage)} of retirement spending`}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-display text-base font-bold text-navy">
        Financial independence classifications
      </h4>
      {changesA !== null && (
        <p className="mt-1 text-sm leading-relaxed text-slate">
          {fiChangeSummary(changesA, "Scenario A")}
        </p>
      )}
      {changesB !== null && (
        <p className="mt-1 text-sm leading-relaxed text-slate">
          {fiChangeSummary(changesB, "Scenario B")}
        </p>
      )}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-sage text-left">
              <th scope="col" className="py-2 pr-3 font-display text-navy">
                <span className="sr-only">Classification</span>
              </th>
              <th scope="col" className="py-2 pr-3 font-display text-navy">
                Base Case
              </th>
              <th scope="col" className="py-2 pr-3 font-display text-navy">
                Scenario A
              </th>
              <th scope="col" className="py-2 font-display text-navy">
                Scenario B
              </th>
            </tr>
          </thead>
          <tbody>
            {baseResult.fiProfile.classifications.map((c) => {
              const a = changesA?.find((x) => x.id === c.id);
              const b = changesB?.find((x) => x.id === c.id);
              return (
                <tr key={c.id} className="border-b border-sage/60 last:border-0">
                  <th
                    scope="row"
                    className="py-2 pr-3 text-left font-bold text-navy"
                  >
                    {c.label}
                  </th>
                  <td className="py-2 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_BADGE[c.status]}`}
                    >
                      {FI_CLASSIFICATION_LABELS[c.status]}
                    </span>
                  </td>
                  <td className="py-2 pr-3">
                    {a === undefined ? (
                      <span className="text-slate">Not calculable yet</span>
                    ) : (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_BADGE[a.scenarioStatus]}`}
                      >
                        {FI_CLASSIFICATION_LABELS[a.scenarioStatus]}
                      </span>
                    )}
                  </td>
                  <td className="py-2">
                    {b === undefined ? (
                      <span className="text-slate">Not calculable yet</span>
                    ) : (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_BADGE[b.scenarioStatus]}`}
                      >
                        {FI_CLASSIFICATION_LABELS[b.scenarioStatus]}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <details className="mt-4 rounded-lg border border-sage/60 px-4 py-3">
        <summary className="cursor-pointer font-display text-base font-bold text-navy">
          See the projections chart
        </summary>
        <ScenarioComparisonChart
          columns={chartColumns}
          currentAge={baseInputs.currentAge}
          longevityAge={baseInputs.longevityAge}
        />
      </details>

      <p className="mt-4 text-sm leading-relaxed text-slate">
        These are educational observations about the figures — not
        recommendations to buy any product.
      </p>
      <p className="mt-1 text-sm leading-relaxed text-slate">
        To make a scenario your plan, change the figures in the step it
        comes from.
      </p>
    </section>
  );
}
