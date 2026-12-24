/**
 * BlueprintQuestionnaire — Freedom Blueprint, 8 steps + Step 9 summary.
 * Route /tools/freedom-blueprint. All inputs stay on this device
 * (localStorage `mmd_blueprint_v1`); analytics carry banded/enum
 * payloads only, never exact figures.
 */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import BlueprintMoneyField from "@/components/BlueprintMoneyField";
import BlueprintReport from "@/components/BlueprintReport";
import { buildReport } from "@/lib/blueprint-report";
import GenericShareRow from "@/components/GenericShareRow";
import { copyTextToClipboard } from "@/lib/share";
import {
  trackBlueprintCompleted,
  trackBlueprintEntry,
  trackBlueprintStarted,
  trackBlueprintLeverToggled,
  trackBlueprintStepDone,
  trackBlueprintStepViewed,
  trackBlueprintNextStep,
  trackBlueprintSummaryExported,
} from "@/lib/analytics";
import {
  BLUEPRINT_DRAFT_KEY,
  LIFESTYLE_MULTIPLIERS,
  computeBlueprint,
  emptyBlueprintDraft,
  freedomAgeBand,
  isMeaningfulBlueprintDraft,
  leverDeltaYears,
  parseBlueprintDraft,
  totalMonthlyExpenses,
  validateBlueprintStep,
  type BlueprintDraftV1,
  type BlueprintLever,
} from "@/lib/freedom-blueprint-plan";
import {
  applyCarryForwardToDraft,
  parseCarryForward,
  type DraftCarryForwardResult,
} from "@/lib/blueprint-questionnaire/carryforward";

const CARRYFORWARD_KEY = "mmd-blueprint-carryforward-v1";

const STEP_LABELS = ["Profile", "Assets", "Liabilities", "Income",
  "Expenses", "Savings", "Retirement", "Assumptions"] as const;

const fmt = (v: number) =>
  `${v < 0 ? "−" : ""}S$${Math.abs(Math.round(v)).toLocaleString("en-SG")}`;
const compact = (v: number) =>
  Math.abs(v) >= 1_000_000 ? `S$${(v / 1_000_000).toFixed(2)}m`
  : Math.abs(v) >= 1000 ? `S$${Math.round(v / 1000)}k` : fmt(v);
const ageLabel = (a: number | null) =>
  a === null ? "90+" : `Around age ${Math.round(a)}`;

const inputClass = "w-full rounded-lg border border-sage bg-white px-4 py-3 text-base text-navy focus:border-emerald-dark focus:outline-none";
const labelClass = "font-display text-base font-bold text-navy";

function storageGet(key: string): string | null {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function storageSet(key: string, value: string): void {
  try { window.localStorage.setItem(key, value); } catch { /* private mode */ }
}
function storageRemove(key: string): void {
  try { window.localStorage.removeItem(key); } catch { /* ignore */ }
}

/** Loose numeric dig through a legacy payload of unknown shape. */
function digNumber(obj: unknown, keys: string[], depth = 0): number | null {
  if (!obj || typeof obj !== "object" || depth > 3) return null;
  const rec = obj as Record<string, unknown>;
  for (const k of keys)
    if (typeof rec[k] === "number" && Number.isFinite(rec[k])) return rec[k] as number;
  for (const v of Object.values(rec)) {
    const found = digNumber(v, keys, depth + 1);
    if (found !== null) return found;
  }
  return null;
}

/**
 * Entry prefill (conversion PR 1). The typed carry-forward payload
 * written by the Full Freedom Score / Basic Freedom Check CTA is
 * read first and mapped through applyCarryForwardToDraft, so cash,
 * CPF split, property, mortgage, income, expenses, contribution and
 * assumptions actually arrive — not only age + investments. Legacy
 * loose keys remain a fallback for older saved payloads. The typed
 * key is cleared by the caller once the reader chooses, so a stale
 * payload can never re-apply after a delete.
 */
function readPrefill(): DraftCarryForwardResult | null {
  const payload = parseCarryForward(storageGet(CARRYFORWARD_KEY));
  if (payload) return applyCarryForwardToDraft(payload, emptyBlueprintDraft());
  const sources: Array<[string, "basic_check" | "full_score", boolean]> = [
    ["mmd_basic_check_v1", "basic_check", false],
    ["mmd_full_score_v1", "full_score", false],
    ["mmd-freedom-score-carryforward-v1", "basic_check", true],
  ];
  for (const [key, source, session] of sources) {
    let raw: string | null = null;
    try {
      raw = session ? window.sessionStorage.getItem(key)
        : window.localStorage.getItem(key);
    } catch { raw = null; }
    if (!raw) continue;
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { continue; }
    const age = digNumber(parsed, ["age", "currentAge"]);
    const assets = digNumber(parsed,
      ["investableAssets", "totalInvestableAssets", "investments", "assets"]);
    const surplus = digNumber(parsed, ["monthlySurplus", "monthlySavings", "surplus"]);
    const expenses = digNumber(parsed,
      ["monthlyExpenses", "expensesMonthly", "monthlySpending"]);
    if (age === null && assets === null && surplus === null && expenses === null)
      continue;
    const draft = emptyBlueprintDraft();
    draft.sourceHydratedFrom = source;
    const labels: string[] = [];
    if (age !== null) { draft.profile.age = Math.round(age); labels.push("your age"); }
    if (assets !== null) {
      draft.assets.investmentsAndSRS = Math.max(0, Math.round(assets));
      labels.push("investable assets (check the split in Step 2)");
    }
    if (surplus !== null) {
      draft.savings.monthlySavingsInvestment = Math.max(0, Math.round(surplus));
      labels.push("monthly surplus");
    }
    if (expenses !== null) {
      draft.expenses.monthlyCoreExpenses = Math.max(0, Math.round(expenses));
      draft.retirement.retirementMonthlySpend = Math.max(0, Math.round(expenses));
      labels.push("monthly spending (check the split in Step 5)");
    }
    return { draft, carriedLabels: labels, carriedNotes: [], source };
  }
  return null;
}

/** A saved draft worth prompting over — not the empty shell a delete re-saves. */
const carriedBand = (n: number): "none" | "1-5" | "6-10" | "11+" =>
  n === 0 ? "none" : n <= 5 ? "1-5" : n <= 10 ? "6-10" : "11+";

export default function BlueprintQuestionnaire() {
  const [draft, setDraft] = useState<BlueprintDraftV1>(() => emptyBlueprintDraft());
  const [loaded, setLoaded] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showTrust, setShowTrust] = useState(false);
  const [carried, setCarried] = useState<DraftCarryForwardResult | null>(null);
  const [showPrefill, setShowPrefill] = useState(false);
  const [pendingCarry, setPendingCarry] =
    useState<DraftCarryForwardResult | null>(null);
  const [snapshotOpen, setSnapshotOpen] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);
  const [levers, setLevers] = useState<Record<BlueprintLever, boolean>>({
    save_500: false, spend_minus_10: false, return_plus_1: false,
  });
  const completedTracked = useRef(false);
  const skipNextDraftSave = useRef(false);
  const step = draft.currentStep;
  const summary = useMemo(() => computeBlueprint(draft), [draft]);

  // Load draft, or prefill from the Basic Freedom Check / Full
  // Freedom Score. Fresh carry-forward + a meaningful saved draft
  // prompts every time (owner decision 2026-12-22) instead of the
  // old silent override in either direction.
  useEffect(() => {
    const stored = parseBlueprintDraft(storageGet(BLUEPRINT_DRAFT_KEY));
    const prefill = readPrefill();
    if (stored && isMeaningfulBlueprintDraft(stored) && prefill) {
      setDraft(stored);
      setPendingCarry(prefill);
      trackBlueprintEntry({
        source: prefill.source,
        entry_state: "collision_prompt",
        carried_field_band: carriedBand(prefill.carriedLabels.length),
      });
    } else if (prefill) {
      setDraft(prefill.draft);
      setCarried(prefill);
      setShowPrefill(true);
      storageRemove(CARRYFORWARD_KEY);
      trackBlueprintEntry({
        source: prefill.source,
        entry_state: "prefilled",
        carried_field_band: carriedBand(prefill.carriedLabels.length),
      });
      trackBlueprintStarted({ entry_source: prefill.source, prefilled: true });
    } else if (stored && isMeaningfulBlueprintDraft(stored)) {
      setDraft(stored);
      setShowResume(true);
      trackBlueprintEntry({
        source: "resumed", entry_state: "resumed", carried_field_band: "none",
      });
    } else {
      // Cold entry: rough totals first — two fields, no CPF lookups.
      const fresh = stored ?? emptyBlueprintDraft();
      if (!isMeaningfulBlueprintDraft(fresh)) fresh.assets.inputMode = "rough";
      setDraft(fresh);
      trackBlueprintEntry({
        source: "direct", entry_state: "fresh", carried_field_band: "none",
      });
      trackBlueprintStarted({ entry_source: "direct", prefilled: false });
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resolveCollision(useNewAnswers: boolean) {
    if (!pendingCarry) return;
    storageRemove(CARRYFORWARD_KEY);
    if (useNewAnswers) {
      setDraft(pendingCarry.draft);
      setCarried(pendingCarry);
      setShowPrefill(true);
      trackBlueprintStarted({
        entry_source: pendingCarry.source, prefilled: true,
      });
    }
    setPendingCarry(null);
    window.scrollTo({ top: 0 });
  }

  // Debounced persistence (300ms); step navigation writes immediately.
  useEffect(() => {
    if (!loaded) return;
    if (skipNextDraftSave.current) {
      skipNextDraftSave.current = false;
      return;
    }
    const t = setTimeout(() => {
      storageSet(BLUEPRINT_DRAFT_KEY,
        JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }));
    }, 300);
    return () => clearTimeout(t);
  }, [draft, loaded]);

  useEffect(() => {
    if (!loaded) return;
    if (step <= 8)
      trackBlueprintStepViewed({ step, mode: draft.profile.mode });
    else if (!completedTracked.current) {
      completedTracked.current = true;
      trackBlueprintCompleted({
        freedom_age_band: freedomAgeBand(summary.projectedFreedomAge),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, loaded]);

  function update(patch: (d: BlueprintDraftV1) => BlueprintDraftV1) {
    setDraft((d) => patch(structuredClone(d)));
  }
  function goTo(next: number) {
    setErrors({});
    setDraft((d) => {
      const updated = structuredClone(d);
      // Step 7 spend prefill: start from current spending x preset
      // instead of the old S$0 preset trap. Editable, never locked.
      if (next === 7 && updated.retirement.retirementMonthlySpend <= 0) {
        const mult = LIFESTYLE_MULTIPLIERS[updated.retirement.lifestylePreset] ?? 1;
        const base = totalMonthlyExpenses(updated);
        if (base > 0)
          updated.retirement.retirementMonthlySpend = Math.round(base * mult);
      }
      updated.currentStep = next;
      updated.updatedAt = new Date().toISOString();
      storageSet(BLUEPRINT_DRAFT_KEY, JSON.stringify(updated));
      return updated;
    });
    // Land on the step heading, not the page top — no re-scrolling
    // past the hero and chips on every step.
    requestAnimationFrame(() => {
      const heading = headingRef.current;
      if (!heading) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      heading.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      heading.focus({ preventScroll: true });
    });
  }
  function continueStep() {
    const found = validateBlueprintStep(draft, step);
    if (found.length) {
      setErrors(Object.fromEntries(found.map((e) => [e.field, e.message])));
      // Show the first problem: open its drawer if hidden, scroll to
      // it and focus it, instead of leaving the error off-screen.
      requestAnimationFrame(() => {
        const el = document.getElementById(found[0].field);
        if (!el) { headingRef.current?.focus(); return; }
        const drawerEl = el.closest("details");
        if (drawerEl && !drawerEl.open) drawerEl.open = true;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus({ preventScroll: true });
      });
      return;
    }
    trackBlueprintStepDone({
      step, prefilled: draft.sourceHydratedFrom !== null,
    });
    update((d) => {
      if (!d.completedSteps.includes(step)) d.completedSteps.push(step);
      return d;
    });
    goTo(Math.min(9, step + 1));
  }
  function deleteDraft() {
    // Do not let the autosave effect immediately re-save the empty
    // replacement draft after the reader deletes their answers.
    skipNextDraftSave.current = true;
    storageRemove(BLUEPRINT_DRAFT_KEY);
    storageRemove(CARRYFORWARD_KEY);
    setPendingCarry(null);
    setCarried(null);
    completedTracked.current = false;
    setShowTrust(false);
    setShowPrefill(false);
    setShowResume(false);
    const fresh = emptyBlueprintDraft();
    fresh.assets.inputMode = "rough";
    setDraft(fresh);
    window.scrollTo({ top: 0 });
  }

  const money = (
    id: string, label: string, value: number,
    set: (d: BlueprintDraftV1, v: number) => void, hint?: string,
  ) => (
    <BlueprintMoneyField key={id} id={id} label={label} value={value}
      emptyWhenZero placeholder="0"
      hint={hint} error={errors[id] ?? null}
      onChange={(v) => update((d) => { set(d, v ?? 0); return d; })} />
  );
  const numberField = (
    id: string, label: string, value: number | null,
    set: (d: BlueprintDraftV1, v: number | null) => void, hint?: string,
  ) => (
    <div key={id}>
      <label htmlFor={id} className={labelClass}>{label}</label>
      {hint && <p className="mt-1 text-sm text-slate">{hint}</p>}
      <input id={id} type="number" inputMode="numeric" className={`${inputClass} mt-2`}
        value={value ?? ""} aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        onChange={(e) => update((d) => {
          set(d, e.target.value === "" ? null : Number(e.target.value));
          return d;
        })} />
      {errors[id] && <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-medium text-red-700">{errors[id]}</p>}
    </div>
  );
  const select = (
    id: string, label: string, value: string,
    options: Array<[string, string]>,
    set: (d: BlueprintDraftV1, v: string) => void,
  ) => (
    <div key={id}>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <select id={id} className={`${inputClass} mt-2`} value={value}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        onChange={(e) => update((d) => { set(d, e.target.value); return d; })}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
  const drawer = (title: string, children: ReactNode) => (
    <details className="rounded-xl border border-sage bg-white p-4">
      <summary className="flex min-h-11 cursor-pointer items-center font-display font-bold text-navy">{title}</summary>
      <div className="mt-4 space-y-5">{children}</div>
    </details>
  );

  const p = draft.profile, a = draft.assets, l = draft.liabilities,
    inc = draft.income, exp = draft.expenses, sav = draft.savings,
    ret = draft.retirement, asm = draft.assumptions;
  const totalAssets = summary.liquidAssets + summary.paperAssets
    + l.carOrPersonalLoans + l.creditCardDebt + l.otherLiabilities;

  function stepBody(): ReactNode {
    if (step === 1) return (
      <div className="space-y-5">
        <div className="grid gap-2 sm:grid-cols-3" aria-label="What you get">
          {["Your freedom age", "The lever that moves it most",
            "What changes if life does"].map((tile) => (
            <p key={tile} className="rounded-xl bg-emerald-dark/5 px-3 py-2.5 text-sm font-bold text-navy">
              {tile}
            </p>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Plan for">
          {(["individual", "household"] as const).map((mode) => (
            <button key={mode} type="button" role="radio"
              aria-checked={p.mode === mode}
              onClick={() => update((d) => { d.profile.mode = mode; return d; })}
              className={`rounded-xl border px-4 py-3 font-display font-bold capitalize ${p.mode === mode ? "border-emerald-dark bg-emerald-dark/10 text-navy" : "border-sage bg-white text-slate"}`}>
              {mode === "individual" ? "Just me" : "Household"}
            </button>
          ))}
        </div>
        {numberField("age", "Your age", p.age, (d, v) => { d.profile.age = v; })}
        {p.mode === "household" && numberField("partnerAge", "Partner's age",
          p.partnerAge, (d, v) => { d.profile.partnerAge = v; })}
        {select("country", "Country", p.country,
          [["SG", "Singapore"], ["MY", "Malaysia"], ["AU", "Australia"],
           ["UK", "United Kingdom"], ["US", "United States"], ["OTHER", "Other"]],
          (d, v) => { d.profile.country = v as typeof p.country; })}
        {select("employmentStatus", "Employment status", p.employmentStatus ?? "",
          [["", "Choose…"], ["full_time", "Full-time"], ["part_time", "Part-time"],
           ["self_employed", "Self-employed"], ["not_working", "Not working"],
           ["semi_retired", "Semi-retired"]],
          (d, v) => { d.profile.employmentStatus =
            (v || null) as typeof p.employmentStatus; })}
        {drawer("Add dependants & future education", <>
          {numberField("dependantsCount", "Dependants", p.dependantsCount,
            (d, v) => { d.profile.dependantsCount = v ?? 0; })}
          <div>
            <label htmlFor="dependantsNotes" className={labelClass}>Notes (optional)</label>
            <input id="dependantsNotes" maxLength={120} className={`${inputClass} mt-2`}
              value={p.dependantsNotes}
              onChange={(e) => update((d) => {
                d.profile.dependantsNotes = e.target.value; return d; })} />
          </div>
          {select("educationPreset", "Future education", p.educationPreset,
            [["none", "None planned"], ["local_uni", "Local university"],
             ["overseas_uni", "Overseas university"], ["custom", "Custom amount"]],
            (d, v) => { d.profile.educationPreset = v as typeof p.educationPreset; })}
          {money("educationLumpSum", "Education lump sum to set aside",
            p.educationLumpSum, (d, v) => { d.profile.educationLumpSum = v; },
            "Noted in your summary; not deducted from the projection.")}
        </>)}
      </div>
    );
    if (step === 2) return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Asset detail">
          {(["rough", "detailed"] as const).map((mode) => (
            <button key={mode} type="button" role="radio"
              aria-checked={a.inputMode === mode}
              onClick={() => update((d) => {
                // Carry detailed sums into rough totals so switching
                // never zeroes what was already entered or carried.
                if (mode === "rough"
                    && d.assets.roughTotalLiquid === 0
                    && d.assets.roughTotalPaper === 0) {
                  d.assets.roughTotalLiquid = d.assets.cashAndTBills
                    + d.assets.investmentsAndSRS + d.assets.otherLiquidAssets;
                  d.assets.roughTotalPaper = d.assets.cpfOA + d.assets.cpfSA
                    + d.assets.cpfMA + d.assets.propertyEquity
                    + d.assets.otherIlliquidAssets;
                }
                d.assets.inputMode = mode;
                return d;
              })}
              className={`min-h-11 rounded-xl border px-4 py-3 font-display font-bold ${a.inputMode === mode ? "border-emerald-dark bg-emerald-dark/10 text-navy" : "border-sage bg-white text-slate"}`}>
              {mode === "rough" ? "Rough total — faster" : "Detailed split"}
            </button>
          ))}
        </div>
        <p className="text-sm text-slate">
          Rough numbers are fine. Leave a field empty if it is S$0.
        </p>
        {a.inputMode === "rough" ? <>
          {money("roughTotalLiquid", "Spendable assets (cash + investments)",
            a.roughTotalLiquid, (d, v) => { d.assets.roughTotalLiquid = v; })}
          {money("roughTotalPaper", "Locked / paper assets (CPF + property equity)",
            a.roughTotalPaper, (d, v) => { d.assets.roughTotalPaper = v; })}
        </> : <>
          {money("cashAndTBills", "Cash & T-bills", a.cashAndTBills,
            (d, v) => { d.assets.cashAndTBills = v; })}
          {money("investmentsAndSRS", "Investments & SRS", a.investmentsAndSRS,
            (d, v) => { d.assets.investmentsAndSRS = v; })}
          {money("cpfOA", "CPF Ordinary Account", a.cpfOA, (d, v) => { d.assets.cpfOA = v; })}
          {money("cpfSA", "CPF Special / Retirement Account", a.cpfSA,
            (d, v) => { d.assets.cpfSA = v; })}
          {money("cpfMA", "CPF MediSave", a.cpfMA, (d, v) => { d.assets.cpfMA = v; })}
          {money("propertyEquity", "Property equity (net of mortgage)",
            a.propertyEquity, (d, v) => { d.assets.propertyEquity = v; })}
          {drawer("Other assets", <>
            {money("otherLiquidAssets", "Other spendable assets", a.otherLiquidAssets,
              (d, v) => { d.assets.otherLiquidAssets = v; })}
            {money("otherIlliquidAssets", "Other locked assets", a.otherIlliquidAssets,
              (d, v) => { d.assets.otherIlliquidAssets = v; })}
          </>)}
        </>}
        {totalAssets <= 0 && (
          <p className="rounded-xl bg-gold/10 p-4 text-sm text-slate">
            Starting from S$0 is okay — we&apos;ll project from your monthly savings.
          </p>
        )}
      </div>
    );
    if (step === 3) return (
      <div className="space-y-5">
        {money("mortgageBalance", "Mortgage balance", l.mortgageBalance,
          (d, v) => { d.liabilities.mortgageBalance = v; })}
        {l.mortgageBalance > 0 && a.propertyEquity > 0 && (
          <p className="rounded-xl bg-gold/10 p-4 text-sm text-slate">
            Make sure Step 2 property equity is net of this mortgage so we
            don&apos;t double-count.
          </p>
        )}
        {money("carOrPersonalLoans", "Car / personal loans", l.carOrPersonalLoans,
          (d, v) => { d.liabilities.carOrPersonalLoans = v; })}
        {money("creditCardDebt", "Credit card debt", l.creditCardDebt,
          (d, v) => { d.liabilities.creditCardDebt = v; })}
        {drawer("More debt detail", <>
          {money("otherLiabilities", "Other liabilities", l.otherLiabilities,
            (d, v) => { d.liabilities.otherLiabilities = v; })}
          {numberField("avgDebtInterestRate", "Average debt interest rate (%)",
            l.avgDebtInterestRate, (d, v) => { d.liabilities.avgDebtInterestRate = v ?? 0; })}
        </>)}
      </div>
    );
    if (step === 4) return (
      <div className="space-y-5">
        {money("monthlyGrossIncome", "Monthly gross income", inc.monthlyGrossIncome,
          (d, v) => { d.income.monthlyGrossIncome = v; })}
        {numberField("annualBonusMonths", "Annual bonus (months of pay)",
          inc.annualBonusMonths, (d, v) => { d.income.annualBonusMonths = v ?? 0; })}
        {money("passiveIncomeMonthly", "Passive income a month",
          inc.passiveIncomeMonthly, (d, v) => { d.income.passiveIncomeMonthly = v; })}
        {p.mode === "household" && <>
          <h3 className="font-display text-lg font-bold text-navy">Partner</h3>
          {money("partnerMonthlyGrossIncome", "Partner monthly gross income",
            inc.partnerMonthlyGrossIncome,
            (d, v) => { d.income.partnerMonthlyGrossIncome = v; })}
          {numberField("partnerAnnualBonusMonths", "Partner annual bonus (months)",
            inc.partnerAnnualBonusMonths,
            (d, v) => { d.income.partnerAnnualBonusMonths = v ?? 0; })}
        </>}
        {drawer("Other household income", <>
          {money("otherHouseholdIncome", "Other household income a month",
            inc.otherHouseholdIncome, (d, v) => { d.income.otherHouseholdIncome = v; })}
        </>)}
      </div>
    );
    if (step === 5) return (
      <div className="space-y-5">
        {money("monthlyCoreExpenses", "Core expenses a month",
          exp.monthlyCoreExpenses, (d, v) => { d.expenses.monthlyCoreExpenses = v; },
          "Housing, food, transport, bills, insurance.")}
        {money("monthlyDiscretionary", "Lifestyle / discretionary a month",
          exp.monthlyDiscretionary, (d, v) => { d.expenses.monthlyDiscretionary = v; })}
        {money("monthlyDebtServicing", "Debt repayments a month",
          exp.monthlyDebtServicing, (d, v) => { d.expenses.monthlyDebtServicing = v; })}
        {drawer("Irregular yearly costs", <>
          {money("annualIrregularCosts", "Insurance, travel, tax etc. a year",
            exp.annualIrregularCosts, (d, v) => { d.expenses.annualIrregularCosts = v; })}
        </>)}
        <p className="text-sm text-slate">
          Total: <strong className="text-navy">{fmt(totalMonthlyExpenses(draft))}/month</strong>
        </p>
      </div>
    );
    if (step === 6) {
      const surplus = summary.impliedSurplus;
      const warn = surplus > 0
        && sav.monthlySavingsInvestment > surplus * 1.2;
      return (
        <div className="space-y-5">
          <p className="rounded-xl bg-emerald-dark/5 p-4 text-sm text-slate">
            Implied surplus (income − expenses):{" "}
            <strong className="text-navy">{fmt(surplus)}/month</strong>
          </p>
          {money("monthlySavingsInvestment", "Saved & invested a month",
            sav.monthlySavingsInvestment,
            (d, v) => { d.savings.monthlySavingsInvestment = v; })}
          {warn && (
            <p className="rounded-xl bg-gold/10 p-4 text-sm text-slate">
              Your entered savings exceed your net income minus expenses —
              double-check Step 4 or 5.
            </p>
          )}
          {drawer("CPF top-ups & emergency fund", <>
            {money("monthlyCpfTopUp", "Voluntary CPF top-up a month",
              sav.monthlyCpfTopUp, (d, v) => { d.savings.monthlyCpfTopUp = v; })}
            {numberField("emergencyFundMonths", "Emergency fund (months of expenses)",
              sav.emergencyFundMonths, (d, v) => { d.savings.emergencyFundMonths = v ?? 0; })}
          </>)}
        </div>
      );
    }
    if (step === 7) return (
      <div className="space-y-5">
        {numberField("targetFreedomAge", "Target freedom age",
          ret.targetFreedomAge, (d, v) => { d.retirement.targetFreedomAge = v; },
          "The age you would like work to become optional.")}
        {select("lifestylePreset", "Retirement lifestyle", ret.lifestylePreset,
          [["lean", "Lean"], ["current", "Keep current"], ["comfortable", "Comfortable"],
           ["affluent", "Affluent"], ["custom", "Custom amount"]],
          (d, v) => {
            d.retirement.lifestylePreset = v as typeof ret.lifestylePreset;
            const mult = LIFESTYLE_MULTIPLIERS[v];
            if (mult) d.retirement.retirementMonthlySpend =
              Math.round(totalMonthlyExpenses(d) * mult);
          })}
        {money("retirementMonthlySpend", "Retirement spending a month (today's dollars)",
          ret.retirementMonthlySpend,
          (d, v) => { d.retirement.retirementMonthlySpend = v;
            d.retirement.lifestylePreset = "custom"; })}
        {drawer("Planning horizon & CPF LIFE", <>
          {numberField("planUntilAge", "Plan until age", ret.planUntilAge,
            (d, v) => { d.retirement.planUntilAge = v ?? 90; })}
          <label className="flex items-center gap-3 text-base text-navy">
            <input type="checkbox" checked={ret.includeCpfLife}
              onChange={(e) => update((d) => {
                d.retirement.includeCpfLife = e.target.checked; return d; })} />
            I expect CPF LIFE payouts from 65
          </label>
          <p className="text-sm text-slate">
            CPF LIFE is noted, not deducted from your Freedom Number here —
            that keeps the target conservative.
          </p>
        </>)}
      </div>
    );
    if (step === 8) {
      const slider = (id: string, label: string, value: number,
        min: number, max: number, set: (d: BlueprintDraftV1, v: number) => void) => (
        <div key={id}>
          <label htmlFor={id} className={labelClass}>
            {label}: <span className="text-emerald-dark">{value.toFixed(1)}%</span>
          </label>
          <input id={id} type="range" min={min} max={max} step={0.1} value={value}
            aria-invalid={!!errors[id]}
            aria-describedby={errors[id] ? `${id}-error` : undefined}
            className="mt-2 w-full accent-emerald-dark"
            onChange={(e) => update((d) => { set(d, Number(e.target.value)); return d; })} />
          {errors[id] && <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-medium text-red-700">{errors[id]}</p>}
        </div>
      );
      return (
        <div className="space-y-6">
          <p className="text-sm text-slate">
            Most people keep these defaults. Change them only if you
            have a reason.
          </p>
          {slider("expectedAnnualReturn", "Expected annual return",
            asm.expectedAnnualReturn, 2, 10,
            (d, v) => { d.assumptions.expectedAnnualReturn = v; })}
          {slider("inflationRate", "Inflation", asm.inflationRate, 1, 6,
            (d, v) => { d.assumptions.inflationRate = v; })}
          {slider("safeWithdrawalRate", "Safe withdrawal rate",
            asm.safeWithdrawalRate, 2.5, 5,
            (d, v) => { d.assumptions.safeWithdrawalRate = v; })}
          <p className="text-sm text-slate">
            Real return (return − inflation):{" "}
            <strong className="text-navy">{summary.realReturnPct.toFixed(1)}%</strong>
          </p>
          {asm.expectedAnnualReturn <= asm.inflationRate && (
            <p className="rounded-xl bg-gold/10 p-4 text-sm font-medium text-navy">
              Negative/zero real return — your Freedom Date may not be reached.
            </p>
          )}
          <button type="button" className="font-display font-bold text-emerald-dark underline"
            onClick={() => update((d) => {
              d.assumptions = { expectedAnnualReturn: 5, inflationRate: 2.5,
                safeWithdrawalRate: 4 };
              return d;
            })}>
            Reset to defaults (5.0% / 2.5% / 4.0%)
          </button>
        </div>
      );
    }
    return null;
  }

  async function copySummary() {
    const text = [
      "My Freedom Blueprint — key numbers (today's dollars)",
      `Freedom Number: ${fmt(summary.freedomNumber)}`,
      `Spendable assets: ${fmt(summary.liquidAssets)}`,
      `Locked / paper assets: ${fmt(summary.paperAssets)}`,
      `Gap to close: ${fmt(summary.spendableGap)}`,
      `Projected freedom age: ${ageLabel(summary.projectedFreedomAge)}`,
      `Saving a month: ${fmt(sav.monthlySavingsInvestment)}`,
      "Illustrative educational action plan, not personalised financial advice. mymoneydecoder.com",
    ].join("\n");
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    trackBlueprintSummaryExported({ format: "copy_text" });
  }

  const leverDefs: Array<[BlueprintLever, string]> = [
    ["save_500", "+S$500/mo savings"],
    ["spend_minus_10", "−10% monthly spend"],
    ["return_plus_1", "+1% real return"],
  ];

  function summaryBody(): ReactNode {
    return (
      <div className="blueprint-print-area space-y-6">
        <div className="rounded-2xl bg-navy p-6 text-white">
          <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
            Your Freedom Number
          </p>
          <p className="mt-2 font-display text-[clamp(2rem,9vw,3.75rem)] font-extrabold leading-none tabular-nums">
            {fmt(summary.freedomNumber)}
          </p>
          <p className="mt-2 text-sm text-white/80">
            {ageLabel(summary.projectedFreedomAge)} at your current pace ·
            gap {fmt(summary.spendableGap)} · in today&apos;s dollars
          </p>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/20"
            role="progressbar" aria-valuenow={Math.round(summary.progressPct)}
            aria-valuemin={0} aria-valuemax={100} aria-label="Progress to Freedom Number">
            <div className="h-full bg-gold" style={{ width: `${summary.progressPct}%` }} />
          </div>
          <p className="mt-2 text-sm text-white/80">
            {summary.progressPct.toFixed(0)}% of the way there on spendable assets
          </p>
        </div>

        {(() => {
          const primary = buildReport(draft).primary;
          const tiles: Array<[string, string, string]> = [
            ["When could you stop working?",
              ageLabel(primary.freedomAge),
              "Estimated financial independence age at your current pace, under your assumptions."],
            ["Your biggest lever",
              primary.biggestLever ? primary.biggestLever.label : "Complete your answers",
              primary.biggestLever?.deltaYears != null
                ? `About ${Math.abs(primary.biggestLever.deltaYears).toFixed(1)} years earlier if you do it.`
                : "The change that moves your date most."],
            ["Passive income coverage",
              primary.passiveCoveragePct === null ? "Not set yet"
                : `${primary.passiveCoveragePct.toFixed(0)}%`,
              primary.passiveCoveragePct === null
                ? "Add retirement spending to see coverage."
                : `${fmt(primary.passiveMonthly)}/mo entered, against ${fmt(primary.retirementSpend)}/mo retirement spending.`],
            ["If your income stops",
              primary.incomeStopRunwayMonths === null ? "Runway not shown"
                : `${primary.incomeStopRunwayMonths.toFixed(1)} months`,
              primary.incomeStopRunwayMonths === null
                ? "Rough totals do not say how much is cash — split your assets to see your runway."
                : `Cash covers about this long at ${fmt(primary.monthlySpend)}/mo spending.`],
            ["If spending rises 10%",
              ageLabel(primary.spendUpAge),
              primary.spendUpDeltaYears === null
                ? "Freedom age under 10% higher retirement spending."
                : `About ${Math.abs(primary.spendUpDeltaYears).toFixed(1)} years ${primary.spendUpDeltaYears >= 0 ? "later" : "earlier"} than your base date.`],
            ["Year-by-year projection",
              "In your free report below",
              "Every year to your plan-until age — nominal and today's dollars, never blended. Also in the downloads."],
          ];
          return (
            <section aria-labelledby="blueprint-answers-heading"
              className="rounded-2xl border border-emerald-dark/30 bg-emerald-dark/5 p-5">
              <h3 id="blueprint-answers-heading"
                className="font-display text-xl font-extrabold text-navy">
                Your Blueprint in seven answers
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                An illustrative educational action plan from your
                figures — not personalised financial advice. Detail,
                sensitivity and methodology are below, after the answers.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {tiles.map(([q, a, detail]) => (
                  <div key={q} className="rounded-xl bg-white p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate">{q}</p>
                    <p className="mt-1 font-display text-lg font-extrabold leading-snug text-navy">{a}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate">{detail}</p>
                  </div>
                ))}
              </div>
              <h4 className="mt-5 font-display font-bold text-navy">
                Your three prioritised actions
              </h4>
              <ol className="mt-2 space-y-2">
                {primary.topActions.map((item, i) => (
                  <li key={item.title} className="rounded-xl bg-white p-4 text-sm">
                    <strong className="text-navy">{i + 1}. {item.title}</strong>
                    {item.deltaYears !== null && item.deltaYears < 0 &&
                      <span className="text-slate"> · about {Math.abs(item.deltaYears).toFixed(1)} years earlier</span>}
                    <span className="mt-1 block leading-relaxed text-slate">{item.detail}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 font-display font-bold text-navy">
                You should now know what to do first — the rest of this
                page is the working behind it.
              </p>
            </section>
          );
        })()}

        <div className="blueprint-no-print">
          <GenericShareRow
            text="I just built my Freedom Blueprint — a free illustrative action plan that shows your freedom age and the lever that moves it most. Try yours:"
            url="https://mymoneydecoder.com/tools/freedom-blueprint"
            location="blueprint-result"
          />
          <p className="mt-1 text-xs text-slate">
            Sharing sends the tool link only — none of your figures.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-sage bg-white p-5">
            <h3 className="font-display font-bold text-navy">Spendable</h3>
            <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-navy">
              {fmt(summary.liquidAssets)}
            </p>
            <p className="text-sm text-slate">Cash, investments &amp; SRS, minus non-mortgage debt. Today&apos;s dollars.</p>
          </div>
          <div className="rounded-2xl border border-sage bg-white p-5">
            <h3 className="font-display font-bold text-navy">Locked / paper</h3>
            <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-navy">
              {fmt(summary.paperAssets)}
            </p>
            <p className="text-sm text-slate">CPF and property equity — real, but not spendable today. Today&apos;s dollars.</p>
          </div>
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {([
            ["Saving a month", fmt(sav.monthlySavingsInvestment)],
            ["Savings rate", summary.savingsRatePct === null ? "—"
              : `${summary.savingsRatePct.toFixed(0)}% of income`],
            ["Retirement spending", `${fmt(ret.retirementMonthlySpend)}/month`],
            ["Target freedom age", ret.targetFreedomAge ? String(ret.targetFreedomAge) : "—"],
            ["Assumptions", `${asm.expectedAnnualReturn.toFixed(1)}% return · ${asm.inflationRate.toFixed(1)}% inflation · ${asm.safeWithdrawalRate.toFixed(1)}% withdrawal`],
            ["Real return", `${summary.realReturnPct.toFixed(1)}%`],
            ...(p.educationLumpSum > 0
              ? [["Education set-aside (noted)", fmt(p.educationLumpSum)] as [string, string]]
              : []),
            ...(ret.includeCpfLife
              ? [["CPF LIFE", "Expected from 65; not deducted from the target"] as [string, string]]
              : []),
          ] as Array<[string, string]>).map(([k, v]) => (
            <div key={k} className="rounded-xl bg-emerald-dark/5 p-4">
              <dt className="font-bold text-navy">{k}</dt>
              <dd className="mt-1 text-slate">{v}</dd>
            </div>
          ))}
        </dl>

        <div>
          <h3 className="font-display text-lg font-bold text-navy">Top 3 levers</h3>
          <p className="blueprint-no-print mt-1 text-sm text-slate">
            Tap one to see what it does to your freedom age. Your saved plan
            does not change.
          </p>
          <ul className="blueprint-print-only mt-2 space-y-1 text-sm">
            {leverDefs.map(([lever, label]) => {
              const delta = leverDeltaYears(draft, lever);
              return (
                <li key={lever}>
                  {label}: {delta === null
                    ? "still not reached by 90 on these assumptions."
                    : `freedom age moves ${Math.abs(delta).toFixed(1)} years ${delta < 0 ? "earlier" : "later"}.`}
                </li>
              );
            })}
          </ul>
          <div className="blueprint-no-print mt-3 flex flex-wrap gap-2">
            {leverDefs.map(([lever, label]) => {
              const delta = leverDeltaYears(draft, lever);
              return (
                <button key={lever} type="button" aria-pressed={levers[lever]}
                  onClick={() => {
                    setLevers((s) => ({ ...s, [lever]: !s[lever] }));
                    trackBlueprintLeverToggled({ lever });
                  }}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 font-display text-sm font-bold ${levers[lever] ? "border-emerald-dark bg-emerald-dark text-white" : "border-sage bg-white text-navy"}`}>
                  {label}
                  {delta !== null && ` · ${delta.toFixed(1)} yrs`}
                  {delta === null && " · —"}
                </button>
              );
            })}
          </div>
          <div className="blueprint-no-print">
          {leverDefs.filter(([lever]) => levers[lever]).map(([lever, label]) => {
            const delta = leverDeltaYears(draft, lever);
            return (
              <p key={lever} className="mt-2 text-sm text-slate">
                {label}: {delta === null
                  ? "still not reached by 90 on these assumptions."
                  : `freedom age moves ${Math.abs(delta).toFixed(1)} years ${delta < 0 ? "earlier" : "later"}.`}
              </p>
            );
          })}
          </div>
        </div>

        <div className="blueprint-no-print flex flex-wrap gap-3">
          <button type="button" onClick={() => {
              document.querySelectorAll(".blueprint-print-area details")
                .forEach((el) => { (el as HTMLDetailsElement).open = true; });
              trackBlueprintSummaryExported({ format: "print_pdf" });
              window.print();
            }}
            className="inline-flex min-h-11 items-center rounded-full bg-navy px-5 py-3 font-display font-bold text-white">
            Print / save full Blueprint (PDF)
          </button>
          <button type="button" onClick={copySummary}
            className="inline-flex min-h-11 items-center rounded-full border border-navy px-5 py-3 font-display font-bold text-navy">
            {copied ? "Copied" : "Copy key numbers"}
          </button>
          <button type="button" onClick={() => goTo(8)}
            className="inline-flex min-h-11 items-center rounded-full border border-sage px-5 py-3 font-display font-bold text-slate">
            Edit my answers
          </button>
          <p className="w-full text-xs text-slate">
            Print includes the full free report below — sensitivity
            analysis, checklist and methodology. Copy includes your
            exact figures — check before you share it anywhere.
          </p>
        </div>

        <div className="blueprint-no-print rounded-2xl border border-sage bg-white p-5">
          <h3 className="font-display text-lg font-bold text-navy">
            Your next step
          </h3>
          <p className="mt-1 text-sm text-slate">
            {l.creditCardDebt + l.carOrPersonalLoans + l.otherLiabilities > 0
              ? "Debt is dragging your date. Read how the property-loan vs invest maths works, then decide your order."
              : summary.spendableGap > 0
                ? "Your gap closes with income that does not need your time. See what passive income could cover."
                : "You are at or past your number on spendable assets. Check your CPF floor next."}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {l.creditCardDebt + l.carOrPersonalLoans + l.otherLiabilities > 0 ? (
              <Link href="/articles/pay-off-property-loan-or-invest-singapore"
                onClick={() => trackBlueprintNextStep({ target: "property-loan-article" })}
                className="inline-flex min-h-11 items-center rounded-full bg-emerald-dark px-5 py-2.5 font-display text-sm font-bold text-white">
                Read: pay off loan or invest?
              </Link>
            ) : summary.spendableGap > 0 ? (
              <Link href="/tools/passive-income"
                onClick={() => trackBlueprintNextStep({ target: "passive-income" })}
                className="inline-flex min-h-11 items-center rounded-full bg-emerald-dark px-5 py-2.5 font-display text-sm font-bold text-white">
                Try the Passive Income Calculator
              </Link>
            ) : (
              <Link href="/articles/hitting-full-retirement-sum-singapore"
                onClick={() => trackBlueprintNextStep({ target: "cpf-frs-article" })}
                className="inline-flex min-h-11 items-center rounded-full bg-emerald-dark px-5 py-2.5 font-display text-sm font-bold text-white">
                Read: hitting the Full Retirement Sum
              </Link>
            )}
          </div>
        </div>
        <BlueprintReport draft={draft} />
        <p className="text-xs text-slate">
          Generated {new Date(draft.updatedAt).toLocaleDateString("en-SG")} · An
          illustrative educational action plan, not personalised
          financial advice. Wealth is not the destination. Freedom is.
        </p>
      </div>
    );
  }

  // Honest snapshot: until Step 7 spending exists there is no
  // Freedom Number or freedom age yet — say so instead of showing
  // S$0 and the reader's current age as if they were results.
  const hasRetirementSpend = ret.retirementMonthlySpend > 0;
  const snapshot = (
    <div className="space-y-3">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-dark">
        Live snapshot
      </p>
      <p className="font-display text-2xl font-extrabold text-navy">
        {hasRetirementSpend
          ? ageLabel(summary.projectedFreedomAge)
          : "Freedom age after Step 7"}
      </p>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-slate">Freedom Number</dt>
          <dd className="font-bold text-navy">{hasRetirementSpend ? compact(summary.freedomNumber) : "After Step 7"}</dd></div>
        <div className="flex justify-between"><dt className="text-slate">Spendable</dt>
          <dd className="font-bold text-navy">{compact(summary.liquidAssets)}</dd></div>
        <div className="flex justify-between"><dt className="text-slate">Gap</dt>
          <dd className="font-bold text-navy">{hasRetirementSpend ? compact(summary.spendableGap) : "—"}</dd></div>
        <div className="flex justify-between"><dt className="text-slate">Progress</dt>
          <dd className="font-bold text-navy">{hasRetirementSpend ? `${summary.progressPct.toFixed(0)}%` : "—"}</dd></div>
      </dl>
      <p className="text-xs text-slate">Today&apos;s dollars. Updates as you type.</p>
    </div>
  );

  if (!loaded)
    return <p className="text-slate">Loading your plan…</p>;

  return (
    <div>
      <div className="blueprint-no-print flex flex-wrap items-center gap-3">
        <p className="rounded-full bg-navy px-4 py-2 text-sm font-bold text-white">
          {step <= 8 ? `Step ${step} of 8 · ~${Math.max(1, 9 - step)} min left`
            : "Your summary"}
        </p>
        <button type="button" onClick={() => setShowTrust(true)}
          className="inline-flex min-h-11 items-center rounded-full border border-sage bg-white px-4 py-2 text-sm font-bold text-navy">
          🔒 Draft on this device · Privacy
        </button>
      </div>

      {showResume && !pendingCarry && (
        <div className="blueprint-no-print mt-4 rounded-xl bg-emerald-dark/10 p-4 text-sm text-navy">
          <p className="font-display font-bold">Welcome back.</p>
          <p className="mt-1 leading-relaxed">
            Your saved plan is on this device
            {step <= 8 ? `, at Step ${step} of 8` : ", at your summary"}.
            Carry on where you left off, or start over.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setShowResume(false)}
              className="inline-flex min-h-11 items-center rounded-full bg-emerald-dark px-5 py-2 font-display font-bold text-white">
              Continue my plan
            </button>
            <button type="button" onClick={deleteDraft}
              className="inline-flex min-h-11 items-center rounded-full border border-sage bg-white px-5 py-2 font-display font-bold text-navy">
              Start over
            </button>
          </div>
        </div>
      )}

      {pendingCarry && (
        <div className="blueprint-no-print mt-4 rounded-xl border border-gold-dark/40 bg-gold/10 p-4 text-sm text-navy"
          role="alertdialog" aria-labelledby="blueprint-collision-heading">
          <p id="blueprint-collision-heading" className="font-display font-bold">
            You have a saved plan on this device — and new{" "}
            {pendingCarry.source === "full_score"
              ? "Full Freedom Score"
              : pendingCarry.source === "fire_planner"
                ? "FIRE planner"
                : "Basic Freedom Check"}{" "}
            answers just arrived.
          </p>
          <p className="mt-1 leading-relaxed">
            Use the new answers and start the Blueprint from them, or
            keep your saved plan as it is? Your exact figures are
            not sent to us — both sets stay in this browser.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => resolveCollision(true)}
              className="inline-flex min-h-11 items-center rounded-full bg-emerald-dark px-5 py-2 font-display font-bold text-white">
              Use my new answers
            </button>
            <button type="button" onClick={() => resolveCollision(false)}
              className="inline-flex min-h-11 items-center rounded-full border border-sage bg-white px-5 py-2 font-display font-bold text-navy">
              Keep my saved plan
            </button>
          </div>
        </div>
      )}

      {showPrefill && carried && step === 1 && (
        <div className="blueprint-no-print mt-4 flex items-start justify-between gap-3 rounded-xl bg-emerald-dark/10 p-4 text-sm text-navy">
          <div>
            <p>
              ✓ Carried from your{" "}
              {carried.source === "full_score"
                ? "Full Freedom Score"
                : carried.source === "fire_planner"
                  ? "FIRE planner"
                  : "Basic Freedom Check"}
              : {carried.carriedLabels.join(", ")}. Check them as you
              go — edit anytime.
            </p>
            {carried.carriedNotes.map((note) => (
              <p key={note} className="mt-1">{note}</p>
            ))}
          </div>
          <button type="button" aria-label="Dismiss"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center font-bold" onClick={() => setShowPrefill(false)}>×</button>
        </div>
      )}

      {step <= 8 && (
        <ol className="blueprint-no-print mt-5 flex flex-wrap gap-1" aria-label="Plan steps">
          {STEP_LABELS.map((label, i) => (
            <li key={label}>
              <button type="button" disabled={i + 1 > step && !draft.completedSteps.includes(i + 1)}
                onClick={() => goTo(i + 1)}
                aria-current={step === i + 1 ? "step" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-3 py-1 text-xs font-bold ${step === i + 1 ? "bg-emerald-dark text-white" : draft.completedSteps.includes(i + 1) ? "bg-emerald-dark/10 text-navy" : "bg-white text-slate"}`}>
                {i + 1}. {label}
              </button>
            </li>
          ))}
        </ol>
      )}

      {/* Mobile live snapshot bar */}
      {step >= 2 && step <= 8 && (
        <div className="blueprint-no-print sticky top-[72px] z-20 mt-4 rounded-xl border border-sage bg-white lg:hidden">
          <button type="button" className="flex h-12 w-full items-center justify-between px-4 text-sm font-bold text-navy"
            aria-expanded={snapshotOpen} onClick={() => setSnapshotOpen((o) => !o)}>
            <span>{hasRetirementSpend
              ? `Est. Freedom Age: ${summary.projectedFreedomAge === null
                  ? "90+" : Math.round(summary.projectedFreedomAge)}`
              : "Freedom age after Step 7"}</span>
            <span>Spendable: {compact(summary.liquidAssets)}</span>
          </button>
          {snapshotOpen && <div className="border-t border-sage p-4">{snapshot}</div>}
        </div>
      )}

      <div className={step === 1
        ? "mx-auto mt-6 max-w-[640px]"
        : "mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"}>
        <section className="rounded-2xl border border-sage bg-white/60 p-5 sm:p-7"
          aria-labelledby="blueprint-step-heading">
          <h2 id="blueprint-step-heading" ref={headingRef} tabIndex={-1}
            className="scroll-mt-24 font-display text-2xl font-extrabold text-navy focus:outline-none">
            {step <= 8 ? STEP_LABELS[step - 1] : "Freedom Blueprint summary"}
          </h2>
          <div className="mt-5">
            {step <= 8 ? stepBody() : summaryBody()}
          </div>
          {step <= 8 && (
            <div className="blueprint-no-print sticky bottom-[calc(var(--consent-banner-height,0px)+0.75rem)] z-20 mt-8 rounded-2xl border border-sage bg-white/95 p-2 shadow-lg backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
              {Object.keys(errors).length > 0 && (
                <p role="alert" className="px-2 pb-2 text-sm font-bold text-red-700">
                  {Object.values(errors)[0]}
                </p>
              )}
              <div className="flex items-center justify-between gap-3">
                <button type="button" disabled={step === 1}
                  onClick={() => goTo(step - 1)}
                  className="inline-flex min-h-11 items-center rounded-full border border-sage px-5 py-3 font-display font-bold text-slate disabled:opacity-40">
                  Back
                </button>
                <button type="button" onClick={continueStep}
                  className="inline-flex min-h-11 items-center rounded-full bg-emerald-dark px-6 py-3 font-display font-bold text-white">
                  {step === 8 ? "See my summary" : "Continue"}
                </button>
              </div>
            </div>
          )}
        </section>
        {step >= 2 && (
          <aside className="blueprint-no-print hidden lg:block">
            <div className="sticky top-[88px] rounded-2xl border border-sage bg-white p-5">
              {snapshot}
            </div>
          </aside>
        )}
      </div>

      {showTrust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
          role="dialog" aria-modal="true" aria-labelledby="trust-heading">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6">
            <h2 id="trust-heading" className="font-display text-xl font-extrabold text-navy">
              Draft saved on this device
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              Your draft saves automatically in this browser on this
              device, with no expiry, until you delete it here or clear
              browser storage — the same arrangement as the Full Freedom
              Score draft. The Basic Freedom Check is different:
              tab-only, unless you carry answers forward. Exact figures
              are not sent to MyMoneyDecoder. Analytics records usage,
              choices (such as individual/household mode and export
              format) and banded results, never exact figures. A cookie
              identifier is used only if you accept analytics cookies;
              if you decline, Google may still receive limited
              cookieless signals, and Vercel Analytics records page
              views either way. Deleting here removes this Blueprint
              draft and carry-forward answers only — not your Full
              Freedom Score draft or cookie choice.
            </p>
            <p className="mt-3 text-sm">
              <Link href="/legal/privacy"
                className="font-bold text-emerald-dark underline">
                Privacy policy
              </Link>
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => setShowTrust(false)}
                className="inline-flex min-h-11 items-center rounded-full bg-navy px-5 py-2.5 font-display font-bold text-white">
                Keep my draft
              </button>
              <button type="button" onClick={deleteDraft}
                className="inline-flex min-h-11 items-center rounded-full border border-red-700 px-5 py-2.5 font-display font-bold text-red-700">
                Delete my draft
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
