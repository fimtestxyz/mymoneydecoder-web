/**
 * Group A results insights — Basic Freedom Check, Full Freedom Score
 * and Freedom Footprint (Blueprint).
 *
 * Pure functions, no React, NO new maths and no engine changes. Every
 * quantified claim below is produced by re-running the calculator's
 * existing engine on a copy of the user's own inputs with one
 * standardised change applied:
 *
 *   - save / invest S$500 more a month,
 *   - spend S$500 a month less (capped where the engine caps it), or
 *   - a 1 percentage-point higher return assumption (Basic / Full),
 *   - S$500 a month more recurring income (Footprint, via the
 *     existing Accelerator lever).
 *
 * The "top lever" is whichever of those equal-sized CONTROLLABLE
 * moves brings the projected freedom date/age forward most; ties
 * break on how much it lowers the Freedom Number / FI target.
 * Because the moves are the same size, the comparison is
 * like-for-like — it is an illustration from the user's own figures,
 * not a recommendation and not advice. A higher return is an
 * assumption, never an action anyone can simply choose, so it is
 * reported separately as a sensitivity check and never ranked as a
 * lever or a next action (it remains a what-if slider, labelled as
 * an assumption).
 *
 * What-if deltas of zero return the base inputs untouched, so a
 * what-if at zero is exactly the base result (proved in
 * lib/result-insights-a.test.ts for all three calculators).
 */
import {
  calculateBasicFreedomCheck,
  type BasicFreedomCheckInput,
  type BasicFreedomCheckResult,
} from "./basic-freedom-check";
import type {
  FreedomScoreV2Inputs,
  FreedomScoreV2Result,
} from "./freedom-score-v2";
import {
  applyScenarioAdjustment,
  recomputeFromInputs,
} from "./freedom-score-scenarios";
import {
  calculateBlueprint,
  type BlueprintResult,
} from "./blueprint-engine/engine";
import {
  leverExtraIncome,
  leverRetireLater,
  leverSaveMore,
  leverSpendLess,
  runAccelerator,
} from "./blueprint-engine/accelerator";
import type { BlueprintInputs } from "./blueprint-engine/types";
import { formatSgd } from "./freedom-number";

/** The standardised monthly move every lever is compared at. */
export const LEVER_MONTHLY_AMOUNT_A = 500;

/** One ranked, quantified next action with a verified internal link. */
export interface RankedActionA {
  id: string;
  title: string;
  detail: string;
  href: string;
  linkLabel: string;
}

/** One compared lever, quantified against the base result. */
export interface LeverInsightA {
  id: string;
  /** Plain-words name of the move, e.g. "Save S$500 more a month". */
  label: string;
  /** Months the projected freedom date/age moves earlier; null when
   *  neither base nor scenario reaches a date to compare. */
  monthsEarlier: number | null;
  /** True when the base never reaches freedom but this move does. */
  bringsIntoReach: boolean;
  /** How much the Freedom Number / FI target falls, S$ (0 = unchanged). */
  targetReduction: number;
  /** Quantified plain-words effect, with its qualifier attached. */
  detail: string;
}

/** "~2.3 years earlier" / "7 months earlier" / "no change to the date". */
export function formatMonthsEarlierA(months: number | null): string {
  if (months === null) return "no projected date either way";
  if (months <= 0) return "no change to the projected date";
  if (months < 12)
    return `about ${Math.round(months)} ${Math.round(months) === 1 ? "month" : "months"} earlier`;
  const years = months / 12;
  const text = years >= 10 ? String(Math.round(years)) : years.toFixed(1);
  return `about ${text} ${text === "1.0" ? "year" : "years"} earlier`;
}

function sortLevers(levers: LeverInsightA[]): LeverInsightA[] {
  return [...levers].sort((a, b) => {
    if (a.bringsIntoReach !== b.bringsIntoReach)
      return a.bringsIntoReach ? -1 : 1;
    const months = (b.monthsEarlier ?? -1) - (a.monthsEarlier ?? -1);
    if (months !== 0) return months;
    return b.targetReduction - a.targetReduction;
  });
}

/** Headline naming the single biggest lever, in plain human words. */
export function topLeverHeadlineA(levers: LeverInsightA[]): string {
  const top = levers[0];
  if (!top) return "No lever can be compared on these figures yet.";
  if (top.bringsIntoReach)
    return `Your biggest lever you control: ${lowerFirst(top.label)} — on these assumptions that is the move that brings a projected freedom date into reach.`;
  if ((top.monthsEarlier ?? 0) > 0)
    return `Your biggest lever you control: ${lowerFirst(top.label)} — freedom ${formatMonthsEarlierA(top.monthsEarlier)}, on these assumptions.`;
  if (top.targetReduction > 0)
    return `Your biggest lever you control: ${lowerFirst(top.label)} — it lowers the target itself by ${formatSgd(top.targetReduction)}, on these assumptions.`;
  return `On these figures none of the standard ${formatSgd(LEVER_MONTHLY_AMOUNT_A)}-a-month moves changes the projected date — the gap is larger than one move of that size, which is itself useful to know.`;
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/* ------------------------------------------------------------------ */
/* Basic Freedom Check                                                 */
/* ------------------------------------------------------------------ */

export interface BasicWhatIfA {
  extraMonthlySaving: number;
  monthlySpendingCut: number;
  returnDeltaPp: number;
}

export const BASIC_WHAT_IF_ZERO_A: BasicWhatIfA = {
  extraMonthlySaving: 0,
  monthlySpendingCut: 0,
  returnDeltaPp: 0,
};

/** Apply what-if deltas to a copy of the inputs, clamped to valid ranges. */
export function applyBasicWhatIfA(
  input: BasicFreedomCheckInput,
  deltas: BasicWhatIfA,
): BasicFreedomCheckInput {
  const cut = Math.min(
    Math.max(0, deltas.monthlySpendingCut),
    Math.max(0, input.monthlyRetirementExpenses - 1),
  );
  return {
    ...input,
    monthlySavingsSurplus:
      input.monthlySavingsSurplus + Math.max(0, deltas.extraMonthlySaving),
    monthlyRetirementExpenses: input.monthlyRetirementExpenses - cut,
    annualReturn: Math.min(
      0.3,
      Math.max(0, input.annualReturn + deltas.returnDeltaPp / 100),
    ),
  };
}

export function basicWhatIfResultA(
  input: BasicFreedomCheckInput,
  deltas: BasicWhatIfA,
): BasicFreedomCheckResult {
  return calculateBasicFreedomCheck(applyBasicWhatIfA(input, deltas));
}

const BASIC_ACTION_LINKS: Record<string, { href: string; linkLabel: string }> =
  {
    "save-more": {
      href: "/articles/wealth-foundations-five-numbers",
      linkLabel: "Wealth Foundations: Five Numbers Worth Knowing Before Anything Else",
    },
    "spend-less": {
      href: "/articles/fat-fire-vs-lean-fire",
      linkLabel: "Fat FIRE vs Lean FIRE: Which Lifestyle Are You Building Towards?",
    },
  };

/** The standardised controllable levers for the Basic check, ranked. */
export function basicLeversA(
  input: BasicFreedomCheckInput,
  base: BasicFreedomCheckResult,
): LeverInsightA[] {
  const spendCut = Math.min(
    LEVER_MONTHLY_AMOUNT_A,
    Math.max(0, input.monthlyRetirementExpenses - 1),
  );
  const candidates: {
    id: string;
    label: string;
    deltas: BasicWhatIfA;
  }[] = [
    {
      id: "save-more",
      label: `Save ${formatSgd(LEVER_MONTHLY_AMOUNT_A)} more a month`,
      deltas: { ...BASIC_WHAT_IF_ZERO_A, extraMonthlySaving: LEVER_MONTHLY_AMOUNT_A },
    },
    ...(spendCut > 0
      ? [
          {
            id: "spend-less",
            label: `Spend ${formatSgd(spendCut)} a month less in retirement`,
            deltas: { ...BASIC_WHAT_IF_ZERO_A, monthlySpendingCut: spendCut },
          },
        ]
      : []),
  ];
  return sortLevers(
    candidates.map((c) => {
      const scenario = basicWhatIfResultA(input, c.deltas);
      const baseMonths = base.projectedFreedom?.monthsToFreedom ?? null;
      const scenMonths = scenario.projectedFreedom?.monthsToFreedom ?? null;
      const monthsEarlier =
        baseMonths !== null && scenMonths !== null
          ? baseMonths - scenMonths
          : null;
      const targetReduction =
        base.freedomNumber !== null && scenario.freedomNumber !== null
          ? base.freedomNumber - scenario.freedomNumber
          : 0;
      const ageText =
        scenario.projectedFreedom !== null
          ? `projected freedom around age ${Math.round(scenario.projectedFreedom.ageAtFreedom)}`
          : "still no projected age by 100";
      const targetText =
        targetReduction > 0
          ? `, and the Freedom Number itself falls ${formatSgd(targetReduction)} to ${formatSgd(scenario.freedomNumber ?? 0)}`
          : "";
      return {
        id: c.id,
        label: c.label,
        monthsEarlier,
        bringsIntoReach: baseMonths === null && scenMonths !== null,
        targetReduction,
        detail: `${c.label}: ${ageText} (${formatMonthsEarlierA(monthsEarlier)})${targetText}. Illustrative, at your assumed return and inflation.`,
      };
    }),
  );
}

/**
 * Sensitivity check (never ranked as a lever): what a return
 * assumption 1 percentage point higher would do to the projected
 * age. Null when the assumption is already at the valid ceiling.
 */
export function basicReturnSensitivityA(
  input: BasicFreedomCheckInput,
  base: BasicFreedomCheckResult,
): string | null {
  if (input.annualReturn + 0.01 > 0.3) return null;
  const scenario = basicWhatIfResultA(input, {
    ...BASIC_WHAT_IF_ZERO_A,
    returnDeltaPp: 1,
  });
  const baseMonths = base.projectedFreedom?.monthsToFreedom ?? null;
  const scenMonths = scenario.projectedFreedom?.monthsToFreedom ?? null;
  const monthsEarlier =
    baseMonths !== null && scenMonths !== null ? baseMonths - scenMonths : null;
  return `Sensitivity check: if the return assumption were 1 percentage point higher, projected freedom would be ${formatMonthsEarlierA(monthsEarlier)}. A return is an assumption, not a lever you can simply pull — it is shown so the sensitivity is visible, not as a target to chase.`;
}

export function basicRankedActionsA(
  levers: LeverInsightA[],
  base: BasicFreedomCheckResult,
): RankedActionA[] {
  const actions = levers.slice(0, 3).map((lever) => ({
    id: lever.id,
    title: lever.label,
    detail: lever.detail,
    ...(BASIC_ACTION_LINKS[lever.id] ?? BASIC_ACTION_LINKS["save-more"]),
  }));
  if (actions.length < 3) {
    const gap =
      base.wealthGap !== null && base.wealthGap > 0
        ? `Your estimated wealth gap is ${formatSgd(base.wealthGap)}; `
        : "";
    actions.push({
      id: "full-freedom-score",
      title: "See the fuller picture across five dimensions",
      detail: `${gap}this check uses four figures. The Full Freedom Score adds passive income, resilience, accumulation and flexibility before you plan around one number.`,
      href: "/tools/freedom-calculator",
      linkLabel: "Full Freedom Score",
    });
  }
  return actions;
}

/* ------------------------------------------------------------------ */
/* Full Freedom Score                                                  */
/* ------------------------------------------------------------------ */

export interface FullWhatIfA {
  extraMonthlySaving: number;
  monthlySpendingCut: number;
  returnDeltaPp: number;
  /** Used by the lever comparison; the sliders cover saving,
   *  spending and the return assumption. */
  extraMonthlyPassiveIncome: number;
}

export const FULL_WHAT_IF_ZERO_A: FullWhatIfA = {
  extraMonthlySaving: 0,
  monthlySpendingCut: 0,
  returnDeltaPp: 0,
  extraMonthlyPassiveIncome: 0,
};

/**
 * Apply combined what-if deltas through the existing scenario
 * machinery (lib/freedom-score-scenarios.ts). Zero deltas return the
 * base inputs object itself. The score is never read from a scenario
 * result — by the engine's Decision 12 the score stays on base
 * assumptions; only the projected Freedom Age and Freedom Number move.
 */
export function applyFullWhatIfA(
  base: FreedomScoreV2Inputs,
  baseResult: FreedomScoreV2Result,
  deltas: FullWhatIfA,
): FreedomScoreV2Inputs {
  let inputs = base;
  if (deltas.extraMonthlySaving !== 0) {
    inputs = applyScenarioAdjustment(
      inputs,
      {
        kind: "contribution",
        direction: deltas.extraMonthlySaving > 0 ? "up" : "down",
        amount: Math.abs(deltas.extraMonthlySaving),
      },
      baseResult,
    ).inputs;
  }
  if (deltas.monthlySpendingCut !== 0 && base.annualRetirementExpenses !== null) {
    inputs = applyScenarioAdjustment(inputs, {
      kind: "retirement-spending",
      direction: deltas.monthlySpendingCut > 0 ? "down" : "up",
      amount: Math.abs(deltas.monthlySpendingCut) * 12,
    }).inputs;
  }
  if (deltas.extraMonthlyPassiveIncome !== 0) {
    inputs = applyScenarioAdjustment(inputs, {
      kind: "passive-income",
      direction: deltas.extraMonthlyPassiveIncome > 0 ? "up" : "down",
      amount: Math.abs(deltas.extraMonthlyPassiveIncome) * 12,
    }).inputs;
  }
  if (deltas.returnDeltaPp !== 0 && base.realReturnBeforeFreedom !== null) {
    inputs = applyScenarioAdjustment(inputs, {
      kind: "real-return",
      direction: deltas.returnDeltaPp > 0 ? "up" : "down",
      amount: Math.abs(deltas.returnDeltaPp),
    }).inputs;
  }
  return inputs;
}

export function fullWhatIfResultA(
  base: FreedomScoreV2Inputs,
  baseResult: FreedomScoreV2Result,
  deltas: FullWhatIfA,
): FreedomScoreV2Result | null {
  return recomputeFromInputs(applyFullWhatIfA(base, baseResult, deltas));
}

const FULL_ACTION_LINKS: Record<string, { href: string; linkLabel: string }> =
  {
    "save-more": {
      href: "/articles/how-much-wealth-retire-singapore",
      linkLabel:
        "How Much Wealth Do You Need to Retire Comfortably in Singapore?",
    },
    "spend-less": {
      href: "/articles/fat-fire-vs-lean-fire",
      linkLabel: "Fat FIRE vs Lean FIRE: Which Lifestyle Are You Building Towards?",
    },
    "extra-income": {
      href: "/tools/passive-income",
      linkLabel: "Passive Income Calculator",
    },
  };

/** The standardised controllable levers for the Full score, ranked.
 *  A lever whose base figure was never provided (retirement spending)
 *  is omitted rather than invented. */
export function fullLeversA(
  base: FreedomScoreV2Inputs,
  baseResult: FreedomScoreV2Result,
): LeverInsightA[] {
  const spendCut =
    base.annualRetirementExpenses !== null
      ? Math.min(
          LEVER_MONTHLY_AMOUNT_A,
          Math.max(0, Math.floor(base.annualRetirementExpenses / 12) - 1),
        )
      : 0;
  const candidates: { id: string; label: string; deltas: FullWhatIfA }[] = [
    {
      id: "save-more",
      label: `Invest ${formatSgd(LEVER_MONTHLY_AMOUNT_A)} more a month`,
      deltas: { ...FULL_WHAT_IF_ZERO_A, extraMonthlySaving: LEVER_MONTHLY_AMOUNT_A },
    },
    ...(spendCut > 0
      ? [
          {
            id: "spend-less",
            label: `Spend ${formatSgd(spendCut)} a month less in retirement`,
            deltas: { ...FULL_WHAT_IF_ZERO_A, monthlySpendingCut: spendCut },
          },
        ]
      : []),
    {
      id: "extra-income",
      label: `Add ${formatSgd(LEVER_MONTHLY_AMOUNT_A)} a month of recurring passive income`,
      deltas: {
        ...FULL_WHAT_IF_ZERO_A,
        extraMonthlyPassiveIncome: LEVER_MONTHLY_AMOUNT_A,
      },
    },
  ];
  const baseAge = baseResult.projectedFreedomAge.age;
  const levers: LeverInsightA[] = [];
  for (const c of candidates) {
    const scenario = fullWhatIfResultA(base, baseResult, c.deltas);
    if (scenario === null) continue;
    const scenAge = scenario.projectedFreedomAge.age;
    const monthsEarlier =
      baseAge !== null && scenAge !== null ? (baseAge - scenAge) * 12 : null;
    const targetReduction =
      baseResult.freedomNumber.value !== null &&
      scenario.freedomNumber.value !== null
        ? baseResult.freedomNumber.value - scenario.freedomNumber.value
        : 0;
    const ageText =
      scenAge !== null
        ? `projected Freedom Age ${scenAge}`
        : "still no projected Freedom Age";
    const targetText =
      targetReduction > 0
        ? `, and the Freedom Number itself falls ${formatSgd(targetReduction)} to ${formatSgd(scenario.freedomNumber.value ?? 0)}`
        : "";
    levers.push({
      id: c.id,
      label: c.label,
      monthsEarlier,
      bringsIntoReach: baseAge === null && scenAge !== null,
      targetReduction,
      detail: `${c.label}: ${ageText} (${formatMonthsEarlierA(monthsEarlier)})${targetText}. Illustrative, under your other assumptions; your score itself stays on your base figures.`,
    });
  }
  return sortLevers(levers);
}

/**
 * Sensitivity check (never ranked as a lever): what a real-return
 * assumption 1 percentage point higher would do to the projected
 * Freedom Age. Null when no real return was provided.
 */
export function fullReturnSensitivityA(
  base: FreedomScoreV2Inputs,
  baseResult: FreedomScoreV2Result,
): string | null {
  if (base.realReturnBeforeFreedom === null) return null;
  const scenario = fullWhatIfResultA(base, baseResult, {
    ...FULL_WHAT_IF_ZERO_A,
    returnDeltaPp: 1,
  });
  if (scenario === null) return null;
  const baseAge = baseResult.projectedFreedomAge.age;
  const scenAge = scenario.projectedFreedomAge.age;
  const monthsEarlier =
    baseAge !== null && scenAge !== null ? (baseAge - scenAge) * 12 : null;
  return `Sensitivity check: if the real-return assumption were 1 percentage point higher, the projected Freedom Age would be ${formatMonthsEarlierA(monthsEarlier)}. A return is an assumption, not a lever you can simply pull — it is shown so the sensitivity is visible, not as a target to chase.`;
}

export function fullRankedActionsA(levers: LeverInsightA[]): RankedActionA[] {
  return levers.slice(0, 3).map((lever) => ({
    id: lever.id,
    title: lever.label,
    detail: lever.detail,
    ...(FULL_ACTION_LINKS[lever.id] ?? FULL_ACTION_LINKS["save-more"]),
  }));
}

/* ------------------------------------------------------------------ */
/* Freedom Footprint (Blueprint)                                       */
/* ------------------------------------------------------------------ */

export interface BlueprintWhatIfA {
  extraMonthlySaving: number;
  monthlySpendingCut: number;
  targetAgeShiftYears: number;
}

export const BLUEPRINT_WHAT_IF_ZERO_A: BlueprintWhatIfA = {
  extraMonthlySaving: 0,
  monthlySpendingCut: 0,
  targetAgeShiftYears: 0,
};

/** Clamp a target-age shift so every person's target stays within
 *  [current age, longevity age] and ≤ 100 (the validator's bounds). */
export function clampBlueprintAgeShiftA(
  inputs: BlueprintInputs,
  shift: number,
): number {
  let low = -Infinity;
  let high = Infinity;
  for (const person of inputs.persons) {
    low = Math.max(low, person.age - person.targetFreedomAge);
    high = Math.min(
      high,
      Math.min(person.longevityAge, 100) - person.targetFreedomAge,
    );
  }
  return Math.min(high, Math.max(low, Math.round(shift)));
}

/**
 * Compose the existing Accelerator levers for a combined what-if.
 * Zero deltas compose to the base inputs with no extra contribution.
 */
export function applyBlueprintWhatIfA(
  inputs: BlueprintInputs,
  deltas: BlueprintWhatIfA,
): { inputs: BlueprintInputs; extraMonthlyContribution: number } {
  const save = leverSaveMore(Math.max(0, deltas.extraMonthlySaving)).apply(inputs);
  const spend = leverSpendLess(Math.max(0, deltas.monthlySpendingCut)).apply(
    save.inputs,
  );
  const age = leverRetireLater(
    clampBlueprintAgeShiftA(inputs, deltas.targetAgeShiftYears),
  ).apply(spend.inputs);
  return {
    inputs: age.inputs,
    extraMonthlyContribution:
      save.extraMonthlyContribution +
      spend.extraMonthlyContribution +
      age.extraMonthlyContribution,
  };
}

export function blueprintWhatIfResultA(
  inputs: BlueprintInputs,
  deltas: BlueprintWhatIfA,
): BlueprintResult | null {
  const applied = applyBlueprintWhatIfA(inputs, deltas);
  const outcome = calculateBlueprint(applied.inputs, {
    extraMonthlyContribution: applied.extraMonthlyContribution,
  });
  return outcome.ok ? outcome.result : null;
}

const BLUEPRINT_ACTION_LINKS: Record<
  string,
  { href: string; linkLabel: string }
> = {
  "save-more": {
    href: "/articles/wealth-foundations-five-numbers",
    linkLabel: "Wealth Foundations: Five Numbers Worth Knowing Before Anything Else",
  },
  "spend-less": {
    href: "/articles/why-fat-fire-is-about-lifestyle-design",
    linkLabel: "Why Fat FIRE Is Really About Lifestyle Design",
  },
  "extra-income": {
    href: "/tools/passive-income",
    linkLabel: "Passive Income Calculator",
  },
};

/** The standardised levers for the Footprint, ranked, via the
 *  existing Accelerator (full engine re-runs). Returns [] when the
 *  baseline itself cannot be calculated. */
export function blueprintLeversA(inputs: BlueprintInputs): LeverInsightA[] {
  const discretionary = inputs.expenses.reduce(
    (sum, line) =>
      sum + Math.max(0, line.monthlyDesired - line.monthlyEssential),
    0,
  );
  const spendCut = Math.min(LEVER_MONTHLY_AMOUNT_A, discretionary);
  const labelled = [
    {
      id: "save-more",
      label: `Invest ${formatSgd(LEVER_MONTHLY_AMOUNT_A)} more a month`,
      lever: leverSaveMore(LEVER_MONTHLY_AMOUNT_A),
    },
    ...(spendCut > 0
      ? [
          {
            id: "spend-less",
            label: `Spend ${formatSgd(spendCut)} a month less (desired spending)`,
            lever: leverSpendLess(spendCut),
          },
        ]
      : []),
    {
      id: "extra-income",
      label: `Add ${formatSgd(LEVER_MONTHLY_AMOUNT_A)} a month of recurring income`,
      lever: leverExtraIncome(LEVER_MONTHLY_AMOUNT_A),
    },
  ];
  const outcome = runAccelerator(
    inputs,
    labelled.map((l) => l.lever),
  );
  if (!outcome.ok) return [];
  const { baseline, scenarios } = outcome;
  return sortLevers(
    labelled.map((l, i) => {
      const scenario = scenarios[i];
      const baseMonths = baseline.freedomMonthsFromAsOf;
      const scenMonths = scenario.freedomMonthsFromAsOf;
      const monthsEarlier =
        baseMonths !== null && scenMonths !== null
          ? baseMonths - scenMonths
          : null;
      const targetReduction =
        baseline.fiTargetDesired - scenario.fiTargetDesired;
      const dateText =
        scenMonths !== null
          ? `Freedom Date ${scenario.freedomDateLabel}`
          : "still no Freedom Date within the projection";
      const targetText =
        targetReduction > 0
          ? `, and the desired FI target itself falls ${formatSgd(targetReduction)} to ${formatSgd(scenario.fiTargetDesired)}`
          : "";
      return {
        id: l.id,
        label: l.label,
        monthsEarlier,
        bringsIntoReach: baseMonths === null && scenMonths !== null,
        targetReduction,
        detail: `${l.label}: ${dateText} (${formatMonthsEarlierA(monthsEarlier)})${targetText}; Footprint score ${scenario.score} / 100 under this scenario vs ${baseline.score} / 100 on your base figures. Illustrative, from your own inputs and assumptions.`,
      };
    }),
  );
}

export function blueprintRankedActionsA(
  levers: LeverInsightA[],
): RankedActionA[] {
  return levers.slice(0, 3).map((lever) => ({
    id: lever.id,
    title: lever.label,
    detail: lever.detail,
    ...(BLUEPRINT_ACTION_LINKS[lever.id] ?? BLUEPRINT_ACTION_LINKS["save-more"]),
  }));
}
