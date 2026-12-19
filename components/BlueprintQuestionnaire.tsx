/**
 * BlueprintQuestionnaire — the 8-step Freedom Footprint questionnaire
 * (PRD §3) plus the review screen (step 9).
 *
 * Route: /tools/freedom-blueprint (app/tools/freedom-blueprint/page.tsx).
 * Individual mode first in the UI; household inputs are collected and
 * engine-ready via Person[] + shared (partner age, per-person target
 * ages, per-person/shared ownership flags). Household PDF/timeline is
 * Phase 6 — not built here.
 *
 * Flow: carry-forward (localStorage `mmd-blueprint-carryforward-v1`,
 * read once on entry) → draft persistence (`mmd-blueprint-draft-v1`,
 * saved on every change) → validation-gated steps → review screen
 * that computes from the SAME result object the PDF will later use
 * (calculateBlueprint on the mapped inputs). The Footprint is free:
 * the review screen ends the flow with a free note and an outline
 * of the future Footprint Report — no payment, no checkout.
 *
 * Copy rules: no "you should" directives, no buy/sell/hold
 * recommendations anywhere. All figures are illustrative projections
 * from the user's own inputs and assumptions.
 */

"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BLUEPRINT_EXPENSE_CATEGORIES,
  CPF_PUBLISHED_RATES,
  RELOCATION_OPTIONS,
  RETIREMENT_LIFESTYLES,
} from "@/config/blueprint-assumptions";
import { COUNTRIES, EMPLOYMENT_STATUSES } from "@/config/freedom-assumptions";
import { calculateBlueprint } from "@/lib/blueprint-engine/engine";
import {
  BLUEPRINT_SCORE_LABEL,
  fiProgressDisplayPercent,
} from "@/lib/blueprint-engine/score";
import {
  trackBlueprintReviewed,
  trackBlueprintStarted,
  trackBlueprintStepCompleted,
} from "@/lib/analytics";
import {
  applyCarryForward,
  parseCarryForward,
} from "@/lib/blueprint-questionnaire/carryforward";
import { buildBlueprintInputs, assertCpfMirror } from "@/lib/blueprint-questionnaire/mapping";
import {
  DRAFT_KEY,
  CARRYFORWARD_KEY,
  parseStoredJson,
  readStorage,
  sanitizeQuestionnaireDraft,
  removeStorage,
  writeStorage,
} from "@/lib/blueprint-questionnaire/storage";
import {
  FUNDING_APPROACH_LABELS,
  type QuestionnaireState,
} from "@/lib/blueprint-questionnaire/types";
import { emptyQuestionnaireState } from "@/lib/blueprint-questionnaire/mapping";
import {
  validateQuestionnaire,
  validateQuestionnaireStep,
  type QuestionnaireError,
} from "@/lib/blueprint-questionnaire/validation";
import type { AsOf } from "@/lib/blueprint-engine/types";
import Wizard from "@/components/Wizard";
import BlueprintMoneyField from "@/components/BlueprintMoneyField";
import BlueprintReportOutline from "@/components/BlueprintReportOutline";
import { BlueprintResultInsightsA } from "@/components/ResultInsightsA";
import Reveal from "@/components/Reveal";
import Disclosure from "@/components/calculator/Disclosure";
import { buttonClasses } from "@/lib/button-classes";
import {
  displayComponentScore,
  formatPct as formatPctShared,
} from "@/lib/freedom-number";

export const STEP_LABELS = [
  "Profile",
  "Assets",
  "Liabilities",
  "Income",
  "Expenses",
  "Savings",
  "Retirement",
  "Assumptions",
] as const;

const REVIEW_STEP = 9;

function formatSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}

function formatPct(value: number): string {
  return formatPctShared(value);
}

const inputClass =
  "w-full rounded-lg border border-sage bg-white px-4 py-3.5 text-lg text-navy focus:border-emerald-dark focus:outline-none";
const labelClass = "font-display text-base font-bold text-navy";
const hintClass = "mt-1 text-sm text-slate";
const sectionClass = "mt-6 space-y-8";

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-8">
      <h2
        id={id}
        tabIndex={-1}
        className="font-display text-2xl font-extrabold text-navy outline-none"
      >
        {title}
      </h2>
      {intro ? (
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate">
          {intro}
        </p>
      ) : null}
      <div className={sectionClass}>{children}</div>
    </section>
  );
}

function CarriedTag({ fieldKey, carried }: { fieldKey: string; carried: Set<string> }) {
  if (!carried.has(fieldKey)) return null;
  return (
    <span className="ml-2 inline-block rounded-full bg-gold/20 px-2.5 py-0.5 align-middle text-xs font-bold text-navy">
      Carried forward from your Freedom Score
    </span>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  min,
  max,
  suffix,
}: {
  id: string;
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  hint?: string;
  error?: string | null;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {hint ? <p className={hintClass}>{hint}</p> : null}
      <div className="mt-3 flex items-center gap-2">
        <input
          id={id}
          type="number"
          value={value ?? ""}
          min={min}
          max={max}
          onChange={(e) =>
            onChange(e.target.value === "" ? null : Number(e.target.value))
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-lg border bg-white px-4 py-3.5 text-lg text-navy focus:outline-none ${
            error
              ? "border-error focus:border-error"
              : "border-sage focus:border-emerald-dark"
          }`}
        />
        {suffix ? (
          <span aria-hidden="true" className="text-lg font-bold text-navy">
            {suffix}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-bold text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  hint,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[] | readonly string[];
  hint?: string;
  error?: string | null;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {hint ? <p className={hintClass}>{hint}</p> : null}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        className={`mt-3 w-full rounded-lg border bg-white px-4 py-3.5 text-lg text-navy focus:outline-none ${
          error
            ? "border-error focus:border-error"
            : "border-sage focus:border-emerald-dark"
        }`}
      >
        {options.map((option) =>
          typeof option === "string" ? (
            <option key={option} value={option}>
              {option}
            </option>
          ) : (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ),
        )}
      </select>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-bold text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  hint,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {hint ? <p className={hintClass}>{hint}</p> : null}
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} mt-3`}
      />
    </div>
  );
}

const ASSET_LABELS: Record<string, string> = {
  cash: "Cash",
  "fixed-deposit": "Fixed deposits",
  "stocks-etfs": "Stocks and ETFs",
  bonds: "Bonds",
  "unit-trusts": "Unit trusts and funds",
  reits: "REITs",
  "investment-property": "Investment properties",
  "primary-residence": "Primary residence (the home you live in)",
  other: "Other assets",
};

const LIABILITY_LABELS: Record<string, string> = {
  mortgage: "Mortgage",
  car: "Car loan",
  personal: "Personal loans",
  "credit-card": "Credit card debt",
  other: "Other liabilities",
};

const INCOME_LABELS: Record<string, string> = {
  dividends: "Dividends",
  interest: "Interest",
  "rental": "Net rental income",
  "other-passive": "Other passive income",
  "other-retirement": "Other retirement income",
};

const RELIABILITY_OPTIONS = [
  { value: "actual", label: "Actual — received regularly" },
  { value: "estimated", label: "Estimated — an estimate or uncertain distribution" },
  { value: "future", label: "Future — starts later" },
] as const;

const OWNER_OPTIONS = [
  { value: "person-1", label: "Mine" },
  { value: "person-2", label: "My partner's" },
  { value: "shared", label: "Shared" },
] as const;

function nowAsOf(): AsOf {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export default function BlueprintQuestionnaire() {
  const [draft, setDraft] = useState<QuestionnaireState>(() =>
    emptyQuestionnaireState(),
  );
  const [step, setStep] = useState(1);
  const [loaded, setLoaded] = useState(false);
  const [asOf] = useState<AsOf | null>(() =>
    // Client date, read in the lazy initializer: during prerender
    // (server) window is undefined and asOf stays null, so no
    // prerender date is baked into the static page — the same
    // concern as the free calculator's currentYear handling.
    typeof window === "undefined" ? null : nowAsOf(),
  );
  const [stepErrors, setStepErrors] = useState<QuestionnaireError[]>([]);
  // Two-tap inline confirm for "Delete my draft" (no window.confirm
  // pattern exists in this codebase): first tap arms, second deletes.
  const [confirmDeleteDraft, setConfirmDeleteDraft] = useState(false);
  const [showStepErrors, setShowStepErrors] = useState(false);
  const [carried, setCarried] = useState<Set<string>>(new Set());
  const startedTracked = useRef(false);
  const reviewedTracked = useRef(false);
  const rowCounter = useRef(0);

  // Entry: restore the draft if one exists; otherwise apply the
  // carry-forward payload once, if the free calculator left one.
  // Deferred to the next frame (not a synchronous setState in the
  // effect body) — the same pattern the free calculator uses for its
  // client-only currentYear, and the draft must never be clobbered
  // by the empty default state on first paint.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const rawStoredDraft = parseStoredJson(readStorage(DRAFT_KEY));
      // Shape-validate the untrusted payload: a wrong-shaped draft
      // must fall back to a fresh draft, never crash the render.
      const storedDraft = sanitizeQuestionnaireDraft(rawStoredDraft);
      if (rawStoredDraft !== null && storedDraft === null) {
        setDraft(emptyQuestionnaireState());
        setLoaded(true);
        return;
      }
      if (storedDraft) {
        setDraft(storedDraft);
        setCarried(new Set(storedDraft.carriedFields ?? []));
        // Restore the step too, so a refresh resumes where the user
        // was — not just their answers. The draft payload carries
        // `step` as an extra key (see the save effect below); validate
        // it, since the stored payload is untrusted input.
        const savedStep = (storedDraft as unknown as { step?: unknown })
          .step;
        if (
          typeof savedStep === "number" &&
          Number.isInteger(savedStep) &&
          savedStep >= 1 &&
          savedStep <= REVIEW_STEP
        ) {
          setStep(savedStep);
        }
        setLoaded(true);
        return;
      }
      const payload = parseCarryForward(readStorage(CARRYFORWARD_KEY));
      if (payload) {
        const { state, carried: carriedSet } = applyCarryForward(
          payload,
          emptyQuestionnaireState(),
        );
        setDraft(state);
        setCarried(carriedSet);
        removeStorage(CARRYFORWARD_KEY);
      }
      setLoaded(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Draft persistence: once the reader has ticked the consent box on
  // step 1, every change saves, so a refresh does not lose progress.
  // Before that tick nothing is written — including answers carried
  // forward from a Freedom Score, which live in this tab only until
  // the box is ticked. Unticking, or "Delete my draft" (which resets
  // consentGiven to false), removes any stored draft and this effect
  // cannot rewrite it. The current step is saved alongside the
  // answers so a refresh resumes on the same step.
  useEffect(() => {
    if (!loaded) return;
    if (!draft.consentGiven) {
      removeStorage(DRAFT_KEY);
      return;
    }
    writeStorage(
      DRAFT_KEY,
      JSON.stringify({ ...draft, carriedFields: [...carried], step }),
    );
  }, [draft, carried, loaded, step]);

  // Step change: start the new step at the top and move focus to
  // its heading, so a long previous step does not leave the reader
  // stranded mid-page. The first loaded step (fresh or restored
  // from a draft) is not a change, so entry never steals focus.
  const previousStepRef = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (previousStepRef.current === null) {
      previousStepRef.current = step;
      return;
    }
    if (previousStepRef.current === step) return;
    previousStepRef.current = step;
    window.scrollTo({ top: 0, behavior: "auto" });
    document
      .getElementById(step === REVIEW_STEP ? "review-heading" : `step-${step}-heading`)
      ?.focus({ preventScroll: true });
  }, [loaded, step]);

  // Analytics: started once, on questionnaire mount.
  useEffect(() => {
    if (!loaded || startedTracked.current) return;
    startedTracked.current = true;
    trackBlueprintStarted();
  }, [loaded]);

  const household = draft.mode === "household";
  const personCount = household ? 2 : 1;

  function errorFor(field: string): string | null {
    if (!showStepErrors) return null;
    return stepErrors.find((e) => e.field === field)?.message ?? null;
  }

  function clearCarried(fieldKey: string): void {
    setCarried((prev) => {
      if (!prev.has(fieldKey)) return prev;
      const next = new Set(prev);
      next.delete(fieldKey);
      return next;
    });
  }

  function updateDraft(
    updater: (prev: QuestionnaireState) => QuestionnaireState,
    carriedKey?: string,
  ): void {
    if (carriedKey) clearCarried(carriedKey);
    setDraft((prev) => updater(prev));
    setShowStepErrors(false);
  }

  function updatePerson(
    index: 0 | 1,
    patch: Partial<QuestionnaireState["persons"][number]>,
    carriedKey?: string,
  ): void {
    updateDraft(
      (prev) => ({
        ...prev,
        persons: prev.persons.map((p, i) =>
          i === index ? { ...p, ...patch } : p,
        ) as QuestionnaireState["persons"],
      }),
      carriedKey,
    );
  }

  function newRowId(prefix: string): string {
    rowCounter.current += 1;
    return `${prefix}-${Date.now()}-${rowCounter.current}`;
  }

  function goNext(): void {
    if (step === REVIEW_STEP) return;
    const errors = validateQuestionnaireStep(draft, step);
    if (errors.length > 0) {
      setStepErrors(errors);
      setShowStepErrors(true);
      return;
    }
    setStepErrors([]);
    setShowStepErrors(false);
    trackBlueprintStepCompleted(step);
    setStep(step + 1);
  }

  function goBack(): void {
    if (step <= 1) return;
    setStepErrors([]);
    setShowStepErrors(false);
    setStep(step - 1);
  }

  function goToStep(target: number): void {
    setStepErrors([]);
    setShowStepErrors(false);
    setStep(target);
  }

  /** Clear the draft and the carry-forward payload; start empty. */
  function startFresh(): void {
    removeStorage(DRAFT_KEY);
    removeStorage(CARRYFORWARD_KEY);
    setDraft(emptyQuestionnaireState());
    setCarried(new Set());
    setStepErrors([]);
    setShowStepErrors(false);
    reviewedTracked.current = false;
    setConfirmDeleteDraft(false);
    setStep(1);
  }

  // Review computation: the same result object the PDF will later
  // use. Recomputes from state on every edit, so review edits
  // propagate to the figures shown.
  const review = useMemo(() => {
    if (!asOf) return null;
    const errors = validateQuestionnaire(draft, asOf);
    if (errors.length > 0) return { ok: false as const, errors };
    const inputs = buildBlueprintInputs(draft, asOf);
    assertCpfMirror(inputs);
    const outcome = calculateBlueprint(inputs);
    if (!outcome.ok) {
      return {
        ok: false as const,
        errors: outcome.errors.map((e) => ({
          field: e.path,
          step: 8,
          message: e.message,
        })),
      };
    }
    return { ok: true as const, result: outcome.result, inputs };
  }, [draft, asOf]);

  // Analytics: reviewed once per run, on a genuine ok:true result.
  useEffect(() => {
    if (step !== REVIEW_STEP || reviewedTracked.current) return;
    if (!review || !review.ok) return;
    reviewedTracked.current = true;
    trackBlueprintReviewed({
      freedom_date_label: review.result.freedomDateLabel,
      score_total: review.result.score.total,
    });
  }, [step, review]);

  const nextLabel =
    step === 8 ? "Review my plan" : "Continue";

  if (!loaded) {
    return (
      <p className="mt-6 text-base text-slate">
        Loading your questionnaire…
      </p>
    );
  }

  const expenseTotals = draft.expenses.reduce(
    (totals, row) => ({
      essential: totals.essential + (row.essential ?? 0),
      desired: totals.desired + (row.desired ?? 0),
    }),
    { essential: 0, desired: 0 },
  );

  return (
    <div>
      {carried.size > 0 && (
        <div className="border-l-2 border-gold pl-4">
          <p className="text-sm font-bold text-navy">
            {draft.carrySource === "basic-freedom-check"
              ? "Carried forward from your Freedom Number quick check"
              : "Carried forward from your Freedom Score"}
          </p>
          <Disclosure title="What was carried forward" className="mt-2 border-t-0">
          <p className="text-sm leading-relaxed text-slate">
            {draft.carrySource === "basic-freedom-check" ? (
              <>
                Your age, investable assets and assumptions from the
                Freedom Number quick check are already filled in below and
                marked “Carried forward”. Check them and fill in
                anything that starts empty — the check only asked for
                four figures and three assumptions.
              </>
            ) : (
              <>
                Answers you gave in the free calculator are already
                filled in below and marked “Carried forward”. Check
                them, split the CPF lump into OA and SA/RA in Step 2,
                and fill in anything that starts empty — the free
                calculator never asked for it.
              </>
            )}
          </p>
          </Disclosure>
          <button
            type="button"
            onClick={startFresh}
            className="mt-3 rounded-full border border-navy bg-white px-5 py-2.5 text-sm font-bold text-navy pressable hover:border-emerald-dark"
          >
            Start fresh instead
          </button>
        </div>
      )}
      {draft.freeResults && step === 1 && (
        <p className="mt-4 text-sm leading-relaxed text-slate">
          Your Freedom Score was{" "}
          <strong className="text-navy">
            {draft.freeResults.freedomScore} / 100
          </strong>
          {draft.freeResults.projectedFreedomAge !== null
            ? `, with a projected Freedom Age of ${draft.freeResults.projectedFreedomAge}`
            : ", with no projected Freedom Age yet"}
          . Your plan builds on those answers.
        </p>
      )}
      {/* Basic Freedom Check continuity (redesign Phase 4): the check
          produces no 0–100 score, so this paragraph names the Freedom
          Number instead — and confirms the funding approach when one
          was chosen. */}
      {draft.basicFreeResults && step === 1 && (
        <p className="mt-4 text-sm leading-relaxed text-slate">
          Your Freedom Number quick check estimated a Freedom Number of{" "}
          <strong className="text-navy">
            {draft.basicFreeResults.freedomNumber !== null
              ? formatSGD(draft.basicFreeResults.freedomNumber)
              : "—"}
          </strong>
          {draft.basicFreeResults.projectedFreedomAge !== null
            ? `, with a projected Freedom Age of ${draft.basicFreeResults.projectedFreedomAge}`
            : ", with no projected Freedom Age yet"}
          {draft.fundingApproach !== null &&
            `. Your preferred funding approach is ${FUNDING_APPROACH_LABELS[draft.fundingApproach].toLowerCase()}`}
          . Your plan builds on those answers.
        </p>
      )}

      <div className="mt-6">
        <Wizard
          steps={[...STEP_LABELS]}
          currentStep={step}
          finalStepLabel="Review"
          estimate="About 5–8 minutes"
          onBack={step > 1 ? goBack : null}
          onNext={goNext}
          nextLabel={nextLabel}
          hideNext={step === REVIEW_STEP}
        >
          {step === 1 && (
            <Section
              id="step-1-heading"
              title="Profile"
              intro="Who this plan is for. Individual mode first — choose household below if the plan covers two people."
            >
              <div>
                <p className={labelClass}>Who is this plan for?</p>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    aria-pressed={draft.mode === "individual"}
                    onClick={() =>
                      updateDraft((prev) => ({ ...prev, mode: "individual" }), "mode")
                    }
                    className={`flex-1 rounded-xl border px-5 py-4 text-left font-display text-base font-bold pressable ${
                      draft.mode === "individual"
                        ? "border-emerald bg-emerald/10 text-navy"
                        : "border-sage bg-white text-navy hover:border-navy"
                    }`}
                  >
                    Just me
                    <span className="mt-1 block text-sm font-normal text-slate">
                      One person, one set of answers.
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={draft.mode === "household"}
                    onClick={() =>
                      updateDraft((prev) => ({ ...prev, mode: "household" }), "mode")
                    }
                    className={`flex-1 rounded-xl border px-5 py-4 text-left font-display text-base font-bold pressable ${
                      draft.mode === "household"
                        ? "border-emerald bg-emerald/10 text-navy"
                        : "border-sage bg-white text-navy hover:border-navy"
                    }`}
                  >
                    Me and my partner
                    <CarriedTag fieldKey="mode" carried={carried} />
                    <span className="mt-1 block text-sm font-normal text-slate">
                      Two people, shared household figures. Each person
                      keeps their own age, income, CPF and retirement age.
                    </span>
                  </button>
                </div>
              </div>

              <div className="border-t border-sage/80 pt-6">
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={draft.consentGiven}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        consentGiven: e.target.checked,
                      }))
                    }
                    aria-invalid={errorFor("consentGiven") ? true : undefined}
                    aria-describedby={
                      errorFor("consentGiven") ? "consent-error" : undefined
                    }
                    className="mt-1 h-5 w-5 shrink-0 accent-emerald"
                  />
                  <span className="text-sm leading-relaxed text-slate">
                    <strong className="text-navy">
                      I understand my answers are stored on this device to
                      build my Freedom plan.
                    </strong>{" "}
                    Once I tick this box, my answers are saved in this
                    browser as I go, so I can come back to them, and I can
                    delete the draft at any time. Your inputs stay in your
                    browser and are never sent to us or included in
                    analytics. Analytics records usage events and, when you
                    finish, a banded result — a score band and a five-year
                    date band, never your typed figures. Accepting analytics cookies ties that record to a
 cookie identifier; if you decline, Google may still receive
                    limited cookieless signals, and Vercel Analytics records
                    page views either way. See
                    our{" "}
                    <Link
                      href="/legal/privacy"
                      className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                    >
                      Privacy Policy
                    </Link>
                    . This is separate from newsletter emails — I am not
                    signing up for emails by continuing.
                  </span>
                </label>
                {errorFor("consentGiven") ? (
                  <p id="consent-error" role="alert" className="mt-2 text-sm font-bold text-error">
                    {errorFor("consentGiven")}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <SelectField
                    id="country"
                    label="Country of residence"
                    value={draft.country}
                    onChange={(value) =>
                      updateDraft((prev) => ({ ...prev, country: value }), "country")
                    }
                    options={COUNTRIES}
                    error={errorFor("country")}
                  />
                  <CarriedTag fieldKey="country" carried={carried} />
                </div>
                <SelectField
                  id="employment-status"
                  label="Employment status"
                  value={draft.employmentStatus}
                  onChange={(value) =>
                    updateDraft((prev) => ({ ...prev, employmentStatus: value }))
                  }
                  options={EMPLOYMENT_STATUSES}
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <NumberField
                    id="age"
                    label="Your age"
                    value={draft.persons[0].age}
                    onChange={(value) =>
                      updatePerson(0, { age: value }, "persons[0].age")
                    }
                    error={errorFor("persons[0].age")}
                    min={18}
                    max={100}
                    suffix="years"
                  />
                  <CarriedTag fieldKey="persons[0].age" carried={carried} />
                </div>
                <div>
                  <NumberField
                    id="target-age"
                    label="Target freedom age"
                    value={draft.persons[0].targetFreedomAge}
                    onChange={(value) =>
                      updatePerson(0, { targetFreedomAge: value }, "persons[0].targetFreedomAge")
                    }
                    hint="The age you would like to become work-optional. You will re-confirm it in Step 7 — it is one field, not two."
                    error={errorFor("persons[0].targetFreedomAge")}
                    min={18}
                    max={100}
                    suffix="years"
                  />
                  <CarriedTag fieldKey="persons[0].targetFreedomAge" carried={carried} />
                </div>
              </div>

              {household && (
                <div className="grid gap-6 sm:grid-cols-2">
                  <NumberField
                    id="partner-age"
                    label="Your partner's age"
                    value={draft.persons[1].age}
                    onChange={(value) => updatePerson(1, { age: value })}
                    error={errorFor("persons[1].age")}
                    min={18}
                    max={100}
                    suffix="years"
                  />
                  <NumberField
                    id="partner-target-age"
                    label="Your partner's target freedom age"
                    value={draft.persons[1].targetFreedomAge}
                    onChange={(value) =>
                      updatePerson(1, { targetFreedomAge: value })
                    }
                    hint="Partners can retire at different ages — the plan keeps each person's date separate."
                    error={errorFor("persons[1].targetFreedomAge")}
                    min={18}
                    max={100}
                    suffix="years"
                  />
                </div>
              )}

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <NumberField
                    id="dependants"
                    label="Dependants"
                    value={draft.dependants}
                    onChange={(value) =>
                      updateDraft((prev) => ({ ...prev, dependants: value }), "dependants")
                    }
                    hint="Children or others who depend on your household financially."
                    error={errorFor("dependants")}
                    min={0}
                    max={20}
                  />
                  <CarriedTag fieldKey="dependants" carried={carried} />
                </div>
                <SelectField
                  id="lifestyle"
                  label="Retirement lifestyle"
                  value={draft.lifestyle}
                  onChange={(value) =>
                    updateDraft((prev) => ({ ...prev, lifestyle: value }))
                  }
                  options={[
                    { value: "", label: "Choose one (optional)" },
                    ...RETIREMENT_LIFESTYLES.map((label) => ({
                      value: label,
                      label,
                    })),
                  ]}
                />
              </div>

              <TextField
                id="dependants-note"
                label="Dependants — ages or stages (optional)"
                value={draft.dependantsNote}
                onChange={(value) =>
                  updateDraft((prev) => ({ ...prev, dependantsNote: value }))
                }
                hint="For example, “two children, 8 and 12”."
                placeholder="Ages or school stages"
              />
              <TextField
                id="education-commitments"
                label="Future education commitments (optional)"
                value={draft.educationCommitments}
                onChange={(value) =>
                  updateDraft((prev) => ({ ...prev, educationCommitments: value }))
                }
                hint="University fees, overseas study, or other education costs you expect to fund."
                placeholder="What you expect to fund, and roughly when"
              />
            </Section>
          )}

          {step === 2 && (
            <Section
              id="step-2-heading"
              title="Assets"
              intro="What the household owns today. Enter 0 where an item does not apply — an empty field means “not entered yet”, not zero."
            >
              {draft.carriedCpfLump !== null && (
                <div className="border-l-2 border-gold pl-4">
                  <p className="text-sm font-bold text-navy">
                    Your Freedom Score recorded {formatSGD(draft.carriedCpfLump)} total CPF
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate">
                    The free calculator kept CPF as one lump. Split it into
                    OA and SA/RA below — the plan needs the split, and the
                    same figures feed both your CPF modelling and your net
                    worth, so they always agree.
                  </p>
                </div>
              )}
              {Array.from({ length: personCount }, (_, i) => i as 0 | 1).map(
                (i) => (
                  <div key={i} className="border-t border-sage/80 pt-6">
                    <h3 className="font-display text-lg font-extrabold text-navy">
                      {i === 0 ? "Your CPF" : "Your partner's CPF"}
                    </h3>
                    <div className="mt-4 grid gap-6 sm:grid-cols-2">
                      <div>
                        <BlueprintMoneyField
                          id={`cpf-oa-${i}`}
                          label="CPF Ordinary Account (OA)"
                          value={draft.persons[i].cpfOa}
                          onChange={(value) =>
                            updatePerson(i, { cpfOa: value }, `persons[${i}].cpfOa`)
                          }
                          hint="Balance today. Accessible from age 55 in the plan."
                          error={errorFor(`persons[${i}].cpfOa`)}
                        />
                        <CarriedTag fieldKey={`persons[${i}].cpf`} carried={carried} />
                      </div>
                      <BlueprintMoneyField
                        id={`cpf-sa-ra-${i}`}
                        label="CPF Special / Retirement Account (SA/RA)"
                        value={draft.persons[i].cpfSaRa}
                        onChange={(value) =>
                          updatePerson(i, { cpfSaRa: value }, `persons[${i}].cpfSaRa`)
                        }
                        hint="Balance today. Treated as annuitised once CPF LIFE starts."
                        error={errorFor(`persons[${i}].cpfSaRa`)}
                      />
                    </div>
                  </div>
                ),
              )}
              {draft.assets.map((row) => (
                <div key={row.kind}>
                  <BlueprintMoneyField
                    id={`asset-${row.kind}`}
                    label={ASSET_LABELS[row.kind]}
                    value={row.value}
                    onChange={(value) =>
                      updateDraft(
                        (prev) => ({
                          ...prev,
                          assets: prev.assets.map((a) =>
                            a.kind === row.kind ? { ...a, value } : a,
                          ),
                        }),
                        `assets.${row.kind}`,
                      )
                    }
                    hint={
                      row.kind === "stocks-etfs"
                        ? "Carried as one lump from your Freedom Score — split it across Stocks and ETFs, Bonds, Unit trusts and REITs if it spans several kinds."
                        : row.kind === "primary-residence"
                          ? "Counts towards net worth, but not towards investable assets — the plan does not treat your home as spendable unless you sell it."
                          : row.kind === "other"
                            ? "Property, business value, or anything else. Choose how easily it could be turned into cash."
                            : undefined
                    }
                    error={errorFor(`assets.${row.kind}`)}
                  />
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                    {household && (
                      <div className="flex-1">
                        <SelectField
                          id={`asset-owner-${row.kind}`}
                          label="Owner"
                          value={row.owner}
                          onChange={(value) =>
                            updateDraft((prev) => ({
                              ...prev,
                              assets: prev.assets.map((a) =>
                                a.kind === row.kind
                                  ? { ...a, owner: value as typeof a.owner }
                                  : a,
                              ),
                            }))
                          }
                          options={OWNER_OPTIONS}
                        />
                      </div>
                    )}
                    {row.kind === "other" && (
                      <div className="flex-1">
                        <SelectField
                          id="asset-other-liquidity"
                          label="How easily could this be turned into cash?"
                          value={row.liquidity}
                          onChange={(value) =>
                            updateDraft((prev) => ({
                              ...prev,
                              assets: prev.assets.map((a) =>
                                a.kind === "other"
                                  ? { ...a, liquidity: value as typeof a.liquidity }
                                  : a,
                              ),
                            }))
                          }
                          options={[
                            { value: "liquid", label: "Liquid — sellable quickly" },
                            { value: "illiquid", label: "Illiquid — slow or hard to sell" },
                          ]}
                          hint="Only liquid “other” assets count as investable."
                        />
                      </div>
                    )}
                  </div>
                  <CarriedTag fieldKey={`assets.${row.kind}`} carried={carried} />
                </div>
              ))}
            </Section>
          )}

          {step === 3 && (
            <Section
              id="step-3-heading"
              title="Liabilities"
              intro="What the household owes. A balance of 0 means no liability. Where a liability exists, its rate, monthly repayment and remaining tenure are all required — there are no hidden defaults for them."
            >
              {draft.liabilities.map((row) => (
                <div
                  key={row.kind}
                  className="border-t border-sage/80 pt-6"
                >
                  <BlueprintMoneyField
                    id={`liability-${row.kind}`}
                    label={LIABILITY_LABELS[row.kind]}
                    value={row.balance}
                    onChange={(value) =>
                      updateDraft(
                        (prev) => ({
                          ...prev,
                          liabilities: prev.liabilities.map((l) =>
                            l.kind === row.kind ? { ...l, balance: value } : l,
                          ),
                        }),
                        `liabilities.${row.kind}`,
                      )
                    }
                    hint={
                      row.kind === "personal"
                        ? "Carried from your other loans — if this is a car loan, move the amount to the car loan row."
                        : undefined
                    }
                    error={errorFor(`liabilities.${row.kind}.balance`)}
                  />
                  <CarriedTag fieldKey={`liabilities.${row.kind}`} carried={carried} />
                  {row.balance !== null && row.balance > 0 && (
                    <div className="mt-4 grid gap-6 sm:grid-cols-3">
                      <BlueprintMoneyField
                        id={`liability-rate-${row.kind}`}
                        label="Interest rate"
                        value={row.annualRate}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            liabilities: prev.liabilities.map((l) =>
                              l.kind === row.kind
                                ? { ...l, annualRate: value }
                                : l,
                            ),
                          }))
                        }
                        toDisplay={(v) => v * 100}
                        fromDisplay={(v) => v / 100}
                        prefix=""
                        suffix="%"
                        error={errorFor(`liabilities.${row.kind}.annualRate`)}
                      />
                      <BlueprintMoneyField
                        id={`liability-repayment-${row.kind}`}
                        label="Monthly repayment"
                        value={row.monthlyRepayment}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            liabilities: prev.liabilities.map((l) =>
                              l.kind === row.kind
                                ? { ...l, monthlyRepayment: value }
                                : l,
                            ),
                          }))
                        }
                        error={errorFor(`liabilities.${row.kind}.monthlyRepayment`)}
                      />
                      <NumberField
                        id={`liability-tenure-${row.kind}`}
                        label="Remaining tenure"
                        value={row.remainingYears}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            liabilities: prev.liabilities.map((l) =>
                              l.kind === row.kind
                                ? { ...l, remainingYears: value }
                                : l,
                            ),
                          }))
                        }
                        error={errorFor(`liabilities.${row.kind}.remainingYears`)}
                        min={0}
                        max={50}
                        suffix="years"
                      />
                    </div>
                  )}
                  {household && row.balance !== null && row.balance > 0 && (
                    <div className="mt-4">
                      <SelectField
                        id={`liability-owner-${row.kind}`}
                        label="Owner"
                        value={row.owner}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            liabilities: prev.liabilities.map((l) =>
                              l.kind === row.kind
                                ? { ...l, owner: value as typeof l.owner }
                                : l,
                            ),
                          }))
                        }
                        options={OWNER_OPTIONS}
                      />
                    </div>
                  )}
                </div>
              ))}
            </Section>
          )}

          {step === 4 && (
            <Section
              id="step-4-heading"
              title="Income"
              intro="Income while working, and income that continues into retirement. Employment and business income stop at retirement in the plan; passive and retirement income do not."
            >
              {Array.from({ length: personCount }, (_, i) => i as 0 | 1).map(
                (i) => (
                  <div key={i} className="border-t border-sage/80 pt-6">
                    <h3 className="font-display text-lg font-extrabold text-navy">
                      {i === 0 ? "Your working income" : "Your partner's working income"}
                    </h3>
                    <div className="mt-4 grid gap-6 sm:grid-cols-3">
                      <div>
                        <BlueprintMoneyField
                          id={`employment-${i}`}
                          label="Employment income"
                          value={draft.persons[i].employmentIncomeMonthly}
                          onChange={(value) =>
                            updatePerson(i, { employmentIncomeMonthly: value }, `persons[${i}].employmentIncomeMonthly`)
                          }
                          hint="Monthly take-home pay."
                          error={errorFor(`persons[${i}].employmentIncomeMonthly`)}
                        />
                        <CarriedTag fieldKey={`persons[${i}].employmentIncomeMonthly`} carried={carried} />
                      </div>
                      <BlueprintMoneyField
                        id={`other-active-${i}`}
                        label="Other active income"
                        value={draft.persons[i].otherActiveIncomeMonthly}
                        onChange={(value) =>
                          updatePerson(i, { otherActiveIncomeMonthly: value }, `persons[${i}].otherActiveIncomeMonthly`)
                        }
                        hint="Counted with employment income — both stop at retirement."
                        error={errorFor(`persons[${i}].otherActiveIncomeMonthly`)}
                      />
                      <div>
                        <BlueprintMoneyField
                          id={`business-${i}`}
                          label="Business income"
                          value={draft.persons[i].businessIncomeMonthly}
                          onChange={(value) =>
                            updatePerson(i, { businessIncomeMonthly: value }, `persons[${i}].businessIncomeMonthly`)
                          }
                          hint="Working income, not passive income — it stops at retirement."
                          error={errorFor(`persons[${i}].businessIncomeMonthly`)}
                        />
                        <CarriedTag fieldKey={`persons[${i}].businessIncomeMonthly`} carried={carried} />
                      </div>
                    </div>
                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      <BlueprintMoneyField
                        id={`cpf-life-${i}`}
                        label="CPF LIFE estimate"
                        value={draft.persons[i].cpfLifeEstimateMonthly}
                        onChange={(value) =>
                          updatePerson(i, { cpfLifeEstimateMonthly: value })
                        }
                        hint="Your own monthly CPF LIFE payout estimate, if you have one. There is no built-in estimator — leave empty if you do not have an estimate."
                        error={errorFor(`persons[${i}].cpfLifeEstimateMonthly`)}
                      />
                      {draft.persons[i].cpfLifeEstimateMonthly !== null &&
                        draft.persons[i].cpfLifeEstimateMonthly > 0 && (
                          <SelectField
                            id={`cpf-life-start-${i}`}
                            label="CPF LIFE start age"
                            value={String(draft.persons[i].cpfLifeStartAge)}
                            onChange={(value) =>
                              updatePerson(i, {
                                cpfLifeStartAge:
                                  value === "70" ? 70 : 65,
                              })
                            }
                            options={[
                              { value: "65", label: "65" },
                              { value: "70", label: "70" },
                            ]}
                            hint="Once CPF LIFE starts, the SA/RA balance is treated as annuitised — the same money is not counted twice."
                          />
                        )}
                    </div>
                  </div>
                ),
              )}
              {draft.income.map((row) => (
                <div key={row.kind}>
                  <BlueprintMoneyField
                    id={`income-${row.kind}`}
                    label={`${INCOME_LABELS[row.kind]} (per month)`}
                    value={row.monthlyAmount}
                    onChange={(value) =>
                      updateDraft(
                        (prev) => ({
                          ...prev,
                          income: prev.income.map((line) =>
                            line.kind === row.kind
                              ? { ...line, monthlyAmount: value }
                              : line,
                          ),
                        }),
                        `income.${row.kind}`,
                      )
                    }
                    hint={
                      row.kind === "other-retirement"
                        ? "Other retirement income starts at the target freedom age unless you say otherwise in Step 6."
                        : undefined
                    }
                    error={errorFor(`income.${row.kind}`)}
                  />
                  <CarriedTag fieldKey={`income.${row.kind}`} carried={carried} />
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                    <div className="flex-1">
                      <SelectField
                        id={`income-reliability-${row.kind}`}
                        label="How reliable is this income?"
                        value={row.reliability}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            income: prev.income.map((line) =>
                              line.kind === row.kind
                                ? { ...line, reliability: value as typeof line.reliability }
                                : line,
                            ),
                          }))
                        }
                        options={RELIABILITY_OPTIONS}
                      />
                    </div>
                    {household && (
                      <div className="flex-1">
                        <SelectField
                          id={`income-owner-${row.kind}`}
                          label="Owner"
                          value={row.owner}
                          onChange={(value) =>
                            updateDraft((prev) => ({
                              ...prev,
                              income: prev.income.map((line) =>
                                line.kind === row.kind
                                  ? { ...line, owner: value as typeof line.owner }
                                  : line,
                              ),
                            }))
                          }
                          options={OWNER_OPTIONS}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </Section>
          )}

          {step === 5 && (
            <Section
              id="step-5-heading"
              title="Expenses"
              intro="Monthly spending in today's dollars, by category. For each category, enter the essential figure and the desired (total) figure — desired includes essential, so desired must cover essential. A category with a desired figure but no essential figure counts fully as essential."
            >
              {draft.carriedExpenseTotals && (
                <div className="border-l-2 border-gold pl-4">
                  <p className="text-sm leading-relaxed text-slate">
                    Your Freedom Score totals were essential{" "}
                    <strong className="text-navy">
                      {formatSGD(draft.carriedExpenseTotals.essential)}
                    </strong>{" "}
                    and desired{" "}
                    <strong className="text-navy">
                      {formatSGD(draft.carriedExpenseTotals.desired)}
                    </strong>{" "}
                    a month — different from the category breakdown below,
                    because the totals were edited separately there. The
                    category figures are what the plan uses; adjust them
                    until the totals below match what you expect.
                  </p>
                </div>
              )}
              {household && (
                <p className="text-sm leading-relaxed text-slate">
                  Household expenses are collected once, as shared — the
                  plan counts them once, not once per person.
                </p>
              )}
              {draft.expenses.map((row) => {
                const category = BLUEPRINT_EXPENSE_CATEGORIES.find(
                  (c) => c.id === row.id,
                );
                return (
                  <div
                    key={row.id}
                    className="border-t border-sage/80 pt-6"
                  >
                    <h3 className="font-display text-lg font-extrabold text-navy">
                      {category?.label ?? row.id}
                      <CarriedTag fieldKey={`expenses.${row.id}`} carried={carried} />
                    </h3>
                    <div className="mt-4 grid gap-6 sm:grid-cols-2">
                      <BlueprintMoneyField
                        id={`expense-essential-${row.id}`}
                        label="Essential (per month)"
                        value={row.essential}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            expenses: prev.expenses.map((e) =>
                              e.id === row.id ? { ...e, essential: value } : e,
                            ),
                          }))
                        }
                        error={errorFor(`expenses.${row.id}.essential`)}
                      />
                      <BlueprintMoneyField
                        id={`expense-desired-${row.id}`}
                        label="Desired — total (per month)"
                        value={row.desired}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            expenses: prev.expenses.map((e) =>
                              e.id === row.id ? { ...e, desired: value } : e,
                            ),
                          }))
                        }
                        hint="Total desired spending for this category, including the essential part."
                        error={errorFor(`expenses.${row.id}.desired`)}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="border-y border-sage/80 py-4">
                <p className="text-base text-navy">
                  Totals: essential{" "}
                  <strong>{formatSGD(expenseTotals.essential)}</strong> a
                  month · desired{" "}
                  <strong>{formatSGD(expenseTotals.desired)}</strong> a month
                </p>
              </div>
              {errorFor("expenses") ? (
                <p role="alert" className="text-sm font-bold text-error">
                  {errorFor("expenses")}
                </p>
              ) : null}
            </Section>
          )}

          {step === 6 && (
            <Section
              id="step-6-heading"
              title="Savings and investments"
              intro="What you set aside each month, and what you expect to receive later. Stated monthly savings and investment are recorded as stated — the plan's actual monthly contribution is derived from income minus spending, so the two are never added twice."
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <BlueprintMoneyField
                  id="monthly-savings"
                  label="Monthly savings"
                  value={draft.monthlySavings}
                  onChange={(value) =>
                    updateDraft((prev) => ({ ...prev, monthlySavings: value }))
                  }
                  hint="Cash set aside each month."
                  error={errorFor("savings.monthlySavings")}
                />
                <BlueprintMoneyField
                  id="monthly-investment"
                  label="Monthly investment contribution"
                  value={draft.monthlyInvestment}
                  onChange={(value) =>
                    updateDraft((prev) => ({ ...prev, monthlyInvestment: value }))
                  }
                  hint="Invested each month, separate from cash savings."
                  error={errorFor("savings.monthlyInvestment")}
                />
              </div>

              <div>
                <h3 className="font-display text-lg font-extrabold text-navy">
                  Expected additional lump sums
                </h3>
                <p className={hintClass}>
                  Bonuses, inheritances, or other one-off receipts. The age
                  is measured against the first person&apos;s age.
                </p>
                <div className="mt-4 space-y-4">
                  {draft.lumpSums.map((lump) => (
                    <div
                      key={lump.id}
                      className="grid gap-4 border-t border-sage/80 pt-6 sm:grid-cols-[1fr_140px_auto] sm:items-end"
                    >
                      <BlueprintMoneyField
                        id={`lump-amount-${lump.id}`}
                        label="Amount"
                        value={lump.amount}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            lumpSums: prev.lumpSums.map((l) =>
                              l.id === lump.id ? { ...l, amount: value } : l,
                            ),
                          }))
                        }
                        error={errorFor(`savings.lumpSums.${lump.id}`)}
                      />
                      <NumberField
                        id={`lump-age-${lump.id}`}
                        label="At age"
                        value={lump.atAge}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            lumpSums: prev.lumpSums.map((l) =>
                              l.id === lump.id ? { ...l, atAge: value } : l,
                            ),
                          }))
                        }
                        error={errorFor(`savings.lumpSums.${lump.id}.atAge`)}
                        min={18}
                        max={100}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            lumpSums: prev.lumpSums.filter(
                              (l) => l.id !== lump.id,
                            ),
                          }))
                        }
                        className="rounded-full border border-sage bg-white px-5 py-3 text-sm font-bold text-navy pressable hover:border-error hover:text-error"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      lumpSums: [
                        ...prev.lumpSums,
                        { id: newRowId("lump"), amount: null, atAge: null },
                      ],
                    }))
                  }
                  className={buttonClasses({ variant: "outline", size: "sm", className: "mt-4 pressable" })}
                >
                  + Add a lump sum
                </button>
              </div>

              <div>
                <h3 className="font-display text-lg font-extrabold text-navy">
                  Expected future income changes
                </h3>
                <p className={hintClass}>
                  A raise, a new income stream, or an income change you
                  expect. Income is otherwise flat in the plan unless you
                  list a change here.
                </p>
                <div className="mt-4 space-y-4">
                  {draft.futureIncomeChanges.map((line) => (
                    <div
                      key={line.id}
                      className="grid gap-4 border-t border-sage/80 pt-6 sm:grid-cols-2"
                    >
                      <SelectField
                        id={`future-kind-${line.id}`}
                        label="Kind"
                        value={line.kind}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            futureIncomeChanges: prev.futureIncomeChanges.map((l) =>
                              l.id === line.id
                                ? { ...l, kind: value as typeof l.kind }
                                : l,
                            ),
                          }))
                        }
                        options={Object.entries(INCOME_LABELS).map(
                          ([value, label]) => ({ value, label }),
                        )}
                      />
                      <BlueprintMoneyField
                        id={`future-amount-${line.id}`}
                        label="Monthly amount"
                        value={line.monthlyAmount}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            futureIncomeChanges: prev.futureIncomeChanges.map((l) =>
                              l.id === line.id
                                ? { ...l, monthlyAmount: value }
                                : l,
                            ),
                          }))
                        }
                        error={errorFor(`savings.futureIncomeChanges.${line.id}`)}
                      />
                      <SelectField
                        id={`future-reliability-${line.id}`}
                        label="Reliability"
                        value={line.reliability}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            futureIncomeChanges: prev.futureIncomeChanges.map((l) =>
                              l.id === line.id
                                ? { ...l, reliability: value as typeof l.reliability }
                                : l,
                            ),
                          }))
                        }
                        options={RELIABILITY_OPTIONS}
                      />
                      <NumberField
                        id={`future-start-${line.id}`}
                        label="Starts at age"
                        value={line.startAge}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            futureIncomeChanges: prev.futureIncomeChanges.map((l) =>
                              l.id === line.id ? { ...l, startAge: value } : l,
                            ),
                          }))
                        }
                        error={errorFor(`savings.futureIncomeChanges.${line.id}.startAge`)}
                        min={18}
                        max={100}
                      />
                      {household && (
                        <SelectField
                          id={`future-owner-${line.id}`}
                          label="Owner"
                          value={line.owner}
                          onChange={(value) =>
                            updateDraft((prev) => ({
                              ...prev,
                              futureIncomeChanges: prev.futureIncomeChanges.map((l) =>
                                l.id === line.id
                                  ? { ...l, owner: value as typeof l.owner }
                                  : l,
                              ),
                            }))
                          }
                          options={OWNER_OPTIONS}
                        />
                      )}
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              futureIncomeChanges:
                                prev.futureIncomeChanges.filter(
                                  (l) => l.id !== line.id,
                                ),
                            }))
                          }
                          className="rounded-full border border-sage bg-white px-5 py-3 text-sm font-bold text-navy pressable hover:border-error hover:text-error"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      futureIncomeChanges: [
                        ...prev.futureIncomeChanges,
                        {
                          id: newRowId("future-income"),
                          kind: "other-passive",
                          monthlyAmount: null,
                          reliability: "estimated",
                          startAge: null,
                          owner: "person-1",
                        },
                      ],
                    }))
                  }
                  className={buttonClasses({ variant: "outline", size: "sm", className: "mt-4 pressable" })}
                >
                  + Add a future income change
                </button>
              </div>

              <div className="border-t border-sage/80 pt-6">
                <h3 className="font-display text-lg font-extrabold text-navy">
                  Optional future asset proceeds
                </h3>
                <p className={hintClass}>
                  For example, selling an investment property. Proceeds are
                  added to the plan only when you tick “Include these
                  proceeds in the plan”.
                </p>
                <div className="mt-4 grid gap-6 sm:grid-cols-2">
                  <BlueprintMoneyField
                    id="property-proceeds-amount"
                    label="Net proceeds expected"
                    value={draft.propertyProceedsAmount}
                    onChange={(value) =>
                      updateDraft((prev) => ({
                        ...prev,
                        propertyProceedsAmount: value,
                      }))
                    }
                    error={errorFor("assumptions.propertyProceeds.amount")}
                  />
                  <NumberField
                    id="property-proceeds-age"
                    label="At age"
                    value={draft.propertyProceedsAtAge}
                    onChange={(value) =>
                      updateDraft((prev) => ({
                        ...prev,
                        propertyProceedsAtAge: value,
                      }))
                    }
                    error={errorFor("assumptions.propertyProceeds.atAge")}
                    min={18}
                    max={100}
                  />
                </div>
                <label className="mt-4 flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={draft.propertyProceedsInclude}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        propertyProceedsInclude: e.target.checked,
                      }))
                    }
                    className="mt-1 h-5 w-5 shrink-0 accent-emerald"
                  />
                  <span className="text-sm leading-relaxed text-slate">
                    Include these proceeds in the plan
                  </span>
                </label>
              </div>
            </Section>
          )}

          {step === 7 && (
            <Section
              id="step-7-heading"
              title="Retirement preferences"
              intro="How you would like retirement to look. Your target freedom age from Step 1 is shown again here so you can re-confirm or change it — it is the same field, not a second copy."
            >
              {Array.from({ length: personCount }, (_, i) => i as 0 | 1).map(
                (i) => (
                  <div key={i} className="border-t border-sage/80 pt-6">
                    <h3 className="font-display text-lg font-extrabold text-navy">
                      {i === 0 ? "Your retirement" : "Your partner's retirement"}
                    </h3>
                    <div className="mt-4 grid gap-6 sm:grid-cols-2">
                      <NumberField
                        id={`confirm-target-${i}`}
                        label="Target freedom age (re-confirm)"
                        value={draft.persons[i].targetFreedomAge}
                        onChange={(value) =>
                          updatePerson(i, { targetFreedomAge: value }, `persons[${i}].targetFreedomAge`)
                        }
                        error={errorFor(`persons[${i}].targetFreedomAge`)}
                        min={18}
                        max={100}
                        suffix="years"
                      />
                      <SelectField
                        id={`retirement-mode-${i}`}
                        label="Full or partial retirement"
                        value={draft.persons[i].retirementMode}
                        onChange={(value) =>
                          updatePerson(i, {
                            retirementMode:
                              value === "partial" ? "partial" : "full",
                          })
                        }
                        options={[
                          { value: "full", label: "Full — stop working" },
                          { value: "partial", label: "Partial — keep earning some income" },
                        ]}
                      />
                    </div>
                    <div className="mt-4 grid gap-6 sm:grid-cols-2">
                      <BlueprintMoneyField
                        id={`part-time-${i}`}
                        label="Part-time income after retirement (per month)"
                        value={draft.persons[i].partTimeIncomeMonthly}
                        onChange={(value) =>
                          updatePerson(i, { partTimeIncomeMonthly: value })
                        }
                        hint="Enter 0 if none."
                        error={errorFor(`persons[${i}].retirement.partTimeIncomeMonthly`)}
                      />
                      <NumberField
                        id={`part-time-end-${i}`}
                        label="Part-time income stops at age (optional)"
                        value={draft.persons[i].partTimeEndAge}
                        onChange={(value) =>
                          updatePerson(i, { partTimeEndAge: value })
                        }
                        hint="Leave empty to continue to the plan-until age."
                        error={errorFor(`persons[${i}].retirement.partTimeEndAge`)}
                        min={18}
                        max={100}
                      />
                    </div>
                    <div className="mt-4">
                      <BlueprintMoneyField
                        id={`business-after-${i}`}
                        label="Business income after retirement (per month)"
                        value={draft.persons[i].businessAfterRetirementMonthly}
                        onChange={(value) =>
                          updatePerson(i, { businessAfterRetirementMonthly: value })
                        }
                        hint="Counted with part-time income after retirement — the plan has one post-retirement working-income figure per person."
                        error={errorFor(`persons[${i}].retirement.businessAfterRetirementMonthly`)}
                      />
                    </div>
                  </div>
                ),
              )}
              <div className="grid gap-6 sm:grid-cols-2">
                <SelectField
                  id="relocation"
                  label="Relocation plans"
                  value={draft.relocation}
                  onChange={(value) =>
                    updateDraft((prev) => ({
                      ...prev,
                      relocation: value as typeof prev.relocation,
                    }))
                  }
                  options={RELOCATION_OPTIONS}
                />
                <SelectField
                  id="downsizing"
                  label="Property downsizing"
                  value={draft.downsizing}
                  onChange={(value) =>
                    updateDraft((prev) => ({
                      ...prev,
                      downsizing: value as typeof prev.downsizing,
                    }))
                  }
                  options={[
                    { value: "no", label: "No plans to downsize" },
                    { value: "yes", label: "Yes — I plan to downsize" },
                  ]}
                  hint="If you plan to downsize, record the expected proceeds in Step 6 and tick “Include these proceeds in the plan”."
                />
              </div>
              <TextField
                id="relocation-note"
                label="Relocation details (optional)"
                value={draft.relocationNote}
                onChange={(value) =>
                  updateDraft((prev) => ({ ...prev, relocationNote: value }))
                }
                placeholder="Where, and roughly when"
              />
              <TextField
                id="family-commitments"
                label="Future family commitments (optional)"
                value={draft.familyCommitments}
                onChange={(value) =>
                  updateDraft((prev) => ({ ...prev, familyCommitments: value }))
                }
                hint="Weddings, supporting parents, or other family costs you expect."
                placeholder="What you expect, and roughly when"
              />
            </Section>
          )}

          {step === 8 && (
            <Section
              id="step-8-heading"
              title="Assumptions"
              intro="The assumptions your plan is calculated from. Change any of them and the results change with it — these are your figures, not a forecast."
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <BlueprintMoneyField
                  id="assumption-inflation"
                  label="Inflation"
                  value={draft.inflation}
                  onChange={(value) =>
                    updateDraft((prev) => ({
                      ...prev,
                      inflation: value ?? prev.inflation,
                    }))
                  }
                  toDisplay={(v) => v * 100}
                  fromDisplay={(v) => v / 100}
                  prefix=""
                  suffix="%"
                  error={errorFor("assumptions.inflation")}
                />
                <BlueprintMoneyField
                  id="assumption-withdrawal"
                  label="Withdrawal rate"
                  value={draft.withdrawalRate}
                  onChange={(value) =>
                    updateDraft((prev) => ({
                      ...prev,
                      withdrawalRate: value ?? prev.withdrawalRate,
                    }))
                  }
                  toDisplay={(v) => v * 100}
                  fromDisplay={(v) => v / 100}
                  prefix=""
                  suffix="%"
                  hint="Your FI target is annual retirement spending ÷ this rate. Default 4%."
                  error={errorFor("assumptions.withdrawalRate")}
                />
                <BlueprintMoneyField
                  id="assumption-return-before"
                  label="Investment return — before retirement"
                  value={draft.returnBefore}
                  onChange={(value) =>
                    updateDraft((prev) => ({
                      ...prev,
                      returnBefore: value ?? prev.returnBefore,
                    }))
                  }
                  toDisplay={(v) => v * 100}
                  fromDisplay={(v) => v / 100}
                  prefix=""
                  suffix="%"
                  error={errorFor("assumptions.returnBefore")}
                />
                <BlueprintMoneyField
                  id="assumption-return-during"
                  label="Investment return — during retirement"
                  value={draft.returnDuring}
                  onChange={(value) =>
                    updateDraft((prev) => ({
                      ...prev,
                      returnDuring: value ?? prev.returnDuring,
                    }))
                  }
                  toDisplay={(v) => v * 100}
                  fromDisplay={(v) => v / 100}
                  prefix=""
                  suffix="%"
                  error={errorFor("assumptions.returnDuring")}
                />
                <div>
                  <BlueprintMoneyField
                    id="assumption-cpf-growth"
                    label="CPF growth rate"
                    value={draft.cpfGrowthRate}
                    onChange={(value) =>
                      updateDraft((prev) => ({
                        ...prev,
                        cpfGrowthRate: value ?? prev.cpfGrowthRate,
                      }))
                    }
                    toDisplay={(v) => v * 100}
                    fromDisplay={(v) => v / 100}
                    prefix=""
                    suffix="%"
                    hint={`Published CPF rates: OA ${formatPct(CPF_PUBLISHED_RATES.oa)}, SA ${formatPct(CPF_PUBLISHED_RATES.sa)}. The plan models one CPF growth rate for both balances, defaulting to the OA rate (2.5%) — the more conservative of the two. You can change it.`}
                    error={errorFor("assumptions.cpfGrowthRate")}
                  />
                  <CarriedTag fieldKey="assumptions.cpfGrowthRate" carried={carried} />
                </div>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                {Array.from({ length: personCount }, (_, i) => i as 0 | 1).map(
                  (i) => (
                    <NumberField
                      key={i}
                      id={`longevity-${i}`}
                      label={
                        i === 0
                          ? "Plan-until age (longevity)"
                          : "Your partner's plan-until age (longevity)"
                      }
                      value={draft.persons[i].longevityAge}
                      onChange={(value) =>
                        updatePerson(i, { longevityAge: value }, `persons[${i}].longevityAge`)
                      }
                      hint="The age the plan runs to. Default 90 — the same as the free calculator."
                      error={errorFor(`persons[${i}].longevityAge`)}
                      min={19}
                      max={100}
                      suffix="years"
                    />
                  ),
                )}
              </div>
              <p className="text-sm leading-relaxed text-slate">
                A note on the figures above: CPF balances grow at the single
                CPF growth rate and become eligible from age 55; CPF LIFE,
                where you gave an estimate, starts at 65 or 70 and the SA/RA
                balance is treated as annuitised from then. The full
                methodology is versioned — your plan states its
                version.
              </p>
            </Section>
          )}

          {step === REVIEW_STEP && (
            <Section
              id="review-heading"
              title="Review your plan"
              intro="Check everything before you finish. Edit any section — the figures below recompute from the same calculation your plan uses."
            >
              {!review ? (
                <p className="text-base text-slate">
                  Preparing your plan…
                </p>
              ) : !review.ok ? (
                <div className="rounded-card border border-error/40 bg-error-tint px-5 py-5">
                  <h3 className="font-display text-lg font-extrabold text-navy">
                    A few things still need attention
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate">
                    These need fixing before your plan can be calculated.
                  </p>
                  <ul className="mt-4 space-y-3">
                    {review.errors.map((e, i) => (
                      <li key={`${e.field}-${i}`} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-sm text-slate">{e.message}</span>
                        <button
                          type="button"
                          onClick={() => goToStep(e.step)}
                          className="min-h-11 shrink-0 rounded-full border border-navy bg-white px-4 py-2 text-sm font-bold text-navy pressable hover:border-emerald-dark"
                        >
                          Go to step {e.step}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <>
                  <Reveal>
                    <div>
                      <h3 className="font-display text-2xl font-extrabold text-navy">
                        Your plan at a glance
                      </h3>
                      <div className="mt-4 grid gap-4 rounded-panel bg-navy px-5 py-5 text-ivory sm:grid-cols-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
                            Freedom Date
                          </p>
                          <p className="mt-1 font-display text-2xl font-extrabold leading-tight tabular-nums">
                            {review.result.freedomDateLabel}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
                            Plan score
                          </p>
                          <p className="mt-1 font-display text-2xl font-extrabold leading-tight tabular-nums">
                            {review.result.score.total} / 100
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
                            FI progress — desired
                          </p>
                          <p className="mt-1 font-display text-2xl font-extrabold leading-tight tabular-nums">
                            {fiProgressDisplayPercent(review.result.fiProgressDesired)}%
                          </p>
                        </div>
                      </div>
                      <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
                        <ReviewRow label="Net worth" value={formatSGD(review.result.netWorth)} />
                        <ReviewRow label="Total assets" value={formatSGD(review.result.totalAssets)} />
                        <ReviewRow label="Total liabilities" value={formatSGD(review.result.totalLiabilities)} />
                        <ReviewRow label="Investable assets" value={formatSGD(review.result.investableAssets)} />
                        <ReviewRow
                          label="Retirement-accessible assets"
                          value={formatSGD(review.result.retirementAccessibleAssets)}
                        />
                        {review.result.nonMortgageLiabilities > 0 && (
                          <ReviewRow
                            label="Net of non-mortgage debt (FI progress basis)"
                            value={formatSGD(review.result.netRetirementAccessibleAssets)}
                          />
                        )}
                        <ReviewRow label="CPF eligible now" value={formatSGD(review.result.cpfEligibleNow)} />
                        <ReviewRow
                          label="Essential spending"
                          value={`${formatSGD(review.result.essentialMonthlySpending)} /mo`}
                        />
                        <ReviewRow
                          label="Desired spending"
                          value={`${formatSGD(review.result.desiredMonthlySpending)} /mo`}
                        />
                        <ReviewRow label="FI target — essential" value={formatSGD(review.result.fiTargetEssential)} />
                        <ReviewRow label="FI target — desired" value={formatSGD(review.result.fiTargetDesired)} />
                        <ReviewRow
                          label="FI progress — desired"
                          value={`${fiProgressDisplayPercent(review.result.fiProgressDesired)}%`}
                        />
                        <ReviewRow label="Freedom Date" value={review.result.freedomDateLabel} />
                      </dl>
                      <p className="mt-4 text-sm leading-relaxed text-slate">
                        {review.result.decumulation.survivesToLongevity
                          ? "On these assumptions, the plan lasts to the plan-until age."
                          : "On these assumptions, the plan does not last to the plan-until age — see the Freedom Date above."}{" "}
                        Methodology version {review.result.methodologyVersion}.
                      </p>
                    </div>
                  </Reveal>

                  {/* Group A insights: biggest controllable lever
                      (via the existing Accelerator), what-if sliders
                      and ranked next actions, below the plan-at-a-
                      glance verdict. Keyed on the mapped inputs so
                      editing answers/assumptions resets the sliders. */}
                  <BlueprintResultInsightsA
                    key={JSON.stringify(review.inputs)}
                    inputs={review.inputs}
                    result={review.result}
                  />

                  <Disclosure
                    title={`Plan score — ${review.result.score.total} / 100`}
                    detail={`Lowest-scoring area: ${review.result.score.weakest.label}`}
                  >
                      <p className="mt-1 text-sm leading-relaxed text-slate">
                        {BLUEPRINT_SCORE_LABEL} The score depends on your
                        assumptions — the withdrawal rate moves the FI
                        target, and trajectory is measured against your
                        chosen target age — so compare scores only under
                        the same assumptions. FI progress uses capital net
                        of non-mortgage debt.
                      </p>
                      <ul className="mt-4 space-y-2">
                        {review.result.score.components.map((component) => (
                          <li
                            key={component.id}
                            className="flex items-baseline justify-between gap-4 text-sm"
                          >
                            <span className="text-slate">
                              {component.label}{" "}
                              <span className="text-slate/80">
                                ({Math.round(component.weight * 100)}%)
                              </span>
                            </span>
                            <strong className="text-navy">
                              {displayComponentScore(component.score)} / 100
                            </strong>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 text-sm text-slate">
                        Lowest-scoring area: {review.result.score.weakest.label}.
                      </p>
                  </Disclosure>

                  <Disclosure title="Your answers" detail="Check or edit each section">
                    <ReviewInputs draft={draft} goToStep={goToStep} />
                  </Disclosure>

                  <Disclosure
                    title="Assumptions — edit here"
                    detail="Change any assumption and the figures above update."
                  >
                    <div className="mt-4 grid gap-6 sm:grid-cols-2">
                      <BlueprintMoneyField
                        id="review-inflation"
                        label="Inflation"
                        value={draft.inflation}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            inflation: value ?? prev.inflation,
                          }))
                        }
                        toDisplay={(v) => v * 100}
                        fromDisplay={(v) => v / 100}
                        prefix=""
                        suffix="%"
                      />
                      <BlueprintMoneyField
                        id="review-withdrawal"
                        label="Withdrawal rate"
                        value={draft.withdrawalRate}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            withdrawalRate: value ?? prev.withdrawalRate,
                          }))
                        }
                        toDisplay={(v) => v * 100}
                        fromDisplay={(v) => v / 100}
                        prefix=""
                        suffix="%"
                      />
                      <BlueprintMoneyField
                        id="review-return-before"
                        label="Investment return — before retirement"
                        value={draft.returnBefore}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            returnBefore: value ?? prev.returnBefore,
                          }))
                        }
                        toDisplay={(v) => v * 100}
                        fromDisplay={(v) => v / 100}
                        prefix=""
                        suffix="%"
                      />
                      <BlueprintMoneyField
                        id="review-return-during"
                        label="Investment return — during retirement"
                        value={draft.returnDuring}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            returnDuring: value ?? prev.returnDuring,
                          }))
                        }
                        toDisplay={(v) => v * 100}
                        fromDisplay={(v) => v / 100}
                        prefix=""
                        suffix="%"
                      />
                      <BlueprintMoneyField
                        id="review-cpf-growth"
                        label="CPF growth rate"
                        value={draft.cpfGrowthRate}
                        onChange={(value) =>
                          updateDraft((prev) => ({
                            ...prev,
                            cpfGrowthRate: value ?? prev.cpfGrowthRate,
                          }))
                        }
                        toDisplay={(v) => v * 100}
                        fromDisplay={(v) => v / 100}
                        prefix=""
                        suffix="%"
                        hint={`Published CPF rates: OA ${formatPct(CPF_PUBLISHED_RATES.oa)}, SA ${formatPct(CPF_PUBLISHED_RATES.sa)}. One rate is modelled for both balances.`}
                      />
                      {Array.from({ length: personCount }, (_, i) => i as 0 | 1).map(
                        (i) => (
                          <NumberField
                            key={i}
                            id={`review-longevity-${i}`}
                            label={
                              i === 0
                                ? "Plan-until age (longevity)"
                                : "Your partner's plan-until age (longevity)"
                            }
                            value={draft.persons[i].longevityAge}
                            onChange={(value) =>
                              updatePerson(i, { longevityAge: value })
                            }
                            min={19}
                            max={100}
                            suffix="years"
                          />
                        ),
                      )}
                    </div>
                  </Disclosure>

                  <Disclosure title="Your Freedom plan is free" detail="What's free today — and what's coming later">
                    <p className="mt-2 text-sm leading-relaxed text-slate">
                      There is nothing to pay and no checkout. Once you
                      tick the consent box, your answers are saved on
                      this device until you clear them, so you can come
                      back and pick up here any time.
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate">
                      These figures are illustrative projections from your
                      own inputs and assumptions. They are general
                      educational information, not personalised advice, and
                      not a recommendation to buy, sell, or hold any product.
                    </p>
                    <div className="mt-8">
                      <BlueprintReportOutline />
                    </div>
                  </Disclosure>
                </>
              )}
            </Section>
          )}
        </Wizard>
      </div>

      <div className="mt-8 flex flex-col items-center gap-2 border-t border-sage pt-6 sm:flex-row sm:justify-between">
        <p className="text-center text-sm text-slate sm:text-left">
          Once you tick the consent box, your answers are saved on
          this device only, until you delete your draft below or
          clear your browser storage.
        </p>
        {confirmDeleteDraft ? (
          <span className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-sm font-bold text-navy" role="alert">
              Delete your saved answers? This cannot be undone.
            </span>
            <button
              type="button"
              onClick={startFresh}
              className="rounded-full border border-error bg-white px-5 py-2.5 text-sm font-bold text-error pressable"
            >
              Yes, delete my draft
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteDraft(false)}
              className="rounded-full border border-sage bg-white px-5 py-2.5 text-sm font-bold text-navy pressable"
            >
              Keep my draft
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDeleteDraft(true)}
            className="rounded-full border border-sage bg-white px-5 py-2.5 text-sm font-bold text-navy pressable hover:border-error hover:text-error"
          >
            Delete my draft
          </button>
        )}
      </div>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-sage/60 py-2.5">
      <dt className="min-w-0 text-sm text-slate">{label}</dt>
      <dd className="shrink-0 whitespace-nowrap text-right font-display text-base font-bold text-navy tabular-nums">{value}</dd>
    </div>
  );
}

function ReviewInputs({
  draft,
  goToStep,
}: {
  draft: QuestionnaireState;
  goToStep: (step: number) => void;
}) {
  const household = draft.mode === "household";
  const personCount = household ? 2 : 1;

  const money = (value: number | null | undefined): string =>
    value === null || value === undefined ? "—" : formatSGD(value);

  const sections: {
    step: number;
    title: string;
    lines: string[];
  }[] = [
    {
      step: 1,
      title: "Profile",
      lines: [
        `Mode: ${household ? "Household (two people)" : "Individual"}`,
        `Country: ${draft.country}`,
        `Your age: ${draft.persons[0].age ?? "—"} · Target freedom age: ${draft.persons[0].targetFreedomAge ?? "—"}`,
        ...(household
          ? [
              `Partner's age: ${draft.persons[1].age ?? "—"} · Target freedom age: ${draft.persons[1].targetFreedomAge ?? "—"}`,
            ]
          : []),
        `Dependants: ${draft.dependants ?? "—"}`,
        ...(draft.lifestyle ? [`Retirement lifestyle: ${draft.lifestyle}`] : []),
        ...(draft.fundingApproach
          ? [
              `Funding approach: ${FUNDING_APPROACH_LABELS[draft.fundingApproach]}`,
            ]
          : []),
        ...(draft.educationCommitments
          ? [`Education commitments: ${draft.educationCommitments}`]
          : []),
      ],
    },
    {
      step: 2,
      title: "Assets",
      lines: [
        ...Array.from({ length: personCount }, (_, i) => i as 0 | 1).map(
          (i) =>
            `${i === 0 ? "Your" : "Partner's"} CPF — OA ${money(draft.persons[i].cpfOa)} · SA/RA ${money(draft.persons[i].cpfSaRa)}`,
        ),
        ...draft.assets
          .filter((row) => (row.value ?? 0) > 0)
          .map(
            (row) =>
              `${ASSET_LABELS[row.kind]}: ${money(row.value)}${household ? ` (${row.owner === "shared" ? "shared" : row.owner === "person-1" ? "yours" : "partner's"})` : ""}`,
          ),
      ],
    },
    {
      step: 3,
      title: "Liabilities",
      lines:
        draft.liabilities.filter((row) => (row.balance ?? 0) > 0).length === 0
          ? ["No liabilities entered."]
          : draft.liabilities
              .filter((row) => (row.balance ?? 0) > 0)
              .map(
                (row) =>
                  `${LIABILITY_LABELS[row.kind]}: ${money(row.balance)} at ${formatPct(row.annualRate ?? 0)}, ${money(row.monthlyRepayment)}/month, ${row.remainingYears ?? "—"} years left`,
              ),
    },
    {
      step: 4,
      title: "Income",
      lines: [
        ...Array.from({ length: personCount }, (_, i) => i as 0 | 1).map(
          (i) =>
            `${i === 0 ? "Your" : "Partner's"} working income — employment ${money(draft.persons[i].employmentIncomeMonthly)} · other active ${money(draft.persons[i].otherActiveIncomeMonthly)} · business ${money(draft.persons[i].businessIncomeMonthly)}/month`,
        ),
        ...draft.income
          .filter((row) => (row.monthlyAmount ?? 0) > 0)
          .map(
            (row) =>
              `${INCOME_LABELS[row.kind]}: ${money(row.monthlyAmount)}/month (${row.reliability})`,
          ),
        ...Array.from({ length: personCount }, (_, i) => i as 0 | 1)
          .filter((i) => (draft.persons[i].cpfLifeEstimateMonthly ?? 0) > 0)
          .map(
            (i) =>
              `${i === 0 ? "Your" : "Partner's"} CPF LIFE estimate: ${money(draft.persons[i].cpfLifeEstimateMonthly)}/month from age ${draft.persons[i].cpfLifeStartAge}`,
          ),
      ],
    },
    {
      step: 5,
      title: "Expenses",
      lines: draft.expenses
        .filter((row) => (row.desired ?? 0) > 0 || (row.essential ?? 0) > 0)
        .map((row) => {
          const category = BLUEPRINT_EXPENSE_CATEGORIES.find(
            (c) => c.id === row.id,
          );
          return `${category?.label ?? row.id}: essential ${money(row.essential)} · desired ${money(row.desired)}/month`;
        }),
    },
    {
      step: 6,
      title: "Savings and investments",
      lines: [
        `Monthly savings: ${money(draft.monthlySavings)} · Monthly investment: ${money(draft.monthlyInvestment)}`,
        ...(draft.lumpSums.length > 0
          ? draft.lumpSums.map(
              (lump) =>
                `Lump sum: ${money(lump.amount)} at age ${lump.atAge ?? "—"}`,
            )
          : []),
        ...(draft.futureIncomeChanges.length > 0
          ? draft.futureIncomeChanges.map(
              (line) =>
                `Future income: ${INCOME_LABELS[line.kind]} ${money(line.monthlyAmount)}/month from age ${line.startAge ?? "—"}`,
            )
          : []),
        ...(draft.propertyProceedsInclude
          ? [
              `Property proceeds: ${money(draft.propertyProceedsAmount)} at age ${draft.propertyProceedsAtAge ?? "—"} (included)`,
            ]
          : []),
      ],
    },
    {
      step: 7,
      title: "Retirement preferences",
      lines: [
        ...Array.from({ length: personCount }, (_, i) => i as 0 | 1).map(
          (i) =>
            `${i === 0 ? "Your" : "Partner's"} retirement: ${draft.persons[i].retirementMode === "partial" ? "partial" : "full"}${(draft.persons[i].partTimeIncomeMonthly ?? 0) > 0 ? `, part-time ${money(draft.persons[i].partTimeIncomeMonthly)}/month` : ""}${(draft.persons[i].businessAfterRetirementMonthly ?? 0) > 0 ? `, business after retirement ${money(draft.persons[i].businessAfterRetirementMonthly)}/month` : ""}`,
        ),
        `Relocation: ${RELOCATION_OPTIONS.find((o) => o.value === draft.relocation)?.label ?? draft.relocation}`,
        `Property downsizing: ${draft.downsizing === "yes" ? "Yes" : "No"}`,
        ...(draft.familyCommitments
          ? [`Family commitments: ${draft.familyCommitments}`]
          : []),
      ],
    },
  ];

  return (
    <div className="divide-y divide-sage/70">
      {sections.map((section) => (
        <div key={section.step} className="py-5 first:pt-0 last:pb-0">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-extrabold text-navy">
              {section.title}
            </h3>
            <button
              type="button"
              onClick={() => goToStep(section.step)}
              className="shrink-0 rounded-full border border-sage bg-white px-4 py-2 text-sm font-bold text-navy pressable hover:border-emerald-dark"
            >
              Edit
            </button>
          </div>
          <ul className="mt-3 space-y-1.5">
            {section.lines.length === 0 ? (
              <li className="text-sm text-slate">Nothing entered.</li>
            ) : (
              section.lines.map((line, i) => (
                <li key={i} className="text-sm leading-relaxed text-slate">
                  {line}
                </li>
              ))
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}
