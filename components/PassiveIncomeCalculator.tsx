"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import MoneyInput from "@/components/MoneyInput";
import TrackedLink from "@/components/TrackedLink";
import { buttonClasses } from "@/lib/button-classes";
import CalculatorField from "@/components/calculator/CalculatorField";
import ResultsBar from "@/components/calculator/ResultsBar";
import Disclosure from "@/components/calculator/Disclosure";
import {
  FIELD_DEFINITIONS,
  PASSIVE_INCOME_DEFAULTS,
  YIELD_LIMITS,
} from "@/config/passive-income-assumptions";
import {
  calculatePassiveIncome,
  clampPassiveYield,
  formatCoveragePercent,
  formatPassiveSGD,
  sanitizePassiveDraft,
  type PassiveIncomeInputs,
} from "@/lib/passive-income-calculator";
import { calculatorAmountRange, trackEvent } from "@/lib/analytics";
import { passiveInsights, passiveScenario } from "@/lib/result-insights-b";
import {
  NextActions,
  TopLeverPanel,
  WhatIfPanel,
  WhatIfSlider,
} from "@/components/ResultInsightsB";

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
export const PASSIVE_INCOME_DRAFT_KEY = "mmd-passive-income-draft";
const DRAFT_KEY = PASSIVE_INCOME_DRAFT_KEY;

const DISCLAIMER =
  "This calculator provides illustrative estimates for educational purposes only, based on the assumptions you enter. It does not constitute financial, investment, tax or legal advice.";

function formatSGD(value: number): string {
  return formatPassiveSGD(value);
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
    // Shape-validate and sanitise: numbers finite/non-negative and
    // the yield clamped to the UI limit, so a corrupted draft can
    // never restore a rate the engine would not use.
    return sanitizePassiveDraft(JSON.parse(raw), YIELD_LIMITS.max);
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
  // What-if deltas start at zero (scenario = base result) and are
  // never saved in the draft.
  const [whatIfExtraPortfolio, setWhatIfExtraPortfolio] = useState(0);
  const [whatIfYieldDeltaPp, setWhatIfYieldDeltaPp] = useState(0);
  const [whatIfNeedCut, setWhatIfNeedCut] = useState(0);
  const [saveDraft, setSaveDraft] = useState(false);
  const [draftExists, setDraftExists] = useState(false);
  // Until the reader edits a figure (or a saved draft of their own
  // entries is restored), the defaults are a starting example and
  // are labelled as one (mobile audit finding 15) — they must not
  // read as personal results. State, not the userEdited ref, so
  // the label clears on the first edit render.
  const [hasEdited, setHasEdited] = useState(false);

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
    // Restored entries are the reader's own, not the example.
    setHasEdited(true);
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

  /**
   * Mark a genuine user edit; fires calculator_start once.
   * `figureEdit` is false for non-figure actions (saving/reset)
   * so they do not clear the starting-example label by themselves.
   */
  function noteEdit(figureEdit = true) {
    if (figureEdit) setHasEdited(true);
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
    noteEdit(false);
    // Back to the defaults: the starting-example label returns.
    setHasEdited(false);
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
    noteEdit(false);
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

  const insights = passiveInsights(engineInputs);
  const scenario = passiveScenario(engineInputs, {
    extraPortfolio: whatIfExtraPortfolio,
    yieldDelta: whatIfYieldDeltaPp / 100,
    needCutMonthly: whatIfNeedCut,
  });
  const whatIfModified =
    whatIfExtraPortfolio !== 0 ||
    whatIfYieldDeltaPp !== 0 ||
    whatIfNeedCut !== 0;
  const coverage = result.coveragePercent;
  const gapOrSurplus = result.monthlyGapOrSurplus;
  const needEntered = monthlyIncomeNeed > 0;
  // A null coverage gain means the lever removes the whole need
  // (need ≤ S$500), so there is no points figure to show — label
  // it, never render "+undefined points".
  const gainLabel = (gainPp: number | null): string =>
    gainPp === null
      ? "covers the whole need"
      : `+${gainPp.toFixed(1)} points`;

  return (
    <section aria-labelledby="passive-income-heading">
      <h2 id="passive-income-heading" className="sr-only">
        Passive income calculator
      </h2>

      {/* Live mini-summary + jump link (mobile audit finding 4):
          the full result sits below the inputs, so while editing
          on a phone the headline figure stays visible here with a
          way straight to the result. */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-panel border border-sage bg-white/70 px-5 py-3">
        <p className="text-sm leading-relaxed text-slate">
          <strong className="font-display text-base font-extrabold tabular-nums text-navy">
            {formatSGD(result.totalMonthlyPassiveIncome)}/month
          </strong>
          {coverage !== null && (
            <>
              {" "}
              · covers {formatCoveragePercent(coverage)} of your
              need
            </>
          )}
          {!hasEdited && (
            <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-xs font-bold text-navy">
              Starting example
            </span>
          )}
        </p>
        <a
          href="#results-heading"
          className="inline-flex min-h-11 items-center font-display text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
        >
          See full result ↓
        </a>
      </div>

      {/* Inputs */}
      <div className="space-y-10">
        <CalculatorField
          id="investable-portfolio"
          label="Investable portfolio (S$)"
          description={FIELD_DEFINITIONS.investablePortfolio}
          tooltipTerm="Investable portfolio"
          tooltip="This is the amount your passive income is calculated from, so it should only include money that is actually invested or available to invest. Including money you need for daily spending would overstate the income you can count on."
        >
          <div className="flex items-center gap-2">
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
              ariaDescribedBy="investable-portfolio-description"
            />
          </div>
        </CalculatorField>

        <CalculatorField
          id="annual-yield"
          label="Annual yield on your portfolio"
          description={FIELD_DEFINITIONS.annualYield}
          tooltipTerm="Annual yield"
          tooltip="Yield is the income your portfolio produces in a year, as a percentage of its value. It is an assumption you set — not a promise — and it can fall as well as rise, so try a lower figure to see how much the answer depends on it."
          trailing={<span className="text-2xl">{formatPct(annualYield)}</span>}
        >
          <div>
            <input
              id="annual-yield"
              type="range"
              min={YIELD_LIMITS.min}
              max={YIELD_LIMITS.max}
              step={0.001}
              value={annualYield}
              onChange={(e) => {
                noteEdit();
                setAnnualYield(
                  clampPassiveYield(Number(e.target.value), YIELD_LIMITS.max),
                );
              }}
              className="fire-slider mt-3 w-full"
            />
            <div className="mt-3 flex items-center gap-2">
              <MoneyInput
                value={annualYield}
                onChange={(v) => {
                  noteEdit();
                  // Clamp typed yield to the UI/engine limit so the
                  // displayed rate is the rate in the maths.
                  setAnnualYield(clampPassiveYield(v, YIELD_LIMITS.max));
                }}
                ariaLabel="Annual yield, percent"
                toDisplay={(v) => Number((v * 100).toFixed(1))}
                fromDisplay={(v) => v / 100}
                ariaDescribedBy="annual-yield-description"
              />
              <span aria-hidden="true" className="text-lg font-bold text-navy">
                %
              </span>
            </div>
          </div>
        </CalculatorField>

        <CalculatorField
          id="other-passive"
          label="Other monthly passive income (S$)"
          description={FIELD_DEFINITIONS.otherMonthlyPassiveIncome}
          tooltipTerm="Other passive income"
          tooltip="Income that arrives regularly without selling investments — rent, interest, or dividends paid out in cash. It is counted separately because it does not depend on your portfolio’s yield."
        >
          <div className="flex items-center gap-2">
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
              ariaDescribedBy="other-passive-description"
            />
          </div>
        </CalculatorField>

        <CalculatorField
          id="monthly-need"
          label="Monthly income need (S$)"
          description={FIELD_DEFINITIONS.monthlyIncomeNeed}
          tooltipTerm="Monthly income need"
          tooltip="The monthly spending your passive income has to cover. Use your essential spending as a starting point, then try a fuller lifestyle figure to see how much more income that would need."
        >
          <div className="flex items-center gap-2">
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
              ariaDescribedBy="monthly-need-description"
            />
          </div>
          {!needEntered && (
            <p className="mt-3 border-l-2 border-gold pl-3 text-sm leading-relaxed text-navy">
              Enter your monthly income need above to see how much of it
              your passive income covers.
            </p>
          )}
        </CalculatorField>
      </div>

      {/* Results */}
      <div className="mt-14 border-t border-sage/80 pt-10">
        <h2
          id="results-heading"
          tabIndex={-1}
          className="scroll-mt-24 font-display text-2xl font-extrabold text-navy outline-none"
        >
          Your illustrative results
        </h2>
        {!hasEdited && (
          <p className="mt-2 text-sm leading-relaxed text-slate">
            <span className="rounded-full bg-gold/20 px-2 py-0.5 text-xs font-bold text-navy">
              Starting example
            </span>{" "}
            These figures use the starting example above — change any
            figure to see your own.
          </p>
        )}
        <div className="mt-6 rounded-panel bg-navy px-6 py-10 text-center text-ivory">
          <p className="text-xs font-bold uppercase tracking-eyebrow text-ivory/70">
            Your total monthly passive income
          </p>
          <p className="mt-3 whitespace-nowrap font-display text-[clamp(1.625rem,9.5vw,2.5rem)] font-extrabold leading-none tracking-tight tabular-nums sm:text-6xl">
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
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-panel bg-white/70 p-5">
            <ResultsBar
              label="Coverage of your needs"
              ratio={coverage}
              caption={
                coverage === null
                  ? "Enter a monthly income need to see your coverage."
                  : result.fullyCovered
                    ? "Your passive income covers your monthly need in full."
                    : "The share of your monthly need your passive income covers."
              }
            />
          </div>
          <div className="rounded-panel bg-white/70 p-5">
            <dt className="text-xs font-bold uppercase tracking-wide text-slate">
              {needEntered
                ? `Monthly ${gapOrSurplus >= 0 ? "surplus" : "gap"}`
                : "Monthly passive income"}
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
          <div className="rounded-panel bg-white/70 p-5">
            <dt className="text-xs font-bold uppercase tracking-wide text-slate">
              Years your portfolio could cover your needs
            </dt>
            <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
              {result.yearsCovered === null
                ? needEntered
                  ? "Indefinite"
                  : "—"
                : result.yearsCovered > 50
                  ? "50+ years"
                  : `${result.yearsCovered.toFixed(1)} years`}
            </dd>
            <dd className="mt-1 text-sm text-slate">
              {result.yearsCovered === null
                ? needEntered
                  ? otherMonthlyPassiveIncome >= monthlyIncomeNeed
                    ? "Your other passive income alone covers your monthly need, so the portfolio is never drawn down."
                    : "Your yield alone covers your needs, so the portfolio is never drawn down."
                  : "Enter a monthly income need to see this."
                : result.yearsCovered > 50
                  ? "Near the point where yield alone covers your needs — the exact figure swings wildly with small changes, so it is shown as 50+ rather than a precise-looking number."
                  : "If your other income stopped, drawing your monthly need from the portfolio at the stated yield."}
            </dd>
          </div>
        </dl>


        {/* One primary next-tool CTA (mobile audit finding 5),
            directly under the key figures. Ranked actions below
            are article-only and the page-level NextSteps section
            is gone; the Full Freedom Score stays as a quiet
            secondary link. */}
        <div className="mt-5 rounded-panel border border-sage bg-white/70 p-5 text-center sm:flex sm:items-center sm:justify-between sm:gap-6 sm:text-left">
          <div>
            <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
              Next step
            </p>
            <p className="mt-1 font-display text-lg font-extrabold text-navy">
              Turn monthly coverage into a timeline
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              The Freedom Number planner estimates the portfolio and
              age that make this income permanent.
            </p>
          </div>
          <Link
            href="/tools/fire"
            className={buttonClasses({ variant: "primary", size: "lg", className: "mt-4 min-h-[52px] w-full whitespace-nowrap sm:mt-0 sm:w-auto sm:shrink-0" })}
          >
            Plan your path to freedom
          </Link>
        </div>
        <p className="mt-2 text-center text-sm text-slate sm:text-left">
          Or{" "}
          <TrackedLink
            href="/tools/freedom-calculator"
            events={[
              {
                event: "full_freedom_score_click",
                location: "passive-income-results",
              },
            ]}
            className="inline-flex min-h-11 items-center font-semibold text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            get your Full Freedom Score →
          </TrackedLink>
        </p>
        <p className="mt-1 text-center text-sm text-slate sm:text-left">
          Already scored?{" "}
          <TrackedLink
            href="/tools/freedom-blueprint"
            events={[
              {
                event: "wealth_tool_click",
                tool: "freedom-blueprint",
                location: "passive-income-results",
              },
            ]}
            className="inline-flex min-h-11 items-center font-semibold text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            Step 3: build your Freedom Blueprint →
          </TrackedLink>
        </p>

        {needEntered && insights.topLever && (
          <TopLeverPanel
            title={
              result.fullyCovered
                ? `Covered — with ${formatSGD(gapOrSurplus)} a month to spare`
                : insights.topLever.coverageGainPp === null
                  ? `${insights.topLever.label} covers the whole need`
                  : `${insights.topLever.label} lifts coverage most: ${gainLabel(insights.topLever.coverageGainPp)}`
            }
          >
            <p>
              Your passive income covers{" "}
              <strong className="tabular-nums text-navy">
                {coverage !== null ? formatCoveragePercent(coverage) : "—"}
              </strong>{" "}
              of your {formatSGD(monthlyIncomeNeed)} monthly need. Ranked by
              coverage gained:{" "}
              {insights.levers
                .map(
                  (l) =>
                    `${l.label.charAt(0).toLowerCase() + l.label.slice(1)} (${gainLabel(l.coverageGainPp)})`,
                )
                .join("; ")}
              .
            </p>
            <p>
              Note the yield line is an assumption change, not something
              you can simply choose — it shows how much the answer depends
              on the {formatPct(annualYield)} yield you entered, which is
              not guaranteed.
            </p>
          </TopLeverPanel>
        )}

        {needEntered && (
          <WhatIfPanel
            headlineLabel={`Scenario coverage${whatIfModified ? "" : " (your current figures)"}`}
            headlineValue={
              scenario.coveragePercent !== null
                ? formatCoveragePercent(scenario.coveragePercent)
                : "—"
            }
            headlineDetail={`${formatSGD(scenario.totalMonthlyPassiveIncome)} a month of passive income against a ${formatSGD(Math.max(0, monthlyIncomeNeed - whatIfNeedCut))} monthly need — ${
              scenario.monthlyGapOrSurplus >= 0
                ? `${formatSGD(scenario.monthlyGapOrSurplus)} surplus`
                : `${formatSGD(Math.abs(scenario.monthlyGapOrSurplus))} gap`
            } a month.`}
            isModified={whatIfModified}
            onReset={() => {
              setWhatIfExtraPortfolio(0);
              setWhatIfYieldDeltaPp(0);
              setWhatIfNeedCut(0);
            }}
          >
            <WhatIfSlider
              id="whatif-portfolio"
              label="Add to your portfolio"
              valueDisplay={formatSGD(whatIfExtraPortfolio)}
              min={0}
              max={500_000}
              step={10_000}
              value={whatIfExtraPortfolio}
              onChange={setWhatIfExtraPortfolio}
              hint={`At your ${formatPct(annualYield)} assumed yield, each extra S$50,000 adds about ${formatSGD((50_000 * annualYield) / 12)} a month.`}
            />
            <WhatIfSlider
              id="whatif-yield"
              label="Change the assumed yield"
              valueDisplay={`${whatIfYieldDeltaPp > 0 ? "+" : ""}${whatIfYieldDeltaPp.toFixed(2).replace(/0$/, "")} pts`}
              min={-2}
              max={2}
              step={0.25}
              value={whatIfYieldDeltaPp}
              onChange={setWhatIfYieldDeltaPp}
              hint="An assumption sensitivity, not a dial you control: try a lower yield to see how fragile the coverage is."
            />
            <WhatIfSlider
              id="whatif-need"
              label="Need less each month"
              valueDisplay={`${formatSGD(whatIfNeedCut)}/mo`}
              min={0}
              max={2000}
              step={100}
              value={whatIfNeedCut}
              onChange={setWhatIfNeedCut}
            />
          </WhatIfPanel>
        )}

        {needEntered && (
          <NextActions
            actions={[
              // Branch on fullyCovered first: a null shortfall also
              // occurs at a 0% yield when needs are NOT covered, and
              // that case must never read as "needs are covered".
              result.fullyCovered
                ? {
                    title: `Your needs are covered — check how much room you have`,
                    detail: `Coverage is ${coverage !== null ? formatCoveragePercent(coverage) : "—"} with a ${formatSGD(Math.abs(gapOrSurplus))} monthly ${gapOrSurplus >= 0 ? "surplus" : "gap"}. Drag the yield slider down above: if coverage holds at a lower assumed yield, the plan is sturdier than one good year.`,
                    href: "/articles/financially-independent-without-a-salary",
                    linkLabel: "Financially independent without a salary",
                  }
                : insights.portfolioShortfall !== null
                  ? {
                      title: `Full coverage takes about ${formatSGD(insights.portfolioShortfall)} more portfolio`,
                      detail: `That is the distance from your ${formatSGD(investablePortfolio)} to the ${formatSGD(result.portfolioNeededForFullCoverage ?? 0)} that would cover your ${formatSGD(monthlyIncomeNeed)} monthly need from yield alone. Arithmetic on your assumptions, not a target or recommendation.`,
                      href: "/articles/how-to-optimise-500k-cash-singapore",
                      linkLabel: "How to optimise S$500k cash in Singapore",
                    }
                  : {
                      title: `At a ${formatPct(annualYield)} yield, portfolio size alone won't cover it`,
                      detail: `Coverage is ${coverage !== null ? formatCoveragePercent(coverage) : "—"} of your ${formatSGD(monthlyIncomeNeed)} monthly need. At a 0% yield a bigger portfolio produces no more income, so the levers are a higher assumed yield, more other passive income, or a smaller need — try them above.`,
                      href: "/articles/financially-independent-without-a-salary",
                      linkLabel: "Financially independent without a salary",
                    },
              !result.fullyCovered
                ? {
                    title: `Or need ${formatSGD(insights.needCutToCover)} less a month`,
                    detail: `Your current ${formatSGD(result.totalMonthlyPassiveIncome)} a month already covers a ${formatSGD(result.totalMonthlyPassiveIncome)} monthly need in full. The gap is as much about the spending line as the income line.`,
                    href: "/articles/financially-independent-without-a-salary",
                    linkLabel: "Financially independent without a salary",
                  }
                : {
                    title: `Keep a buffer beside the income`,
                    detail: `Passive income can dip. Cash you can reach quickly covers the months it does — sizing that buffer is a decision, not a rule.`,
                    href: "/articles/emergency-fund-size-singapore",
                    linkLabel: "How big should your emergency fund be?",
                  },
              // Sanity-check action only when a required yield
              // exists; the timeline/tool ask lives in the primary
              // CTA under the key figures, not repeated here.
              ...(insights.yieldNeededToCover !== null &&
              !result.fullyCovered
                ? [
                    {
                      title: `Sanity-check the yield: ${formatPct(insights.yieldNeededToCover)} needed for full coverage`,
                      detail: `Versus the ${formatPct(annualYield)} you assumed. If that required yield looks heroic, the honest levers are a bigger portfolio, a smaller need, or more time — not a higher assumption.`,
                      href: "/articles/financially-independent-without-a-salary",
                      linkLabel:
                        "Financially independent without a salary",
                    },
                  ]
                : []),
            ]}
          />
        )}

        <p className="mt-5 text-center text-sm text-slate">
          Educational estimate — not financial advice.
        </p>

        {needEntered && !result.fullyCovered && (
          <Disclosure
            title="What full coverage would take"
            detail={
              result.portfolioNeededForFullCoverage !== null
                ? `About ${formatSGD(result.portfolioNeededForFullCoverage)} at a ${formatPct(annualYield)} yield`
                : "At a 0% yield"
            }
            className="mt-8"
          >
            <p className="max-w-2xl text-sm leading-relaxed text-slate">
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
          </Disclosure>
        )}

        <Disclosure
          title="Important information"
          className={needEntered && !result.fullyCovered ? "" : "mt-8"}
        >
          <div>
            <p className="text-sm leading-relaxed text-slate">{DISCLAIMER}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              The yield is an assumption you supply, not a forecast: actual
              returns vary, and your portfolio can fall as well as rise. Try a
              lower yield — for example 2% — to see how much the answer
              depends on it.
            </p>
          </div>
        </Disclosure>

        {/* Draft saving (opt-in) + reset */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-sage/80 pt-6">
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold text-navy">
            <input
              type="checkbox"
              checked={saveDraft}
              onChange={(e) => toggleSaveDraft(e.target.checked)}
              className="h-5 w-5 accent-emerald"
            />
            Save my entries on this device
          </label>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex min-h-11 items-center font-display text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            Reset to defaults
          </button>
          {draftExists && (
            <button
              type="button"
              onClick={deleteSavedEntries}
              className="inline-flex min-h-11 items-center font-display text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
            >
              Delete saved entries
            </button>
          )}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate">
          Your entries stay in your browser and are never sent to us or
          included in analytics. Analytics records usage events and, when
          you finish, a broad amount range, never your exact figures.
          Accepting analytics cookies ties that record to a
          cookie identifier; if you decline, Google may still receive
          limited cookieless signals, and Vercel Analytics records page
          views either way. Saving is off unless you switch it on.
        </p>
      </div>
    </section>
  );
}
