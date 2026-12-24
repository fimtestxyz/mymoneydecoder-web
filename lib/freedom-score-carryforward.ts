import { MAX_MONEY_INPUT } from "./money-limits";

/**
 * Freedom Score carry-forward (BFC → full calculator) — shared
 * transfer contract for Freedom Score 2.0 (spec §3, §21).
 *
 * Phase 1 defines the contract ONLY: the storage key, the payload
 * type and the aspiration type. No UI is wired to it yet — the
 * writer (homepage Basic Freedom Check CTA) and the reader (full
 * calculator mount) are Phase 2 work.
 *
 * Settled decisions (2026-12-07):
 * - Decision 2: transfer storage is sessionStorage, key
 *   `mmd-freedom-score-carryforward-v1`, written on CTA click, read
 *   once on full-calculator mount, then cleared.
 * - Decisions 3–4: the BFC withdrawal rate (default 4%, matching
 *   the hero example and the full calculator) and the BFC
 *   return/inflation assumptions (5% / 2.5%) are carried, labelled
 *   "from your homepage check", with a one-tap reset to the full
 *   calculator defaults (4% / 6% / 3%). The carried assumptions are
 *   therefore stored WITH their values and a provenance flag — the
 *   UI, not the engine, renders the label and the reset.
 * - Decision 10: assets are carried as a single "not yet split"
 *   holding (the BFC collects one lump; the full calculator wants
 *   11 sub-fields — one total cannot fill them), and expenses are
 *   carried as RETIREMENT spending only (the BFC collects one
 *   total; the full calculator wants current, essential and
 *   retirement spending — one total cannot fill three fields).
 * - Decision 1: the BFC collects exactly four inputs (age, assets,
 *   surplus, expenses). The spec §3 transfer table's "Monthly
 *   passive income" and "Selected freedom type" rows are dropped —
 *   the BFC collects neither, and inventing values for them would
 *   violate the carry-forward rule against invented proportions.
 *   Monthly surplus IS carried (PR B continuity, 2026-12-22,
 *   reversing the earlier not-carried rule): it lands as the
 *   monthly investment contribution, labelled as carried surplus
 *   the reader can change — never presented as a split they
 *   entered. Funding approach and
 *   lifestyle preference are likewise NOT carried here — they live
 *   on the Blueprint carry-forward
 *   (lib/blueprint-questionnaire/carryforward.ts), not on this one.
 * - Decision 13 (score freeze): the carried values are inputs only.
 *   Nothing in this module touches the 0–100 score formula.
 *
 * Privacy: the payload holds the user's own inputs only, is written
 *   to sessionStorage (this browser tab only), is never put in a URL
 *   (the BFC explains its persistence as "saved only on this device
 *   while this tab is open"), and is never sent to analytics.
 *   Financial inputs are never sent to GA4 or any analytics or
 *   advertising tool.
 */

export const FREEDOM_SCORE_CARRYFORWARD_KEY =
  "mmd-freedom-score-carryforward-v1";

/** Where a carried value came from — "from your homepage check"
 *  (Decisions 3–4). The UI renders this label and offers the
 *  one-tap reset to the calculator default. */
export type CarriedValueSource = "homepage-check" | "fire-planner";

/** A value carried from the homepage Basic Freedom Check, with its
 *  provenance. The calculator default is never stored here — the UI
 *  holds it and resets to it. */
export interface CarriedAssumption {
  value: number;
  source: CarriedValueSource;
}

/** The user's freedom aspiration (spec §4) — UI-only state.
 *  Aspiration is NEVER passed to calculateFreedomScoreV2: the
 *  flexibility dimension is scored from the selected working
 *  scenario, and mapping aspiration → scenario would change the
 *  score. The aspiration is recorded here so Phase 2 can offer it
 *  as the journey's first step and carry it into the results. */
export type FreedomAspirationId =
  | "traditional-fire"
  | "passive-income-fire"
  | "coast-fire"
  | "barista-fire"
  | "fat-fire"
  | "lifestyle-freedom";

export interface FreedomAspiration {
  id: FreedomAspirationId;
  /** Short label, spec §4. */
  label: string;
  /** The spec §4 description, verbatim. */
  description: string;
}

/** The six freedom aspirations (spec §4), in spec order. */
export const FREEDOM_ASPIRATIONS: FreedomAspiration[] = [
  {
    id: "traditional-fire",
    label: "Traditional FIRE",
    description:
      "I want to stop working and fund my lifestyle through my wealth.",
  },
  {
    id: "passive-income-fire",
    label: "Passive Income FIRE",
    description:
      "I want sustainable passive income to cover my lifestyle expenses.",
  },
  {
    id: "coast-fire",
    label: "Coast FIRE",
    description:
      "I want my existing investments to grow towards retirement without needing significant further contributions.",
  },
  {
    id: "barista-fire",
    label: "Barista FIRE / Semi-retirement",
    description:
      "I want to work less and supplement my lifestyle with passive income or part-time income.",
  },
  {
    id: "fat-fire",
    label: "Fat FIRE",
    description:
      "I want financial independence while maintaining a comfortable or affluent lifestyle.",
  },
  {
    id: "lifestyle-freedom",
    label: "Lifestyle Freedom",
    description:
      "I want the flexibility to work, take breaks or pursue what matters to me without depending entirely on a salary.",
  },
];

/**
 * The payload written by the homepage Basic Freedom Check and read
 * once by the full Freedom Calculator (Phase 2 wiring).
 *
 * Carried:
 * - age (the BFC input, as-is).
 * - investableAssets: the BFC lump as ONE "not yet split" holding
 *   (Decision 10). The full calculator asks the user to split it
 *   across its 11 asset sub-fields; nothing is invented.
 * - retirementExpensesAnnual: the BFC monthly expenses × 12, as
 *   RETIREMENT spending only (Decision 10). Current and essential
 *   spending stay empty for the user to fill in.
 * - withdrawalRate, realReturn, inflation: the BFC assumptions
 *   (4% / 5% / 2.5% by default), each with source "homepage-check"
 *   (Decisions 3–4).
 * - basicFreeResults (optional, display only): the BFC's own
 *   results, so the full calculator can show "your homepage check
 *   said …" without recomputing them. Display only — never an
 *   engine input.
 * - aspiration (optional, UI only): the selected freedom
 *   aspiration, if the user picked one on the homepage.
 *
 * Monthly surplus carries as the monthly investment contribution,
 *   labelled as carried surplus (PR B). Deliberately NOT carried:
 *   monthly passive income (the BFC does
 *   not collect it), funding approach / lifestyle preference (they
 *   belong to the Blueprint carry-forward, not this one).
 */
export interface FreedomScoreCarryForwardPayload {
  /** Discriminator — which tool wrote this payload. */
  source: "basic-freedom-check" | "fire-planner";
  /** Write time; payloads older than 24h are stale and rejected. */
  savedAt?: string;
  /** The BFC age input. */
  age: number;
  /** The BFC investable-assets lump, as one unallocated holding. */
  investableAssets: {
    /** "not-yet-split" until the user allocates it in the wizard. */
    allocation: "not-yet-split";
    total: number;
  };
  /** BFC monthly expenses × 12, as RETIREMENT spending only. */
  retirementExpensesAnnual: number;
  /** BFC withdrawal rate (default 4%), labelled "from your homepage check". */
  withdrawalRate: CarriedAssumption;
  /** BFC real return (5%), labelled "from your homepage check". */
  realReturn: CarriedAssumption;
  /** BFC inflation (2.5%), labelled "from your homepage check". */
  inflation: CarriedAssumption;
  /** The BFC's own results, display only. */
  basicFreeResults?: {
    freedomNumber: number;
    /** accessibleInvestableAssets / Freedom Number (0–1+). */
    fiProgress: number;
    projectedWealthAt65: number;
    projectedFreedomAge: string;
  };
  /** The selected freedom aspiration, UI only. */
  aspiration?: FreedomAspirationId;
  /** Monthly surplus / contribution (S$ / month). Null = not
   *  entered — never coerced to S$0. Carried BFC → Score →
   *  Blueprint and FIRE → Score / Blueprint (PR B). */
  monthlySurplus?: number | null;
  /** Target freedom age, when the source tool collected one (FIRE). */
  targetFreedomAge?: number;
  /** True when the source figures are the untouched starting
   *  example (FIRE defaults) — labelled, never passed off as
   *  personal figures. */
  exampleDefaults?: boolean;
}

/* ------------------------------------------------------------------ */
/* Phase 2 wiring — writer (homepage CTA) and reader (calculator mount) */
/* ------------------------------------------------------------------ */

/**
 * Input to buildFreedomScoreCarryForwardPayload: the BFC snapshot
 * (BasicFreedomCheckInput) plus the display-only results, when the
 * Freedom Number could be calculated. Monthly surplus is deliberately
 * NOT an input — it is never carried (Decision 1 / contract header).
 */
export interface BuildFreedomScoreCarryForwardInput {
  age: number;
  investableAssets: number;
  monthlyRetirementExpenses: number;
  withdrawalRate: number;
  annualReturn: number;
  inflation: number;
  basicFreeResults?: FreedomScoreCarryForwardPayload["basicFreeResults"];
  /** Monthly surplus / contribution; omit or null = not entered. */
  monthlySurplus?: number | null;
  targetFreedomAge?: number;
  /** "fire-planner" for the FIRE side calculator; default BFC. */
  source?: FreedomScoreCarryForwardPayload["source"];
  exampleDefaults?: boolean;
}

/**
 * Build the payload from a BFC snapshot. The BFC's `annualReturn`
 * (5%) is stored as the payload's `realReturn` — that field name is
 * a Phase 1 wart: the BFC's annual return is a NOMINAL return (its
 * projection runs nominal to age 65), and the reader maps it to the
 * full calculator's nominal return (returnBefore). Do not "fix" the
 * name by deflating the value: the carried 5% is the nominal figure
 * the visitor saw on the homepage.
 */
export function buildFreedomScoreCarryForwardPayload(
  input: BuildFreedomScoreCarryForwardInput,
): FreedomScoreCarryForwardPayload {
  const assumptionSource: CarriedValueSource =
    input.source === "fire-planner" ? "fire-planner" : "homepage-check";
  return {
    source: input.source ?? "basic-freedom-check",
    savedAt: new Date().toISOString(),
    age: input.age,
    investableAssets: { allocation: "not-yet-split", total: input.investableAssets },
    retirementExpensesAnnual: input.monthlyRetirementExpenses * 12,
    withdrawalRate: { value: input.withdrawalRate, source: assumptionSource },
    realReturn: { value: input.annualReturn, source: assumptionSource },
    inflation: { value: input.inflation, source: assumptionSource },
    // Null-preserving: an unentered surplus stays null/absent,
    // never S$0.
    ...(input.monthlySurplus !== undefined
      ? { monthlySurplus: input.monthlySurplus }
      : {}),
    ...(input.targetFreedomAge !== undefined
      ? { targetFreedomAge: input.targetFreedomAge }
      : {}),
    ...(input.exampleDefaults ? { exampleDefaults: true } : {}),
    ...(input.basicFreeResults !== undefined
      ? { basicFreeResults: input.basicFreeResults }
      : {}),
  };
}

/** Session-scoped storage for the carry-forward payload (Decision 2). */
function readSession(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function removeSession(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    /* Storage unavailable — nothing to remove. */
  }
}

/**
 * Write the payload to sessionStorage (written when the homepage CTA
 * is clicked). Returns false when storage is unavailable (private
 * mode) — the caller must still navigate, with no payload.
 */
export function writeFreedomScoreCarryForward(
  payload: FreedomScoreCarryForwardPayload,
): boolean {
  return writeSession(
    FREEDOM_SCORE_CARRYFORWARD_KEY,
    JSON.stringify(payload),
  );
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isValidCarriedAssumption(
  value: unknown,
  min: number,
  max: number,
  minExclusive = false,
): value is CarriedAssumption {
  if (!value || typeof value !== "object") return false;
  const a = value as Partial<CarriedAssumption>;
  return (
    isFiniteNumber(a.value) &&
    (minExclusive ? a.value > min : a.value >= min) &&
    a.value <= max &&
    (a.source === "homepage-check" || a.source === "fire-planner")
  );
}

const ASPIRATION_IDS: FreedomAspirationId[] = [
  "traditional-fire",
  "passive-income-fire",
  "coast-fire",
  "barista-fire",
  "fat-fire",
  "lifestyle-freedom",
];

/**
 * A payload as read back — lenient by design. The writer always
 * writes a complete payload, but a stored payload may be partial
 * (older key, hand-edited, or truncated): every field is validated
 * on its own, invalid or missing fields are dropped, and the reader
 * applies only what survived. Nothing is ever invented to fill a
 * gap. Returns null when the envelope itself is wrong (not an
 * object, or a different source) — there is nothing to apply.
 */
export type ParsedFreedomScoreCarryForward = {
  source: FreedomScoreCarryForwardPayload["source"];
} & Partial<Omit<FreedomScoreCarryForwardPayload, "source">>;

export function parseFreedomScoreCarryForward(
  raw: string | null,
): ParsedFreedomScoreCarryForward | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const p = parsed as Partial<FreedomScoreCarryForwardPayload>;
  if (p.source !== "basic-freedom-check" && p.source !== "fire-planner")
    return null;
  if (p.savedAt !== undefined) {
    const t = typeof p.savedAt === "string" ? Date.parse(p.savedAt) : NaN;
    if (!Number.isFinite(t) || t > Date.now() + 5 * 60 * 1000 ||
        Date.now() - t > 24 * 60 * 60 * 1000) return null;
  }
  const out: ParsedFreedomScoreCarryForward = { source: p.source };
  if (
    isFiniteNumber(p.age) &&
    Number.isInteger(p.age) &&
    p.age >= 18 &&
    p.age <= 99
  )
    out.age = p.age;
  if (
    p.investableAssets &&
    typeof p.investableAssets === "object" &&
    p.investableAssets.allocation === "not-yet-split" &&
    isFiniteNumber(p.investableAssets.total) &&
    p.investableAssets.total >= 0 &&
    p.investableAssets.total <= MAX_MONEY_INPUT
  ) {
    out.investableAssets = p.investableAssets;
  }
  if (
    isFiniteNumber(p.retirementExpensesAnnual) &&
    p.retirementExpensesAnnual >= 0 &&
    p.retirementExpensesAnnual <= MAX_MONEY_INPUT
  ) {
    out.retirementExpensesAnnual = p.retirementExpensesAnnual;
  }
  // Bounds mirror the Basic Freedom Check's own validation:
  // withdrawal (0, 20%], return [0, 30%], inflation [0, 20%].
  if (isValidCarriedAssumption(p.withdrawalRate, 0, 0.2, true)) {
    out.withdrawalRate = p.withdrawalRate;
  }
  if (isValidCarriedAssumption(p.realReturn, 0, 0.3)) {
    out.realReturn = p.realReturn;
  }
  if (isValidCarriedAssumption(p.inflation, 0, 0.2)) {
    out.inflation = p.inflation;
  }
  const r = p.basicFreeResults;
  if (
    r &&
    typeof r === "object" &&
    isFiniteNumber(r.freedomNumber) &&
    r.freedomNumber >= 0 &&
    isFiniteNumber(r.fiProgress) &&
    r.fiProgress >= 0 &&
    isFiniteNumber(r.projectedWealthAt65) &&
    r.projectedWealthAt65 >= 0 &&
    typeof r.projectedFreedomAge === "string"
  ) {
    out.basicFreeResults = r;
  }
  if (
    p.aspiration !== undefined &&
    ASPIRATION_IDS.includes(p.aspiration)
  ) {
    out.aspiration = p.aspiration;
  }
  // Null-preserving surplus: explicit null stays null (not
  // entered); a finite in-range figure carries; anything else
  // is dropped, never coerced to S$0.
  if (p.monthlySurplus === null) {
    out.monthlySurplus = null;
  } else if (
    isFiniteNumber(p.monthlySurplus) &&
    p.monthlySurplus >= 0 &&
    p.monthlySurplus <= MAX_MONEY_INPUT
  ) {
    out.monthlySurplus = p.monthlySurplus;
  }
  if (
    isFiniteNumber(p.targetFreedomAge) &&
    Number.isInteger(p.targetFreedomAge) &&
    p.targetFreedomAge >= 19 &&
    p.targetFreedomAge <= 100
  ) {
    out.targetFreedomAge = p.targetFreedomAge;
  }
  if (p.exampleDefaults === true) out.exampleDefaults = true;
  return out;
}

/**
 * Read the payload ONCE and clear the key — the one-shot discipline
 * (Decision 2). The key is removed even when the payload is corrupt,
 * so a bad payload can never linger and prepopulate a later visit.
 * Returns null when there is no payload or nothing valid in it.
 */
export function consumeFreedomScoreCarryForward(): ParsedFreedomScoreCarryForward | null {
  const raw = readSession(FREEDOM_SCORE_CARRYFORWARD_KEY);
  removeSession(FREEDOM_SCORE_CARRYFORWARD_KEY);
  return parseFreedomScoreCarryForward(raw);
}

/**
 * Read the stored payload WITHOUT removing it — the writer's
 * verification step. The homepage CTA writes the payload and reads
 * it back before navigating, so a navigation can never happen
 * without a payload the calculator can actually consume: a failed
 * or unverifiable write stays on the homepage with a visible note
 * instead of landing on calculator defaults with nothing carried.
 * Returns null when there is no payload or nothing valid in it.
 */
export function peekFreedomScoreCarryForward(): ParsedFreedomScoreCarryForward | null {
  return parseFreedomScoreCarryForward(
    readSession(FREEDOM_SCORE_CARRYFORWARD_KEY),
  );
}

/* ------------------------------------------------------------------ */
/* BFC session result — homepage strip / stepper carry (PR B)          */
/*                                                                     */
/* The Basic Freedom Check inputs are persisted in sessionStorage     */
/* even before a result exists (zeros included), so they cannot       */
/* prove a result was calculated. On a successful calculation the     */
/* check writes this snapshot; the journey strip and homepage         */
/* stepper read it on a Step 2 / Step 3 click and write the real      */
/* carry payload then. No snapshot = no carry, and the copy stays     */
/* honest about entering figures in the next step. Session only,      */
/* never a URL, never analytics.                                      */
/* ------------------------------------------------------------------ */

export const BFC_SESSION_RESULT_KEY = "mmd-basic-freedom-check-result-v1";

export interface BfcSessionResult {
  age: number;
  investableAssets: number;
  monthlySurplus: number;
  monthlyExpenses: number;
  withdrawalRate: number;
  annualReturn: number;
  inflation: number;
  basicFreeResults?: FreedomScoreCarryForwardPayload["basicFreeResults"];
}

export function clearBfcSessionResult(): void {
  removeSession(BFC_SESSION_RESULT_KEY);
  removeSession(FREEDOM_SCORE_CARRYFORWARD_KEY);
}

export function writeBfcSessionResult(result: BfcSessionResult): boolean {
  return writeSession(BFC_SESSION_RESULT_KEY, JSON.stringify(result));
}

export function readBfcSessionResult(): BfcSessionResult | null {
  const raw = readSession(BFC_SESSION_RESULT_KEY);
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const r = parsed as Partial<BfcSessionResult>;
  const money = (v: unknown): v is number =>
    isFiniteNumber(v) && v >= 0 && v <= MAX_MONEY_INPUT;
  if (
    !isFiniteNumber(r.age) ||
    !Number.isInteger(r.age) ||
    r.age < 18 ||
    r.age > 99 ||
    !money(r.investableAssets) ||
    !money(r.monthlySurplus) ||
    !money(r.monthlyExpenses) ||
    r.monthlyExpenses <= 0 ||
    !isFiniteNumber(r.withdrawalRate) ||
    r.withdrawalRate <= 0 ||
    r.withdrawalRate > 0.2 ||
    !isFiniteNumber(r.annualReturn) ||
    r.annualReturn < 0 ||
    r.annualReturn > 0.3 ||
    !isFiniteNumber(r.inflation) ||
    r.inflation < 0 ||
    r.inflation > 0.2
  ) {
    return null;
  }
  const out: BfcSessionResult = {
    age: r.age,
    investableAssets: r.investableAssets,
    monthlySurplus: r.monthlySurplus,
    monthlyExpenses: r.monthlyExpenses,
    withdrawalRate: r.withdrawalRate,
    annualReturn: r.annualReturn,
    inflation: r.inflation,
  };
  const b = r.basicFreeResults;
  if (
    b &&
    typeof b === "object" &&
    isFiniteNumber(b.freedomNumber) &&
    isFiniteNumber(b.fiProgress) &&
    isFiniteNumber(b.projectedWealthAt65) &&
    typeof b.projectedFreedomAge === "string"
  ) {
    out.basicFreeResults = b;
  }
  return out;
}

/**
 * Strip/stepper Step 2 click: if a BFC result exists in this
 * session, write the Full Freedom Score carry payload (surplus
 * included) and return true. Otherwise write nothing.
 */
export function writeScoreCarryFromBfcSession(): boolean {
  const result = readBfcSessionResult();
  if (result === null) {
    // No current result: clear any older payload so the strip
    // click cannot resurrect stale figures.
    removeSession(FREEDOM_SCORE_CARRYFORWARD_KEY);
    return false;
  }
  return writeFreedomScoreCarryForward(
    buildFreedomScoreCarryForwardPayload({
      age: result.age,
      investableAssets: result.investableAssets,
      monthlyRetirementExpenses: result.monthlyExpenses,
      monthlySurplus: result.monthlySurplus,
      withdrawalRate: result.withdrawalRate,
      annualReturn: result.annualReturn,
      inflation: result.inflation,
      ...(result.basicFreeResults !== undefined
        ? { basicFreeResults: result.basicFreeResults }
        : {}),
    }),
  );
}
