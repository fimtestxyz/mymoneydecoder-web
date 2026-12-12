/**
 * Freedom Blueprint Score (PRD §4H).
 *
 * Four components, each scored 0-100 from a DOCUMENTED threshold
 * table (anchor points with linear interpolation between them — no
 * hidden magic numbers), then weighted:
 *
 * - FI progress: 40%
 * - Passive income coverage: 25%
 * - Financial resilience: 20%
 * - Financial trajectory: 15%
 *
 * Threshold tables (also in METHODOLOGY.md):
 *
 * FI progress (eligible assets / desired FI target):
 *   0.00 -> 0, 0.25 -> 25, 0.50 -> 50, 0.75 -> 75, 1.00 -> 100
 *   (i.e. the progress ratio as a percentage, capped at 100)
 *
 * Passive coverage (reliable annual passive income — actual plus
 * estimated, excluding future promises — / annual desired spending):
 *   0.00 -> 0, 0.25 -> 25, 0.50 -> 50, 0.75 -> 75, 1.00 -> 100
 *
 * Resilience (months of essential spending covered by cash + fixed
 * deposits):
 *   0 months -> 0, 3 -> 25, 6 -> 50, 9 -> 75, 12 -> 100
 *
 * Trajectory (projected freedom date vs target date):
 *   freedom on or before target -> 100
 *   freedom not reached -> 0
 *   otherwise linear: 100 * (1 - monthsLate / months from target to
 *   longevity), so halfway late scores 50 and freedom at longevity
 *   scores 0.
 *
 * This score is an educational MyMoneyDecoder indicator: it
 * summarises the user's own inputs and assumptions. It is independent
 * of the free calculator's five-dimension score, which is untouched.
 * It is arithmetic, not advice.
 */

export interface ScoreComponentResult {
  id: string;
  label: string;
  /** Weight in the total score, as a fraction (e.g. 0.4). */
  weight: number;
  /** Component score, 0-100. */
  score: number;
}

export interface BlueprintScore {
  /** Total score, 0-100, rounded. */
  total: number;
  components: ScoreComponentResult[];
  /** The lowest-scoring component. */
  weakest: ScoreComponentResult;
  /** Labelling required by PRD §4H wherever the score appears. */
  label: string;
}

export const BLUEPRINT_SCORE_LABEL =
  "Educational MyMoneyDecoder indicator — based on your stated inputs and assumptions, not personalised advice.";

export const SCORE_WEIGHTS = {
  fiProgress: 0.4,
  passiveCoverage: 0.25,
  resilience: 0.2,
  trajectory: 0.15,
} as const;

/** Anchor points [input value, score] for linear interpolation. */
export const FI_PROGRESS_ANCHORS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.25, 25],
  [0.5, 50],
  [0.75, 75],
  [1, 100],
];

export const PASSIVE_COVERAGE_ANCHORS: ReadonlyArray<
  readonly [number, number]
> = [
  [0, 0],
  [0.25, 25],
  [0.5, 50],
  [0.75, 75],
  [1, 100],
];

export const RESILIENCE_ANCHORS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [3, 25],
  [6, 50],
  [9, 75],
  [12, 100],
];

const clamp = (value: number, min: number, max: number): number =>
  // NaN sanitises to the floor — a score is never NaN. Infinity
  // clamps to the cap (essential spending 0 with cash held gives
  // unbounded emergency months, i.e. full resilience).
  Number.isNaN(value) ? min : Math.min(max, Math.max(min, value));

/** Linear interpolation between anchor points; clamps outside the table. */
export function scoreFromAnchors(
  value: number,
  anchors: ReadonlyArray<readonly [number, number]>,
): number {
  if (Number.isNaN(value)) return anchors[0][1];
  if (value <= anchors[0][0]) return anchors[0][1];
  const last = anchors[anchors.length - 1];
  if (value >= last[0]) return last[1];
  for (let i = 1; i < anchors.length; i += 1) {
    const [x0, y0] = anchors[i - 1];
    const [x1, y1] = anchors[i];
    if (value <= x1) {
      return y0 + ((value - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return last[1];
}

export function fiProgressScore(fiProgress: number): number {
  return clamp(scoreFromAnchors(fiProgress, FI_PROGRESS_ANCHORS), 0, 100);
}

export function passiveCoverageScore(coverageRatio: number): number {
  return clamp(
    scoreFromAnchors(coverageRatio, PASSIVE_COVERAGE_ANCHORS),
    0,
    100,
  );
}

export function resilienceScore(emergencyMonths: number | null): number {
  if (emergencyMonths === null) return 0;
  return clamp(scoreFromAnchors(emergencyMonths, RESILIENCE_ANCHORS), 0, 100);
}

export function trajectoryScore(args: {
  freedomMonthsFromAsOf: number | null;
  targetMonthOffset: number;
  horizonMonths: number;
}): number {
  const { freedomMonthsFromAsOf, targetMonthOffset, horizonMonths } = args;
  if (
    freedomMonthsFromAsOf === null ||
    !Number.isFinite(freedomMonthsFromAsOf) ||
    !Number.isFinite(targetMonthOffset) ||
    !Number.isFinite(horizonMonths)
  ) {
    return 0;
  }
  const monthsLate = freedomMonthsFromAsOf - targetMonthOffset;
  if (monthsLate <= 0) return 100;
  const runway = Math.max(1, horizonMonths - targetMonthOffset);
  return clamp((1 - monthsLate / runway) * 100, 0, 100);
}

/**
 * FI progress as a whole-percent display figure. Below 100% funded
 * the display caps at 99% — 99.6% must not round up to a "100%"
 * that reads as fully funded; 100% shows only at or above 100.
 * NaN displays as 0.
 */
export function fiProgressDisplayPercent(fiProgress: number): number {
  if (!Number.isFinite(fiProgress)) {
    return fiProgress > 0 ? 100 : 0;
  }
  const pct = Math.round(Math.max(0, fiProgress) * 100);
  return fiProgress < 1 ? Math.min(99, pct) : pct;
}

export interface ScoreInputs {
  /** Eligible retirement assets / desired FI target (uncapped ratio). */
  fiProgress: number;
  /** Reliable annual passive income / annual desired spending. */
  passiveCoverage: number;
  /** Months of essential spending covered by cash + fixed deposits. */
  emergencyMonths: number | null;
  /** Months from asOf to the freedom date, or null when not reached. */
  freedomMonthsFromAsOf: number | null;
  /** Months from asOf to the (latest) target freedom age. */
  targetMonthOffset: number;
  /** Months from asOf to the oldest longevity age. */
  horizonMonths: number;
}

export function scoreBlueprint(inputs: ScoreInputs): BlueprintScore {
  const components: ScoreComponentResult[] = [
    {
      id: "fi-progress",
      label: "FI Progress",
      weight: SCORE_WEIGHTS.fiProgress,
      score: Math.round(fiProgressScore(inputs.fiProgress)),
    },
    {
      id: "passive-coverage",
      label: "Passive Income Coverage",
      weight: SCORE_WEIGHTS.passiveCoverage,
      score: Math.round(passiveCoverageScore(inputs.passiveCoverage)),
    },
    {
      id: "resilience",
      label: "Financial Resilience",
      weight: SCORE_WEIGHTS.resilience,
      score: Math.round(resilienceScore(inputs.emergencyMonths)),
    },
    {
      id: "trajectory",
      label: "Financial Trajectory",
      weight: SCORE_WEIGHTS.trajectory,
      score: Math.round(
        trajectoryScore({
          freedomMonthsFromAsOf: inputs.freedomMonthsFromAsOf,
          targetMonthOffset: inputs.targetMonthOffset,
          horizonMonths: inputs.horizonMonths,
        }),
      ),
    },
  ];
  const total = clamp(
    Math.round(
      components.reduce((sum, c) => sum + c.score * c.weight, 0),
    ),
    0,
    100,
  );
  const weakest = components.reduce((worst, c) =>
    c.score < worst.score ? c : worst,
  );
  return {
    total,
    components,
    weakest,
    label: BLUEPRINT_SCORE_LABEL,
  };
}
