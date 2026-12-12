/**
 * Scenario comparison (WP3, spec 3.9 + chart 5 of spec 3.8) — pure
 * functions, no React, no engine changes.
 *
 * The engine already computes a complete FreedomScoreV2Result from
 * any FreedomScoreV2Inputs, so a scenario is just the base inputs
 * with one adjustment applied to a COPY. The component runs
 * calculateFreedomScoreV2 three times (Base + A + B) and renders the
 * three results side by side. Base inputs are never overwritten by
 * construction — `form` is never written by scenario code.
 *
 * Scenarios are what-if illustrations computed from the user's own
 * figures — never predictions, never advice, never a new score. The
 * engine's own rule (Decision 12) holds: scenarios affect the
 * projected Freedom Age only; the score always stays on base
 * assumptions, so no scenario score is shown anywhere.
 *
 * "Reduce working hours" is deliberately NOT an adjustment kind: the
 * projected-age simulation derives its contribution from the monthly
 * investment contribution (or the derived annual net investment) and
 * never reads the working-arrangement scenario incomes, so a
 * working-hours change would move none of the four comparison
 * measures and the column would look broken. Working-arrangement
 * what-ifs stay in the existing flexibility table. The spec lists
 * "reduce working hours" as a *potential* scenario, not a mandatory
 * one, so this is spec-compliant.
 *
 * Two deliberate deviations from the WP3 build plan, found by
 * running the numbers on the canonical demo (Scenario C, age 50,
 * target 55):
 * 1. The plan's contribution override ("monthlyInvestmentContribution
 *    + S$/month, null -> 0 first") is wrong when the user never
 *    entered a contribution: the engine then assumes they invest
 *    their whole surplus (S$247,000 a year for Scenario C), so
 *    setting the contribution to S$500 a month would make "invest
 *    S$500 more" look two years WORSE (projected age 51 -> 53). The
 *    override instead adds to the contribution the simulation
 *    actually assumes — the explicit monthly figure, or the derived
 *    annual net investment from the base result — so "more" always
 *    means more.
 * 2. The plan's default Scenario A (retire 5 years earlier) is
 *    invalid for the demo: 55 - 5 = 50 is not after the current age
 *    of 50, so the column would render "Not calculable yet". The
 *    default is 4 years earlier instead — the largest round number
 *    that stays valid on the demo and still moves Coast FI visibly.
 */
import {
  calculateFreedomScoreV2,
  FI_CLASSIFICATION_LABELS,
  sustainablePassiveIncomeV2,
  validateFreedomScoreV2Inputs,
  type FiClassification,
  type FiClassificationStatus,
  type FiProfile,
  type FreedomScoreV2Inputs,
  type FreedomScoreV2Result,
  type ProjectedFreedomAgeV2,
} from "./freedom-score-v2";
import { formatSgd } from "./freedom-number";

/** The five adjustments a scenario can make (spec 3.9). */
export type ScenarioAdjustmentKind =
  | "target-age"
  | "contribution"
  | "passive-income"
  | "retirement-spending"
  | "real-return";

/** One scenario adjustment: a kind, a direction, and a magnitude. */
export interface ScenarioAdjustment {
  kind: ScenarioAdjustmentKind;
  /** "up" raises the lever, "down" lowers it — the plain-words label
   *  for each direction depends on the kind (DIRECTION_LABELS). */
  direction: "up" | "down";
  /** Magnitude in the kind's unit (SCENARIO_KIND_UNITS): years,
   *  S$/month, S$/year, S$/year, percentage points. */
  amount: number;
}

/** Defaults: A = retire 4 years earlier; B = S$500 more a month.
 *  (The build plan said 5 years for A; 5 is invalid for the
 *  canonical demo — 55 - 5 = 50 is not after the current age of 50
 *  — so the default is 4, which stays valid and still moves Coast FI
 *  visibly on the demo.) */
export const DEFAULT_SCENARIO_A: ScenarioAdjustment = {
  kind: "target-age",
  direction: "down",
  amount: 4,
};
export const DEFAULT_SCENARIO_B: ScenarioAdjustment = {
  kind: "contribution",
  direction: "up",
  amount: 500,
};

/** Default magnitude when the user picks a new adjustment kind. */
export const KIND_DEFAULT_AMOUNTS: Record<ScenarioAdjustmentKind, number> = {
  "target-age": 5,
  contribution: 500,
  "passive-income": 12_000,
  "retirement-spending": 12_000,
  "real-return": 1,
};

/** Default direction when the user picks a new adjustment kind. */
export const KIND_DEFAULT_DIRECTIONS: Record<
  ScenarioAdjustmentKind,
  "up" | "down"
> = {
  "target-age": "down",
  contribution: "up",
  "passive-income": "up",
  "retirement-spending": "down",
  "real-return": "up",
};

export const SCENARIO_KIND_LABELS: Record<ScenarioAdjustmentKind, string> = {
  "target-age": "Retire earlier or later",
  contribution: "Change monthly savings",
  "passive-income": "Change passive income",
  "retirement-spending": "Change retirement spending",
  "real-return": "Change investment return",
};

export const SCENARIO_KIND_UNITS: Record<ScenarioAdjustmentKind, string> = {
  "target-age": "years",
  contribution: "S$ a month",
  "passive-income": "S$ a year",
  "retirement-spending": "S$ a year",
  "real-return": "percentage points",
};

/** Plain-words direction labels per kind. */
export const DIRECTION_LABELS: Record<
  ScenarioAdjustmentKind,
  { up: string; down: string }
> = {
  "target-age": { up: "Later", down: "Earlier" },
  contribution: { up: "More", down: "Less" },
  "passive-income": { up: "More", down: "Less" },
  "retirement-spending": { up: "More", down: "Less" },
  "real-return": { up: "Higher", down: "Lower" },
};

/** Real-return clamp band — inside the validator's −10%…+25% band. */
export const REAL_RETURN_MIN = -0.05;
export const REAL_RETURN_MAX = 0.15;

export interface AppliedScenarioAdjustment {
  /** A copy of the base inputs with the adjustment applied — the base
   *  object is never mutated. */
  inputs: FreedomScoreV2Inputs;
  /** True when a floor/cap changed the figure the user asked for —
   *  the UI shows a hint naming it. */
  clamped: boolean;
  /** False when the adjustment cannot be applied at all because the
   *  base figure it changes was never provided (real return or
   *  retirement spending with a null base) — the column then renders
   *  "Not calculable yet" instead of silently showing the base
   *  result unchanged. */
  applicable: boolean;
}

function trimNumber(value: number): string {
  return String(Number(value.toFixed(2)));
}

/**
 * The monthly contribution the simulation actually assumes for the
 * base inputs: the explicit monthly figure when the user provided
 * one (an explicit 0 means "investing nothing" and wins), otherwise
 * the derived annual net investment from the base result — the exact
 * fallback the simulation uses (see the projected-age assumptions on
 * the base result). Null when neither exists, i.e. no investing is
 * assumed at all.
 */
export function effectiveMonthlyContribution(
  base: FreedomScoreV2Inputs,
  baseResult: FreedomScoreV2Result | null,
): number {
  if (
    base.monthlyInvestmentContribution !== null &&
    base.monthlyInvestmentContribution !== undefined
  )
    return base.monthlyInvestmentContribution;
  const atStart =
    baseResult?.projectedFreedomAge.assumptions.annualNetInvestmentAtStart ??
    null;
  if (atStart === null) return 0;
  return atStart / 12;
}

/**
 * Apply one adjustment to a COPY of the base inputs. Never mutates
 * the base object. The base result is needed only for the
 * contribution kind, to know what the simulation currently assumes
 * (see effectiveMonthlyContribution). Bounds are handled honestly,
 * not silently:
 * - Target age is never clamped — an age at or before the current
 *   age (or past 100) is rejected by the validator, and the column
 *   then renders "Not calculable yet".
 * - Contribution floors at 0 and reports `clamped` so the UI can say
 *   so. Passive income: the delta applies against TOTAL sustainable
 *   passive income (dividends, interest, net rent, other recurring),
 *   not just the other-recurring bucket — "S$12,000 less passive
 *   income" must still bite when the passive income sits in
 *   dividends or rent. The adjustment is carried as an internal
 *   offset in otherRecurringPassiveIncome, which may therefore go
 *   negative (the engine accepts it as a net figure); the total
 *   floors at 0 and `clamped` reports when the requested reduction
 *   exceeded the total available.
 * - Retirement spending is never clamped either: a result of 0 or
 *   less has no meaningful Freedom Number, and recomputeFromInputs
 *   returns null for it.
 * - Real return clamps to the −5pp…+15pp band and reports `clamped`.
 */
export function applyScenarioAdjustment(
  base: FreedomScoreV2Inputs,
  adjustment: ScenarioAdjustment,
  baseResult: FreedomScoreV2Result | null = null,
): AppliedScenarioAdjustment {
  const amount = Number.isFinite(adjustment.amount)
    ? Math.max(0, adjustment.amount)
    : 0;
  switch (adjustment.kind) {
    case "target-age": {
      const targetFreedomAge = Math.round(
        base.targetFreedomAge +
          (adjustment.direction === "up" ? amount : -amount),
      );
      return {
        inputs: { ...base, targetFreedomAge },
        clamped: false,
        applicable: true,
      };
    }
    case "contribution": {
      // "S$500 more a month" means more than the simulation currently
      // assumes — the explicit figure, or the derived surplus — never
      // a replacement of the surplus with the bare amount.
      const current = effectiveMonthlyContribution(base, baseResult);
      const raw =
        current + (adjustment.direction === "up" ? amount : -amount);
      const value = Math.max(0, raw);
      return {
        inputs: { ...base, monthlyInvestmentContribution: value },
        clamped: raw < 0,
        applicable: true,
      };
    }
    case "passive-income": {
      const other = base.otherRecurringPassiveIncome ?? 0;
      if (adjustment.direction === "up") {
        return {
          inputs: { ...base, otherRecurringPassiveIncome: other + amount },
          clamped: false,
          applicable: true,
        };
      }
      // Less passive income: reduce the TOTAL sustainable passive
      // income, wherever it sits, via an offset in the
      // other-recurring bucket (which may go negative internally).
      const totalPassive =
        baseResult?.passiveIncome.sustainablePassiveIncome ??
        sustainablePassiveIncomeV2(base) ??
        0;
      const reduction = Math.min(amount, Math.max(totalPassive, 0));
      return {
        inputs: {
          ...base,
          otherRecurringPassiveIncome: other - reduction,
        },
        clamped: reduction < amount,
        applicable: true,
      };
    }
    case "retirement-spending": {
      if (base.annualRetirementExpenses === null)
        return { inputs: { ...base }, clamped: false, applicable: false };
      const value =
        base.annualRetirementExpenses +
        (adjustment.direction === "up" ? amount : -amount);
      return {
        inputs: { ...base, annualRetirementExpenses: value },
        clamped: false,
        applicable: true,
      };
    }
    case "real-return": {
      if (base.realReturnBeforeFreedom === null)
        return { inputs: { ...base }, clamped: false, applicable: false };
      const raw =
        base.realReturnBeforeFreedom +
        (adjustment.direction === "up" ? amount / 100 : -amount / 100);
      const value = Math.min(
        REAL_RETURN_MAX,
        Math.max(REAL_RETURN_MIN, raw),
      );
      return {
        inputs: { ...base, realReturnBeforeFreedom: value },
        clamped: value !== raw,
        applicable: true,
      };
    }
  }
}

/**
 * Recompute the engine from an already-overridden input set, using
 * the component's existing results-memo pattern: validate, then
 * try/catch, null on failure. A Freedom Number of 0 or less is
 * meaningless, so retirement spending at or below 0 is not
 * calculable here either — the validator allows a zero figure, so
 * this guard lives here, not in the engine.
 */
export function recomputeFromInputs(
  inputs: FreedomScoreV2Inputs,
): FreedomScoreV2Result | null {
  if (
    inputs.annualRetirementExpenses !== null &&
    inputs.annualRetirementExpenses <= 0
  )
    return null;
  if (validateFreedomScoreV2Inputs(inputs).length > 0) return null;
  try {
    return calculateFreedomScoreV2(inputs);
  } catch {
    return null;
  }
}

/** Apply an adjustment and recompute — the whole scenario in one call.
 *  Returns null when the adjustment cannot be applied (the base
 *  figure it changes was never provided) or the overridden inputs do
 *  not validate. The base result is passed through so the
 *  contribution kind knows what the simulation currently assumes. */
export function recomputeScenarioResult(
  baseInputs: FreedomScoreV2Inputs,
  adjustment: ScenarioAdjustment,
  baseResult: FreedomScoreV2Result | null = null,
): FreedomScoreV2Result | null {
  const applied = applyScenarioAdjustment(baseInputs, adjustment, baseResult);
  if (!applied.applicable) return null;
  return recomputeFromInputs(applied.inputs);
}

/** Capital funding gap: Freedom Number minus accessible assets, or
 *  null when either figure is missing. Negative means covered. */
export function capitalFundingGap(
  result: FreedomScoreV2Result,
): number | null {
  if (
    result.freedomNumber.value === null ||
    result.accessibleInvestableAssets === null
  )
    return null;
  return result.freedomNumber.value - result.accessibleInvestableAssets;
}

/**
 * The ±1pp Freedom Age range from the engine's freedomAgeScenarios
 * (conservative −1pp, optimistic +1pp), as "49–54", or null when the
 * range cannot be computed — including when both ends land on the
 * same year, which reads as a glitch ("51–51") rather than a range.
 * The labels are assumption sets, never probabilities — the UI keeps
 * that wording.
 */
export function freedomAgeRangeText(
  result: FreedomScoreV2Result,
): string | null {
  const conservative =
    result.freedomAgeScenarios.find((s) => s.id === "conservative")
      ?.projectedFreedomAge.age ?? null;
  const optimistic =
    result.freedomAgeScenarios.find((s) => s.id === "optimistic")
      ?.projectedFreedomAge.age ?? null;
  if (conservative === null || optimistic === null) return null;
  const low = Math.min(conservative, optimistic);
  const high = Math.max(conservative, optimistic);
  if (low === high) return null;
  return `${low}–${high}`;
}

/** Plain-words Projected Freedom Age, same wording as the existing
 *  Sensitivity table. */
export function freedomAgeText(age: ProjectedFreedomAgeV2): string {
  if (age.status === "already-covered")
    return age.age !== null ? `Already covered — age ${age.age}` : "Already covered";
  if (age.status === "projected" && age.age !== null)
    return `Age ${age.age}`;
  return "Not yet projected";
}

/**
 * The scenario's assumption in plain words, for the column header
 * and the scenario card — e.g. "Retire 4 years earlier — at age 51",
 * "S$500 more invested each month". The base result is needed only
 * for the contribution label, to know whether anything is invested
 * today at all.
 */
export function scenarioLabel(
  adjustment: ScenarioAdjustment,
  base: FreedomScoreV2Inputs,
  baseResult: FreedomScoreV2Result | null = null,
): string {
  const amount = Number.isFinite(adjustment.amount)
    ? Math.max(0, adjustment.amount)
    : 0;
  switch (adjustment.kind) {
    case "target-age": {
      const age = Math.round(
        base.targetFreedomAge +
          (adjustment.direction === "up" ? amount : -amount),
      );
      return adjustment.direction === "up"
        ? `Work ${trimNumber(amount)} years longer — retire at age ${age}`
        : `Retire ${trimNumber(amount)} years earlier — at age ${age}`;
    }
    case "contribution": {
      const baseValue = effectiveMonthlyContribution(base, baseResult);
      if (adjustment.direction === "up")
        return baseValue > 0
          ? `${formatSgd(amount)} more invested each month`
          : `Invest ${formatSgd(amount)} a month`;
      return `${formatSgd(amount)} less invested each month`;
    }
    case "passive-income": {
      const baseValue =
        baseResult?.passiveIncome.sustainablePassiveIncome ??
        sustainablePassiveIncomeV2(base) ??
        0;
      if (adjustment.direction === "up")
        return baseValue > 0
          ? `${formatSgd(amount)} a year more passive income`
          : `${formatSgd(amount)} a year of other recurring passive income`;
      return `${formatSgd(amount)} a year less passive income`;
    }
    case "retirement-spending":
      return adjustment.direction === "up"
        ? `Spend ${formatSgd(amount)} a year more in retirement`
        : `Spend ${formatSgd(amount)} a year less in retirement`;
    case "real-return":
      return adjustment.direction === "up"
        ? `Real return ${trimNumber(amount)}pp higher`
        : `Real return ${trimNumber(amount)}pp lower`;
  }
}

/** One classification's status in the base case vs a scenario. */
export interface FiProfileChange {
  id: FiClassification["id"];
  label: string;
  baseStatus: FiClassificationStatus;
  scenarioStatus: FiClassificationStatus;
  changed: boolean;
}

/** Compare the six FI classifications between two results. */
export function compareFiProfiles(
  base: FiProfile,
  scenario: FiProfile,
): FiProfileChange[] {
  return base.classifications.map((b) => {
    const s = scenario.classifications.find((c) => c.id === b.id);
    const scenarioStatus: FiClassificationStatus =
      s?.status ?? "insufficient-information";
    return {
      id: b.id,
      label: b.label,
      baseStatus: b.status,
      scenarioStatus,
      changed: b.status !== scenarioStatus,
    };
  });
}

/**
 * One summary line for the classification grid — "Scenario A moves
 * Coast FI from In Progress to Achieved", or "No classification
 * changes." when nothing moves.
 */
export function fiChangeSummary(
  changes: FiProfileChange[],
  scenarioName: string,
): string {
  const moved = changes.filter((c) => c.changed);
  if (moved.length === 0) return "No classification changes.";
  return (
    moved
      .map(
        (c) =>
          `${scenarioName} moves ${c.label} from ${FI_CLASSIFICATION_LABELS[c.baseStatus]} to ${FI_CLASSIFICATION_LABELS[c.scenarioStatus]}`,
      )
      .join("; ") + "."
  );
}
