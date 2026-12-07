/**
 * Freedom Blueprint assumptions — the only place Blueprint questionnaire
 * defaults live. Components import from here; nothing is hard-coded in
 * the UI. All figures are illustrative starting points the user can
 * change; they are not recommendations.
 *
 * Defaults decided for Phase 2 (see ~/workspace/mymoneydecoder/
 * freedom-blueprint/MVP-PLAN.md §6 and PHASE2-MAPPING.md §8 — the
 * audit found no code-supplied defaults for these fields):
 *
 * - Withdrawal rate 4% — the PRD's FI-target formula (annual spending
 *   ÷ withdrawal rate) needs a rate, and 4% is the conventional
 *   starting point. It is an editable assumption, not a promise.
 * - CPF growth rate 2.5% — the published CPF Ordinary Account rate
 *   (Dec 2026). The published SA rate is 4%. The MVP engine models a
 *   SINGLE CPF growth rate for both balances (see
 *   lib/blueprint-engine/cpf.ts: OA and SA/RA both grow at
 *   `assumptions.cpfGrowthRate`), so one rate must be chosen: 2.5%,
 *   the OA rate, is the more conservative of the two for the combined
 *   balance. The questionnaire states both published rates next to
 *   the field, and the rate stays editable.
 * - Inflation 3%, return before retirement 6%, return during
 *   retirement 5% — carried from the free calculator's defaults
 *   (config/freedom-assumptions.ts), which the user already sees.
 * - Longevity age 90 — the free calculator's default. Asked in Step 8
 *   (Assumptions), per the Phase 2 decision: longevity is an
 *   assumption, matching the free calculator's Step 6 placement.
 * - CPF LIFE start age 65 — the earlier of the engine's two allowed
 *   start ages (65 or 70); only applies when a CPF LIFE estimate is
 *   given.
 * - Income reliability: "actual" by default, except other/uncertain
 *   income ("other-passive", "other-retirement") which defaults to
 *   "estimated". The free calculator never collected reliability, so
 *   carried-forward income lines arrive with these defaults and the
 *   questionnaire lets the user change each one.
 * - Liability terms (rate, repayment, remaining tenure) have NO
 *   hidden defaults: they are required when the liability exists and
 *   empty otherwise. The free calculator never collected them.
 */

export const BLUEPRINT_DEFAULTS = {
  inflation: 0.03,
  returnBefore: 0.06,
  returnDuring: 0.05,
  /** Withdrawal rate for the FI target (annual spending ÷ rate). */
  withdrawalRate: 0.04,
  /**
   * Single CPF growth rate for OA and SA/RA (engine limitation — see
   * header). Default is the published OA rate; the published SA rate
   * (4%) is shown beside the field in the questionnaire.
   */
  cpfGrowthRate: 0.025,
  longevityAge: 90,
  cpfLifeStartAge: 65,
} as const;

/** Published CPF interest rates (Dec 2026), shown for reference only. */
export const CPF_PUBLISHED_RATES = {
  oa: 0.025,
  sa: 0.04,
} as const;

export const BLUEPRINT_ASSUMPTION_LIMITS = {
  inflation: { min: 0, max: 0.2 },
  returnBefore: { min: -0.1, max: 0.25 },
  returnDuring: { min: -0.1, max: 0.25 },
  withdrawalRate: { min: 0.001, max: 0.2 },
  cpfGrowthRate: { min: 0, max: 0.1 },
} as const;

export const BLUEPRINT_AGE_LIMITS = {
  current: { min: 18, max: 100 },
  target: { min: 18, max: 100 },
  longevity: { min: 19, max: 100 },
} as const;

export interface BlueprintExpenseCategory {
  id: string;
  label: string;
  hint?: string;
}

/**
 * The PRD §3 Step 5 expense categories (12). These are NOT the free
 * calculator's 11 categories (config/freedom-assumptions.ts): the
 * lists differ in name and count, so carry-forward maps by name
 * (see lib/blueprint-questionnaire/carryforward.ts) and any category
 * the free calculator never had starts empty.
 */
export const BLUEPRINT_EXPENSE_CATEGORIES: BlueprintExpenseCategory[] = [
  { id: "housing", label: "Housing" },
  { id: "utilities", label: "Utilities" },
  { id: "groceries", label: "Groceries" },
  { id: "transport", label: "Transport" },
  { id: "insurance", label: "Insurance" },
  { id: "children-education", label: "Children and education" },
  { id: "helper-household", label: "Helper and household" },
  { id: "dining-entertainment", label: "Dining and entertainment" },
  { id: "travel", label: "Travel" },
  { id: "healthcare", label: "Healthcare" },
  { id: "parents-support", label: "Parents' support" },
  { id: "other", label: "Other expenses" },
];

export const RELOCATION_OPTIONS = [
  { value: "stay", label: "Stay where I live now" },
  { value: "move-singapore", label: "Move within Singapore" },
  { value: "move-overseas", label: "Relocate overseas" },
] as const;

/**
 * Retirement lifestyle options (Step 1, optional). The first four are
 * the original options; Lean / Comfortable / Affluent were added by
 * the Free Basic Freedom Score redesign Phase 4 (decision 7) as NEW
 * options alongside them — the Basic Freedom Check's lifestyle
 * selection carries one of these three forward, and the questionnaire
 * keeps all seven so an existing answer is never orphaned.
 */
export const RETIREMENT_LIFESTYLES = [
  "Keep my current lifestyle",
  "Simplify and spend less",
  "Spend more on travel and leisure",
  "Split time between Singapore and elsewhere",
  "Lean",
  "Comfortable",
  "Affluent",
] as const;

