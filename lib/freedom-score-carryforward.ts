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
 * - Decisions 3–4: the BFC withdrawal rate (3.5%) and the BFC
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
 *   Monthly surplus is deliberately NOT carried: the BFC surplus is
 *   an aggregate, and the full calculator wants the monthly
 *   investment contribution split out. Funding approach and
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
export type CarriedValueSource = "homepage-check";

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
 *   (3.5% / 5% / 2.5%), each with source "homepage-check"
 *   (Decisions 3–4).
 * - basicFreeResults (optional, display only): the BFC's own
 *   results, so the full calculator can show "your homepage check
 *   said …" without recomputing them. Display only — never an
 *   engine input.
 * - aspiration (optional, UI only): the selected freedom
 *   aspiration, if the user picked one on the homepage.
 *
 * Deliberately NOT carried: monthly surplus (an aggregate — the
 *   full calculator wants the monthly investment contribution split
 *   out; the user enters it), monthly passive income (the BFC does
 *   not collect it), funding approach / lifestyle preference (they
 *   belong to the Blueprint carry-forward, not this one).
 */
export interface FreedomScoreCarryForwardPayload {
  /** Discriminator — always "basic-freedom-check" for this payload. */
  source: "basic-freedom-check";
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
  /** BFC withdrawal rate (3.5%), labelled "from your homepage check". */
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
}
