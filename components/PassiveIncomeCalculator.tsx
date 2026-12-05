"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import MoneyInput from "@/components/MoneyInput";
import {
  FIELD_DEFINITIONS,
  PASSIVE_INCOME_DEFAULTS,
  YIELD_LIMITS,
} from "@/config/passive-income-assumptions";
import {
  calculatePassiveIncome,
  type PassiveIncomeInputs,
} from "@/lib/passive-income-calculator";
import { calculatorAmountRange, trackEvent } from "@/lib/analytics";

/**
 * Passive Income Calculator — "Can your investments cover your
 * income needs?"
 *
 * Single-screen calculator with live results (SRS pattern, not a
 * wizard). All maths runs on the engine in
 * lib/passive-income-calculator.ts, from the reader's own inputs.
 * The annual yield is a figure the reader supplies — an assumption,
 * not a forecast, and nothing here presents any yield as typical or
 * guaranteed. Figures are illustrative estimates for education, not
 * advice.
 *
 * Draft saving is opt-in: nothing is stored unless the reader ticks
 * "Save my entries on this device". A saved draft can be deleted at
 * any time with the visible "Delete saved entries" button.
 *
 * Analytics: lib/analytics.ts has no dedicated passive-income
 * helpers (its CalculatorType union does not include
 * "passive-income"), so the standard calculator events are fired
 * here with trackEvent directly, in the same shape as the Freedom
 * calculator's — calculator_view on mount, calculator_start on the
 * first edit, calculator_complete + calculator_result_view once on
 * the first edit that produces a valid result. Only the coarse
 * amount-range bucket is sent (calculatorAmountRange on the
 * annualised total passive income) — never an exact figure or a
 * typed input.
 */

const CALCULATOR_TYPE = "passive-income";
const CALCULATOR_VERSION = "1.0";
const DRAFT_KEY = "mmd-passive-income-draft";

const DISCLAIMER =
  "This calculator provides illustrative estimates for educational purposes only, based on the assumptions you enter. It does not constitute financial, investment, tax or legal advice.";

function formatSGD(value: number): string {
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

function formatPct(fraction: number): string {
  const pct = fraction * 100;
  return `${pct.toFixed(pct % 1 === 0 ? 0 : 1)}%`;
}

interface Draft {
  investablePortfolio: number;
  annualYield: number;
  otherMonthlyPassiveIncome: number;
  monthlyIncomeNeed: number;
}

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Draft>;
    if (
      typeof parsed.investablePortfolio !== "number" ||
      typeof parsed.annualYield !== "number" ||
      typeof parsed.otherMonthlyPassiveIncome !== "number" ||
      typeof parsed.monthlyIncomeNeed !== "number"
    ) {
      return null;
    }
    return parsed as Draft;
  } catch {
    return null;
  }
}

function isValidResult(result: { coveragePercent: number | null }): boolean {
  return (
    result.coveragePercent !== null &&
    Number.isFinite(result.coveragePercent) &&
    result.coveragePercent >= 0
  );
}

export default function PassiveIncomeCalculator() {
  const [investablePortfolio, setInvestablePortfolio] = useState<number>(
    PASSIVE_INCOME_DEFAULTS.investablePortfolio,
  );
  const [annualYield, setAnnualYield] = useState<number>(
    PASSIVE_INCOME_DEFAULTS.annualYield,
  );
  const [otherMonthlyPassiveIncome, setOtherMonthlyPassiveIncome] =
    useState<number>(PASSIVE_INCOME_DEFAULTS.otherMonthlyPassiveIncome);
  const [monthlyIncomeNeed, setMonthlyIncomeNeed] = useState<number>(
    PASSIVE_INCOME_DEFAULTS.monthlyIncomeNeed,
  );
  const [saveDraft, setSaveDraft] = useState(false);
  const [draftExists, setDraftExists] = useState(false);

  const userEdited = useRef(false);
  const startedTracked = useRef(false);
  const completedTracked = useRef(false);
  const draftLoaded = useRef(false);

  // Analytics: view on mount (mirrors trackFreedomCalculatorOpened:
  // calculator_view + legacy calculator_opened).
  useEffect(() => {
    trackEvent("calculator_view", {
      calculator_type: CALCULATOR_TYPE,
      calculator_version: CALCULATOR_VERSION,
    });
    trackEvent("calculator_opened");
  }, []);

  // Restore a saved draft, if the reader previously opted in. Runs
  // once, after mount, so the server render and first paint match.
  useEffect(() => {
    if (draftLoaded.current) return;
    draftLoaded.current = true;
    const draft = readDraft();
    if (!draft) return;
    setInvestablePortfolio(draft.investablePortfolio);
    setAnnualYield(draft.annualYield);
    setOtherMonthlyPassiveIncome(draft.otherMonthlyPassiveIncome);
    setMonthlyIncomeNeed(draft.monthlyIncomeNeed);
    setSaveDraft(true);
    setDraftExists(true);
  }, []);

  // Persist the draft while saving is switched on; remove it when
  // switched off. A restored draft does not count as a user edit —
  // userEdited is only set by the input handlers below.
  useEffect(() => {
    if (!saveDraft) return;
    try {
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          investablePortfolio,
          annualYield,
          otherMonthlyPassiveIncome,
          monthlyIncomeNeed,
        }),
      );
      setDraftExists(true);
    } catch {
      // Storage unavailable (private mode) — the calculator still works.
    }
  }, [
    saveDraft,
    investablePortfolio,
    annualYield,
    otherMonthlyPassiveIncome,
    monthlyIncomeNeed,
  ]);

  const engineInputs: PassiveIncomeInputs = useMemo(
    () => ({
      investablePortfolio,
      annualYield,
      otherMonthlyPassiveIncome,
      monthlyIncomeNeed,
    }),
    [
      investablePortfolio,
      annualYield,
      otherMonthlyPassiveIncome,
      monthlyIncomeNeed,
    ],
  );

  const result = useMemo(
    () => calculatePassiveIncome(engineInputs),
    [engineInputs],
  );

  // Completion + result view: once, on the first user edit that
  // produces a valid result (monthly need above 0, coverage finite).
  // Only the coarse amount-range bucket is sent — never an exact
  // figure or a typed input.
  useEffect(() => {
    if (!userEdited.current || completedTracked.current) return;
    if (!isValidResult(result)) return;
    completedTracked.current = true;
    trackEvent("calculator_complete", {
      calculator_type: CALCULATOR_TYPE,
      calculator_version: CALCULATOR_VERSION,
      completion_status: "completed",
      calculator_amount_range: calculatorAmountRange(
        result.totalMonthlyPassiveIncome * 12,
      ),
    });
    trackEvent("calculator_result_view", {
      calculator_type: CALCULATOR_TYPE,
      calculator_version: CALCULATOR_VERSION,
      completion_status: "completed",
    });
  }, [result]);

  /** Mark a genuine user edit; fires calculator_start once. */
  function noteEdit() {
    userEdited.current = true;
    if (startedTracked.current) return;
    startedTracked.current = true;
    trackEvent("calculator_start", {
      calculator_type: CALCULATOR_TYPE,
      calculator_version: CALCULATOR_VERSION,
      completion_status: "started",
    });
    trackEvent("calculator_started");
  }

  function resetAll() {
    noteEdit();
    setInvestablePortfolio(PASSIVE_INCOME_DEFAULTS.investablePortfolio);
    setAnnualYield(PASSIVE_INCOME_DEFAULTS.annualYield);
    setOtherMonthlyPassiveIncome(
      PASSIVE_INCOME_DEFAULTS.otherMonthlyPassiveIncome,
    );
    setMonthlyIncomeNeed(PASSIVE_INCOME_DEFAULTS.monthlyIncomeNeed);
  }

  function deleteSavedEntries() {
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Storage unavailable — nothing to delete.
    }
    setSaveDraft(false);
    setDraftExists(false);
    resetAll();
  }

  function toggleSaveDraft(checked: boolean) {
    noteEdit();
    setSaveDraft(checked);
    if (!checked) {
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Storage unavailable — nothing to delete.
      }
      setDraftExists(false);
    }
  }

  const coverage = result.coveragePercent;
  const gapOrSurplus = result.monthlyGapOrSurplus;
  const needEntered = monthlyIncomeNeed > 0;

  return (
    <section aria-labelledby="passive-income-heading">
      <h2 id="passive-income-heading" className="sr-only">
        Passive income calculator
      </h2>

      {/* Inputs */}
      <div className="space-y-8">
        <div>
          <label
            htmlFor="investable-portfolio"
            className="font-display text-base font-bold text-navy"
          >
            Investable portfolio (S$)
          </label>
          <p className="mt-1 text-sm text-slate">
            {FIELD_DEFINITIONS.investablePortfolio}
          </p>
          <div className="mt-3 flex items-center gap-2">
            <span aria-hidden="true" className="text-lg font-bold text-navy">
              S$
            </span>
            <MoneyInput
              id="investable-portfolio"
              value={investablePortfolio}
              onChange={(v) => {
                noteEdit();
                setInvestablePortfolio(v);
              }}
              ariaLabel="Investable portfolio, S$"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="annual-yield"
            className="flex items-baseline justify-between font-display text-base font-bold text-navy"
          >
            <span>Annual yield on your portfolio</span>
            <span className="text-2xl">{formatPct(annualYield)}</span>
          </label>
          <p className="mt-1 text-sm text-slate">
            {FIELD_DEFINITIONS.annualYield}
          </p>
          <input
            id="annual-yield"
            type="range"
            min={YIELD_LIMITS.min}
            max={YIELD_LIMITS.max}
            step={0.001}
            value={annualYield}
            onChange={(e) => {
              noteEdit();
              setAnnualYield(Number(e.target.value));
            }}
            className="fire-slider mt-3 w-full"
          />
          <div className="mt-3 flex items-center gap-2">
            <MoneyInput
              value={annualYield}
              onChange={(v) => {
                noteEdit();
                setAnnualYield(v);
              }}
              ariaLabel="Annual yield, percent"
              toDisplay={(v) => Number((v * 100).toFixed(1))}
              fromDisplay={(v) => v / 100}
            />
            <span aria-hidden="true" className="text-lg font-bold text-navy">
              %
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="other-passive"
            className="font-display text-base font-bold text-navy"
          >
            Other monthly passive income (S$)
          </label>
          <p className="mt-1 text-sm text-slate">
            {FIELD_DEFINITIONS.otherMonthlyPassiveIncome}
          </p>
          <div className="mt-3 flex items-center gap-2">
            <span aria-hidden="true" className="text-lg font-bold text-navy">
              S$
            </span>
            <MoneyInput
              id="other-passive"
              value={otherMonthlyPassiveIncome}
              onChange={(v) => {
                noteEdit();
                setOtherMonthlyPassiveIncome(v);
              }}
              ariaLabel="Other monthly passive income, S$"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="monthly-need"
            className="font-display text-base font-bold text-navy"
          >
            Monthly income need (S$)
          </label>
          <p className="mt-1 text-sm text-slate">
            {FIELD_DEFINITIONS.monthlyIncomeNeed}
          </p>
          <div className="mt-3 flex items-center gap-2">
            <span aria-hidden="true" className="text-lg font-bold text-navy">
              S$
            </span>
            <MoneyInput
              id="monthly-need"
              value={monthlyIncomeNeed}
              onChange={(v) => {
                noteEdit();
                setMonthlyIncomeNeed(v);
              }}
              ariaLabel="Monthly income need, S$"
            />
          </div>
          {!needEntered && (
            <p className="mt-2 rounded-lg border border-gold bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
              Enter your monthly income need above to see how much of it
              your passive income covers.
            </p>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mt-10">
        <div className="rounded-2xl bg-navy px-6 py-8 text-center text-ivory">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-ivory/70">
            Your total monthly passive income
          </p>
          <p className="mt-3 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
            {formatSGD(result.totalMonthlyPassiveIncome)}
            <span className="text-2xl text-ivory/70"> / month</span>
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ivory/80">
            {formatSGD(result.monthlyInvestmentIncome)} a month from your
            portfolio at a {formatPct(annualYield)} annual yield
            {otherMonthlyPassiveIncome > 0
              ? `, plus ${formatSGD(otherMonthlyPassiveIncome)} a month of other passive income`
              : ""}
            . An illustrative estimate based on your own assumptions.
          </p>
          {needEntered && coverage !== null && (
            <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
              That covers{" "}
              <strong>{formatPct(coverage)}</strong> of your{" "}
              {formatSGD(monthlyIncomeNeed)} monthly need
              {result.fullyCovered
                ? " — your passive income covers your needs."
                : ` — a gap of ${formatSGD(Math.abs(gapOrSurplus))} a month.`}
            </p>
          )}
        </div>

        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-sage bg-white px-5 py-4">
            <dt className="text-xs font-bold uppercase tracking-wide text-slate">
              Coverage of your needs
            </dt>
            <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
              {coverage === null ? "—" : formatPct(coverage)}
            </dd>
            <dd className="mt-1 text-sm text-slate">
              {coverage === null
                ? "Enter a monthly income need to see your coverage."
                : result.fullyCovered
                  ? "Your passive income covers your monthly need in full."
                  : "The share of your monthly need your passive income covers."}
            </dd>
          </div>
          <div className="rounded-xl border border-sage bg-white px-5 py-4">
            <dt className="text-xs font-bold uppercase tracking-wide text-slate">
              Monthly {gapOrSurplus >= 0 ? "surplus" : "gap"}
            </dt>
            <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
              {needEntered
                ? formatSGD(Math.abs(gapOrSurplus))
                : formatSGD(result.totalMonthlyPassiveIncome)}
            </dd>
            <dd className="mt-1 text-sm text-slate">
              {needEntered
                ? gapOrSurplus >= 0
                  ? "Left over each month after your needs are covered."
                  : "Short each month against your needs."
                : "Your total monthly passive income — enter a monthly need to see the gap or surplus."}
            </dd>
          </div>
          <div className="rounded-xl border border-sage bg-white px-5 py-4">
            <dt className="text-xs font-bold uppercase tracking-wide text-slate">
              Years your portfolio could cover your needs
            </dt>
            <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
              {result.yearsCovered === null
                ? needEntered
                  ? "Indefinite"
                  : "—"
                : `${result.yearsCovered.toFixed(1)} years`}
            </dd>
            <dd className="mt-1 text-sm text-slate">
              {result.yearsCovered === null
                ? needEntered
                  ? "Your yield alone covers your needs, so the portfolio is never drawn down."
                  : "Enter a monthly income need to see this."
                : "If your other income stopped, drawing your monthly need from the portfolio at the stated yield."}
            </dd>
          </div>
        </dl>

        {needEntered && !result.fullyCovered && (
          <p className="mt-4 rounded-xl border border-sage bg-white px-5 py-4 text-sm leading-relaxed text-slate">
            {result.portfolioNeededForFullCoverage !== null ? (
              <>
                At a {formatPct(annualYield)} annual yield, a portfolio of
                about{" "}
                <strong className="text-navy">
                  {formatSGD(result.portfolioNeededForFullCoverage)}
                </strong>{" "}
                would cover your {formatSGD(monthlyIncomeNeed)} monthly need
                from yield alone
                {otherMonthlyPassiveIncome > 0
                  ? " after your other passive income"
                  : ""}
                . This is arithmetic on your assumptions, not a target or a
                recommendation.
              </>
            ) : (
              <>
                At a 0% yield no portfolio, however large, produces income —
                change the yield above to see how the picture changes.
              </>
            )}
          </p>
        )}

        <div className="mt-6 rounded-lg border border-sage border-l-4 border-l-gold bg-sage/50 px-5 py-4">
          <p className="text-sm leading-relaxed text-slate">{DISCLAIMER}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            The yield is an assumption you supply, not a forecast: actual
            returns vary, and your portfolio can fall as well as rise. Try a
            lower yield — for example 2% — to see how much the answer
            depends on it.
          </p>
        </div>

        <details className="mt-4 rounded-xl border border-sage bg-white px-5 py-4">
          <summary className="cursor-pointer font-display text-base font-bold text-navy">
            How this is worked out
          </summary>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate">
            <li>
              Monthly income from your portfolio: portfolio × annual yield ÷
              12.
            </li>
            <li>
              Total monthly passive income: that figure plus your other
              monthly passive income.
            </li>
            <li>
              Coverage: total monthly passive income ÷ your monthly income
              need.
            </li>
            <li>
              Years covered: how long the portfolio would last if you drew
              your monthly need from it at the stated yield. If the yield
              alone covers your need, it lasts indefinitely.
            </li>
          </ul>
        </details>

        {/* Draft saving (opt-in) + reset */}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-sage pt-5">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-navy">
            <input
              type="checkbox"
              checked={saveDraft}
              onChange={(e) => toggleSaveDraft(e.target.checked)}
              className="h-4 w-4 accent-emerald"
            />
            Save my entries on this device
          </label>
          <button
            type="button"
            onClick={resetAll}
            className="font-display text-sm font-bold text-emerald underline underline-offset-2 hover:text-navy"
          >
            Reset to defaults
          </button>
          {draftExists && (
            <button
              type="button"
              onClick={deleteSavedEntries}
              className="font-display text-sm font-bold text-emerald underline underline-offset-2 hover:text-navy"
            >
              Delete saved entries
            </button>
          )}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate">
          Your entries stay in your browser and are never sent to us. Saving
          is off unless you switch it on.
        </p>
      </div>
    </section>
  );
}
