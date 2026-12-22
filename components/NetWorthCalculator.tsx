"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import TrackedLink from "@/components/TrackedLink";
import {
  NET_WORTH_CALCULATOR_TYPE,
  NET_WORTH_CALCULATOR_VERSION,
  NET_WORTH_DEFAULTS,
  NET_WORTH_DEFINITIONS,
  NET_WORTH_DRAFT_KEY,
} from "@/config/net-worth-assumptions";
import {
  calculateNetWorth,
  type NetWorthInputs,
} from "@/lib/net-worth-calculator";
import {
  calculatorAmountRange,
  trackEvent,
} from "@/lib/analytics";
import MoneyInput from "@/components/MoneyInput";
import CalculatorField from "@/components/calculator/CalculatorField";
import Disclosure from "@/components/calculator/Disclosure";
import { buttonClasses } from "@/lib/button-classes";
import { netWorthInsights, netWorthScenario } from "@/lib/result-insights-b";
import { clampMoneyInput } from "@/lib/money-limits";
import {
  NextActions,
  TopLeverPanel,
  WhatIfPanel,
  WhatIfSlider,
} from "@/components/ResultInsightsB";

const DISCLAIMER =
  "This calculator provides illustrative estimates for educational purposes only, based on the figures and assumptions you entered. It does not constitute financial, investment, tax or legal advice.";

function formatSGD(value: number): string {
  const rounded = Math.round(value);
  return rounded < 0
    ? `-S$${Math.abs(rounded).toLocaleString("en-SG")}`
    : `S$${rounded.toLocaleString("en-SG")}`;
}

const sectionClass = "mt-8";

function MoneyField({
  id,
  label,
  value,
  onChange,
  hint,
  tooltipTerm,
  tooltip,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
  /** Term explained by the tooltip next to the label. */
  tooltipTerm?: string;
  /** The tooltip explanation (shown only with tooltipTerm). */
  tooltip?: ReactNode;
}) {
  // The S$ prefix row is the field; the input itself gets the
  // description id directly, because CalculatorField's cloneElement
  // only reaches the wrapper div for a component child.
  return (
    <CalculatorField
      id={id}
      label={label}
      description={hint}
      tooltipTerm={tooltipTerm}
      tooltip={tooltip}
    >
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="text-lg font-bold text-navy">
          S$
        </span>
        <MoneyInput
          id={id}
          value={value}
          onChange={onChange}
          ariaLabel={label}
          ariaDescribedBy={hint ? `${id}-description` : undefined}
        />
      </div>
    </CalculatorField>
  );
}

type Draft = NetWorthInputs & { saveDraft: boolean };

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(NET_WORTH_DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    const draft = parsed as Partial<Draft>;
    // Restore only a draft the reader actually opted into saving,
    // with the full numeric shape — anything else (a stale or
    // hand-edited entry, missing/string fields) reads as no draft
    // rather than silently restoring zeroes or partial figures.
    if (draft.saveDraft !== true) return null;
    const fields = [
      draft.cashSavings,
      draft.cpf,
      draft.investments,
      draft.propertyValue,
      draft.otherAssets,
      draft.homeLoan,
      draft.otherLoans,
      draft.creditCardDebt,
    ];
    if (fields.some((v) => typeof v !== "number")) return null;
    // Clamp restored money to the shared S$1bn input cap (and
    // floor negatives / non-finite to 0), so a corrupted draft
    // cannot restore a figure no typed entry could produce.
    return {
      cashSavings: clampMoneyInput(draft.cashSavings as number),
      cpf: clampMoneyInput(draft.cpf as number),
      investments: clampMoneyInput(draft.investments as number),
      propertyValue: clampMoneyInput(draft.propertyValue as number),
      otherAssets: clampMoneyInput(draft.otherAssets as number),
      homeLoan: clampMoneyInput(draft.homeLoan as number),
      otherLoans: clampMoneyInput(draft.otherLoans as number),
      creditCardDebt: clampMoneyInput(draft.creditCardDebt as number),
      saveDraft: true,
    };
  } catch {
    return null;
  }
}

export default function NetWorthCalculator() {
  const [cashSavings, setCashSavings] = useState<number>(
    NET_WORTH_DEFAULTS.cashSavings,
  );
  const [cpf, setCpf] = useState<number>(NET_WORTH_DEFAULTS.cpf);
  const [investments, setInvestments] = useState<number>(
    NET_WORTH_DEFAULTS.investments,
  );
  const [propertyValue, setPropertyValue] = useState<number>(
    NET_WORTH_DEFAULTS.propertyValue,
  );
  const [otherAssets, setOtherAssets] = useState<number>(
    NET_WORTH_DEFAULTS.otherAssets,
  );
  const [homeLoan, setHomeLoan] = useState<number>(
    NET_WORTH_DEFAULTS.homeLoan,
  );
  const [otherLoans, setOtherLoans] = useState<number>(
    NET_WORTH_DEFAULTS.otherLoans,
  );
  const [creditCardDebt, setCreditCardDebt] = useState<number>(
    NET_WORTH_DEFAULTS.creditCardDebt,
  );
  const [showResults, setShowResults] = useState(false);
  // Scroll/focus to the results heading when the reader asks for
  // results (mobile audit finding 4) — set in seeResults,
  // consumed by the effect below once results have rendered.
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const scrollToResults = useRef(false);
  // What-if deltas start at zero (scenario = base result), are not
  // saved in the draft, and reset with Clear all.
  const [whatIfSavedMonthly, setWhatIfSavedMonthly] = useState(0);
  const [whatIfPaydown, setWhatIfPaydown] = useState(0);
  const [whatIfPropertyPct, setWhatIfPropertyPct] = useState(0);
  // Draft saving is opt-in and off by default. Nothing is stored
  // until the reader ticks the box.
  const [saveDraft, setSaveDraft] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [draftExists, setDraftExists] = useState(false);
  const startedTracked = useRef(false);
  const completedTracked = useRef(false);
  const resultViewTracked = useRef(false);

  // Analytics: calculator_view on mount, following the Freedom
  // calculator pattern (new name first, legacy `calculator_opened`
  // alongside). NOTE: lib/analytics.ts's CalculatorType union does
  // not include "net-worth" and that file is outside this task's
  // scope, so the events are fired with the generic trackEvent
  // instead of the typed helpers — same event names and params,
  // with calculator_type "net-worth" and version "1.0".
  useEffect(() => {
    trackEvent("calculator_view", {
      calculator_type: NET_WORTH_CALCULATOR_TYPE,
      calculator_version: NET_WORTH_CALCULATOR_VERSION,
    });
    trackEvent("calculator_opened");
  }, []);

  // Restore an opt-in draft, if one was saved on this device.
  useEffect(() => {
    const draft = readDraft();
    if (draft) {
      setCashSavings(draft.cashSavings);
      setCpf(draft.cpf);
      setInvestments(draft.investments);
      setPropertyValue(draft.propertyValue);
      setOtherAssets(draft.otherAssets);
      setHomeLoan(draft.homeLoan);
      setOtherLoans(draft.otherLoans);
      setCreditCardDebt(draft.creditCardDebt);
      setSaveDraft(true);
      setDraftExists(true);
    }
    setDraftLoaded(true);
  }, []);

  const engineInputs: NetWorthInputs = useMemo(
    () => ({
      cashSavings,
      cpf,
      investments,
      propertyValue,
      otherAssets,
      homeLoan,
      otherLoans,
      creditCardDebt,
    }),
    [
      cashSavings,
      cpf,
      investments,
      propertyValue,
      otherAssets,
      homeLoan,
      otherLoans,
      creditCardDebt,
    ],
  );

  const results = useMemo(
    () => calculateNetWorth(engineInputs),
    [engineInputs],
  );

  // Persist the draft only while the reader has opted in.
  useEffect(() => {
    if (!draftLoaded) return;
    try {
      if (saveDraft) {
        window.localStorage.setItem(
          NET_WORTH_DRAFT_KEY,
          JSON.stringify({ ...engineInputs, saveDraft: true }),
        );
        setDraftExists(true);
      }
    } catch {
      // Storage unavailable (private mode) — the draft simply is not kept.
    }
  }, [draftLoaded, saveDraft, engineInputs]);

  // calculator_start fires once per page load, on the first edit.
  function trackStartedOnce() {
    if (startedTracked.current) return;
    startedTracked.current = true;
    trackEvent("calculator_start", {
      calculator_type: NET_WORTH_CALCULATOR_TYPE,
      calculator_version: NET_WORTH_CALCULATOR_VERSION,
      completion_status: "started",
    });
    trackEvent("calculator_started");
  }

  function handleChange(
    setter: (value: number) => void,
  ): (value: number) => void {
    return (value: number) => {
      trackStartedOnce();
      setter(value);
    };
  }

  // Completion fires once per run, and only on a genuine result:
  // the reader clicked "See my net worth" with at least one figure
  // entered. The amount is bucketed before sending — no exact
  // dollar figure and no typed input ever leaves the browser.
  function scrollResultsIntoView() {
    const heading = resultsHeadingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }

  function seeResults() {
    // Scroll only for a real result: an empty click shows the
    // "enter a figure" prompt and must not yank the reader away
    // from the inputs when they start typing. If results are
    // already showing, scroll now; otherwise the effect below
    // scrolls once they render.
    if (!results.isEmpty) {
      if (showResults) scrollResultsIntoView();
      else scrollToResults.current = true;
    }
    setShowResults(true);
    if (!resultViewTracked.current) {
      resultViewTracked.current = true;
      trackEvent("calculator_result_view", {
        calculator_type: NET_WORTH_CALCULATOR_TYPE,
        calculator_version: NET_WORTH_CALCULATOR_VERSION,
        completion_status: "completed",
      });
    }
    if (completedTracked.current) return;
    if (results.isEmpty) return;
    completedTracked.current = true;
    const bucketed = {
      calculator_type: NET_WORTH_CALCULATOR_TYPE,
      calculator_version: NET_WORTH_CALCULATOR_VERSION,
      completion_status: "completed",
      calculator_amount_range: calculatorAmountRange(results.netWorth),
    };
    trackEvent("calculator_complete", bucketed);
    trackEvent("calculator_completed", bucketed);
  }

  // Bring the results heading into view and move focus to it.
  // Only on an explicit "See my net worth" click (the ref), never
  // when figures are edited while results are already showing.
  // scroll-mt clears the sticky nav; scroll-padding-bottom
  // (globals.css) clears the consent banner.
  useEffect(() => {
    if (!showResults || results.isEmpty || !scrollToResults.current) {
      return;
    }
    scrollToResults.current = false;
    scrollResultsIntoView();
    // scrollResultsIntoView only reads refs; deps are the render
    // state that makes the heading exist.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showResults, results.isEmpty]);

  function clearAll() {
    setCashSavings(NET_WORTH_DEFAULTS.cashSavings);
    setCpf(NET_WORTH_DEFAULTS.cpf);
    setInvestments(NET_WORTH_DEFAULTS.investments);
    setPropertyValue(NET_WORTH_DEFAULTS.propertyValue);
    setOtherAssets(NET_WORTH_DEFAULTS.otherAssets);
    setHomeLoan(NET_WORTH_DEFAULTS.homeLoan);
    setOtherLoans(NET_WORTH_DEFAULTS.otherLoans);
    setCreditCardDebt(NET_WORTH_DEFAULTS.creditCardDebt);
    setShowResults(false);
    setWhatIfSavedMonthly(0);
    setWhatIfPaydown(0);
    setWhatIfPropertyPct(0);
    // A fresh run after clearing can complete again.
    completedTracked.current = false;
    resultViewTracked.current = false;
  }

  // Unticking "Save my entries" deletes the saved draft straight
  // away — switching saving off must not leave the old draft behind
  // (mirrors PassiveIncomeCalculator's toggleSaveDraft).
  function toggleSaveDraft(checked: boolean) {
    setSaveDraft(checked);
    if (!checked) {
      try {
        window.localStorage.removeItem(NET_WORTH_DRAFT_KEY);
      } catch {
        // Storage unavailable — nothing to delete.
      }
      setDraftExists(false);
    }
  }

  function deleteSavedEntries() {
    try {
      window.localStorage.removeItem(NET_WORTH_DRAFT_KEY);
    } catch {
      // Storage unavailable — there is nothing to delete.
    }
    setSaveDraft(false);
    setDraftExists(false);
  }

  const insights = netWorthInsights(engineInputs);
  const scenario = netWorthScenario(engineInputs, {
    extraSavedMonthly: whatIfSavedMonthly,
    debtPaydownFromCash: whatIfPaydown,
    propertyChangePct: whatIfPropertyPct / 100,
  });
  const whatIfModified =
    whatIfSavedMonthly !== 0 ||
    whatIfPaydown !== 0 ||
    whatIfPropertyPct !== 0;
  const paydownMax = Math.min(
    results.inputs.cashSavings,
    insights.nonMortgageDebt,
  );

  const assetRows: { label: string; value: number }[] = [
    { label: "Cash & savings", value: results.inputs.cashSavings },
    { label: "CPF", value: results.inputs.cpf },
    { label: "Investments", value: results.inputs.investments },
    { label: "Property", value: results.inputs.propertyValue },
    { label: "Other assets", value: results.inputs.otherAssets },
  ];

  return (
    <div>
      {/* Assets */}
      <section aria-labelledby="assets-heading">
        <h2
          id="assets-heading"
          className="font-display text-2xl font-extrabold text-navy"
        >
          What do you own?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          Enter current values as best you know them. Leave anything that
          does not apply at S$0.
        </p>
        <div className={sectionClass}>
          <div className="grid gap-5 sm:grid-cols-2">
            <MoneyField
              id="cash-savings"
              label="Cash & savings"
              value={cashSavings}
              onChange={handleChange(setCashSavings)}
              hint="Bank accounts and cash on hand."
              tooltipTerm="Cash & savings"
              tooltip="Money in bank accounts and cash on hand — the most readily available part of your net worth, and the first buffer if income stops."
            />
            <MoneyField
              id="cpf"
              label="CPF balances"
              value={cpf}
              onChange={handleChange(setCpf)}
              hint="Ordinary, Special and MediSave balances combined."
              tooltipTerm="CPF"
              tooltip="CPF counts toward your net worth, but not toward investable wealth — it is set aside for retirement and cannot be freely used."
            />
            <MoneyField
              id="investments"
              label="Investments"
              value={investments}
              onChange={handleChange(setInvestments)}
              hint="Shares, ETFs, REITs, bonds and funds combined."
              tooltipTerm="Investments"
              tooltip="Shares, funds, bonds and similar holdings at their current market value. Values move with the market, so use the latest figure you have rather than what you originally paid."
            />
            <MoneyField
              id="property-value"
              label="Property value"
              value={propertyValue}
              onChange={handleChange(setPropertyValue)}
              hint="Your home and any other property, at current value."
              tooltipTerm="Property value"
              tooltip="Your home and any other property at what they could sell for today, not what you paid for them. The home loan is counted separately, under what you owe."
            />
            <MoneyField
              id="other-assets"
              label="Other assets"
              value={otherAssets}
              onChange={handleChange(setOtherAssets)}
              hint="Anything else of value that could be turned into cash within days."
              tooltipTerm="Other assets"
              tooltip="Anything else of real value that could be turned into cash — a car, valuables, or money owed to you. Only include things you could actually sell or collect."
            />
          </div>
        </div>
      </section>

      {/* Liabilities */}
      <section aria-labelledby="liabilities-heading" className="mt-14 border-t border-sage/80 pt-10">
        <h2
          id="liabilities-heading"
          className="font-display text-2xl font-extrabold text-navy"
        >
          What do you owe?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          Enter what is still outstanding, not the original loan amount.
        </p>
        <div className={sectionClass}>
          <div className="grid gap-5 sm:grid-cols-2">
            <MoneyField
              id="home-loan"
              label="Home loan / mortgage"
              value={homeLoan}
              onChange={handleChange(setHomeLoan)}
              hint="Outstanding balance on your home loan."
              tooltipTerm="Home loan"
              tooltip="The amount still outstanding on your mortgage, not the original loan or the monthly repayment. It is subtracted from your property value when net worth is worked out."
            />
            <MoneyField
              id="other-loans"
              label="Other loans"
              value={otherLoans}
              onChange={handleChange(setOtherLoans)}
              hint="Car, personal, study and similar loans combined."
              tooltipTerm="Other loans"
              tooltip="Car, personal and study loans still outstanding. Enter what remains to be repaid, not the amount originally borrowed."
            />
            <MoneyField
              id="credit-card-debt"
              label="Credit cards & other debts"
              value={creditCardDebt}
              onChange={handleChange(setCreditCardDebt)}
              hint="Credit card balances and other short-term debts."
              tooltipTerm="Credit cards & other debts"
              tooltip="Credit card balances and other short-term debts that are due now. These are subtracted in full — they are the most expensive debts to carry."
            />
          </div>
        </div>
      </section>

      {/* Running totals */}
      <dl className="mt-10 grid gap-6 border-y border-sage/80 py-6 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-bold uppercase tracking-wide text-slate">
            Total assets
          </dt>
          <dd className="mt-1 font-display text-xl font-extrabold text-navy">
            {formatSGD(results.totalAssets)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase tracking-wide text-slate">
            Total liabilities
          </dt>
          <dd className="mt-1 font-display text-xl font-extrabold text-navy">
            {formatSGD(results.totalLiabilities)}
          </dd>
        </div>
      </dl>

      {/* Save draft (opt-in) + clear */}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-navy">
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
          onClick={clearAll}
          className="rounded-full border border-sage px-5 py-2.5 font-display text-base font-bold text-navy hover:border-emerald/60"
        >
          Clear all
        </button>
        {draftExists && (
          <button
            type="button"
            onClick={deleteSavedEntries}
            className="rounded-full border border-sage px-5 py-2.5 font-display text-base font-bold text-navy hover:border-emerald/60"
          >
            Delete saved entries
          </button>
        )}
      </div>
      <Disclosure
        title="Your privacy"
        detail="Private by default — saving is optional"
        className="mt-6"
      >
        <p className="max-w-2xl text-sm leading-relaxed text-slate">
          What you enter stays in your browser — the calculation happens
          here, and your figures are never sent to us or included in
          analytics. Analytics records usage events and, when you finish,
          a broad amount range, never your exact figures. Accepting analytics cookies ties that record to a
 cookie identifier; if you decline, Google may still receive limited
          cookieless signals, and Vercel Analytics records page views
          either way. Saving is optional:
          tick the box to keep your entries on this device, and delete them
          at any time with the button above.
        </p>
      </Disclosure>

      {/* See results */}
      <div className="mt-10">
        <button
          type="button"
          onClick={seeResults}
          className={buttonClasses({ variant: "primary", size: "hero", fullWidth: true, className: "sm:w-auto sm:px-10" })}
        >
          See my net worth
        </button>
        {results.isEmpty && showResults && (
          <p className="mt-3 text-sm leading-relaxed text-slate">
            Enter at least one figure above to see your net worth.
          </p>
        )}
      </div>

      {/* Results */}
      {showResults && !results.isEmpty && (
        <section
          aria-labelledby="results-heading"
          className="mt-14 border-t border-sage/80 pt-10"
        >
          <h2
            id="results-heading"
            ref={resultsHeadingRef}
            tabIndex={-1}
            className="scroll-mt-24 font-display text-2xl font-extrabold text-navy outline-none"
          >
            Your illustrative results
          </h2>

          {/* Net worth hero */}
          <div className="mt-6 rounded-panel bg-navy px-6 py-10 text-center text-ivory">
            <p className="text-xs font-bold uppercase tracking-eyebrow text-ivory/70">
              Your net worth
            </p>
            <p className="mt-3 whitespace-nowrap font-display text-[clamp(1.625rem,9.5vw,2.5rem)] font-extrabold leading-none tracking-tight tabular-nums sm:text-6xl">
              {formatSGD(results.netWorth)}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ivory/80">
              {NET_WORTH_DEFINITIONS.netWorth}
            </p>
            {results.netWorth < 0 && (
              <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
                Your liabilities are currently higher than your assets.
                The calculator handles that — building assets and paying
                down debt both move this number.
              </p>
            )}
          </div>

          {/* Investable + liquid wealth */}
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-panel bg-white/70 p-5">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Investable wealth
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                {formatSGD(results.investableWealth)}
              </dd>
            </div>
            <div className="rounded-panel bg-white/70 p-5">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Liquid wealth
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                {formatSGD(results.liquidWealth)}
              </dd>
            </div>
          </dl>


          {/* One primary next-tool CTA (mobile audit finding 5),
              directly under the key-figure cards. Ranked actions
              below are article-only and the page-level NextSteps
              section is gone; the Freedom Number planner stays as
              a quiet secondary link. */}
          <div className="mt-5 rounded-panel border border-sage bg-white/70 p-5 text-center sm:flex sm:items-center sm:justify-between sm:gap-6 sm:text-left">
            <div>
              <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                Next step
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-navy">
                See what your wealth could earn
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                Property and CPF do not pay monthly income. Test
                your {formatSGD(results.investableWealth)} of
                investable wealth against a monthly need, at a
                yield you choose.
              </p>
            </div>
            <Link
              href="/tools/passive-income"
              className={buttonClasses({ variant: "primary", size: "lg", className: "mt-4 min-h-[52px] w-full whitespace-nowrap sm:mt-0 sm:w-auto sm:shrink-0" })}
            >
              See what your wealth could earn
            </Link>
          </div>
          <p className="mt-2 text-center text-sm text-slate sm:text-left">
            Or{" "}
            <Link
              href="/tools/fire"
              className="inline-flex min-h-11 items-center font-semibold text-emerald-dark underline underline-offset-2 hover:text-navy"
            >
              plan your path to freedom →
            </Link>
          </p>
          <p className="mt-1 text-center text-sm text-slate sm:text-left">
            Already scored?{" "}
            <TrackedLink
              href="/tools/freedom-blueprint"
              events={[
                {
                  event: "wealth_tool_click",
                  tool: "freedom-blueprint",
                  location: "net-worth-results",
                },
              ]}
              className="inline-flex min-h-11 items-center font-semibold text-emerald-dark underline underline-offset-2 hover:text-navy"
            >
              Step 3: build your Freedom Blueprint →
            </TrackedLink>
          </p>

          <TopLeverPanel
            title={
              insights.largestAsset
                ? `${insights.largestAsset.label} is ${insights.largestAsset.sharePct.toFixed(0)}% of everything you own`
                : "Your balance sheet, in one line"
            }
          >
            <p>
              {insights.lockedSharePct !== null && (
                <>
                  Property and CPF together are{" "}
                  <strong className="tabular-nums text-navy">
                    {insights.lockedSharePct.toFixed(0)}%
                  </strong>{" "}
                  of your {formatSGD(results.totalAssets)} in assets — wealth
                  you cannot spend freely.{" "}
                </>
              )}
              {insights.investableSharePct !== null && (
                <>
                  Investable wealth is {formatSGD(results.investableWealth)}{" "}
                  ({insights.investableSharePct.toFixed(0)}% of assets)
                  {results.debtRatio !== null
                    ? `, and liabilities are ${(results.debtRatio * 100).toFixed(0)}% of assets`
                    : ""}
                  .{" "}
                </>
              )}
              {insights.nonMortgageDebt > 0
                ? `Outside the home loan you owe ${formatSGD(insights.nonMortgageDebt)}; your liquid wealth after clearing card debt would be ${formatSGD(insights.liquidAfterCardDebt)}.`
                : "You have no non-mortgage debt in these figures — every extra dollar saved goes straight to net worth."}
            </p>
            <p>
              One counter-intuitive lever: repaying debt from cash does not
              change net worth — assets and liabilities fall together. It
              changes what you can reach quickly and what you owe. Try it
              below.
            </p>
          </TopLeverPanel>

          <WhatIfPanel
            headlineLabel={`Scenario net worth${whatIfModified ? "" : " (your current figures)"}`}
            headlineValue={formatSGD(scenario.netWorth)}
            headlineDetail={`Investable ${formatSGD(scenario.investableWealth)} · liquid ${formatSGD(scenario.liquidWealth)} · liabilities ${formatSGD(scenario.totalLiabilities)}${
              scenario.debtRatio !== null
                ? ` (${(scenario.debtRatio * 100).toFixed(0)}% of assets)`
                : ""
            }.`}
            isModified={whatIfModified}
            onReset={() => {
              setWhatIfSavedMonthly(0);
              setWhatIfPaydown(0);
              setWhatIfPropertyPct(0);
            }}
          >
            <WhatIfSlider
              id="whatif-save"
              label="Save extra each month for a year"
              valueDisplay={`${formatSGD(whatIfSavedMonthly)}/mo`}
              min={0}
              max={5000}
              step={250}
              value={whatIfSavedMonthly}
              onChange={setWhatIfSavedMonthly}
              hint={`Adds ${formatSGD(whatIfSavedMonthly * 12)} to investments over 12 months, before any market movement.`}
            />
            <WhatIfSlider
              id="whatif-paydown"
              label="Repay card / other debt from cash"
              valueDisplay={formatSGD(Math.min(whatIfPaydown, paydownMax))}
              min={0}
              max={Math.max(0, Math.ceil(paydownMax / 500) * 500)}
              step={500}
              value={Math.min(whatIfPaydown, paydownMax)}
              onChange={setWhatIfPaydown}
              hint={
                paydownMax > 0
                  ? "Net worth stays the same; liquid wealth and liabilities fall together."
                  : "No cash-and-debt combination to repay from in your current figures."
              }
            />
            <WhatIfSlider
              id="whatif-property"
              label="Property value changes by"
              valueDisplay={`${whatIfPropertyPct > 0 ? "+" : ""}${whatIfPropertyPct}%`}
              min={-20}
              max={20}
              step={5}
              value={whatIfPropertyPct}
              onChange={setWhatIfPropertyPct}
              hint="A sensitivity check on your biggest, least liquid asset — not a forecast."
            />
          </WhatIfPanel>

          <NextActions
            actions={[
              results.inputs.creditCardDebt > 0
                ? {
                    title: `Clear the ${formatSGD(results.inputs.creditCardDebt)} card balance and liquid wealth becomes ${formatSGD(insights.liquidAfterCardDebt)}`,
                    detail: `Net worth would not move — cash and debt fall together — but the most expensive debt to carry would be gone. Check the buffer that leaves behind before deciding.`,
                    href: "/articles/emergency-fund-size-singapore",
                    linkLabel: "How big should your emergency fund be?",
                  }
                : {
                    title: `Liquid wealth is ${formatSGD(results.liquidWealth)} — is that the right buffer?`,
                    detail: `That is cash and other assets you could reach within days, against ${formatSGD(results.totalLiabilities)} of liabilities. Sizing the buffer is a decision, not a rule.`,
                    href: "/articles/emergency-fund-size-singapore",
                    linkLabel: "How big should your emergency fund be?",
                  },
              {
                title: `Net worth is a snapshot — what would "enough" be?`,
                detail: `Your ${formatSGD(results.netWorth)} only means something against the spending it has to cover. How much wealth retirement in Singapore actually takes depends on that month, not a headline figure.`,
                href: "/articles/how-much-wealth-retire-singapore",
                linkLabel:
                  "How much wealth do you need to retire in Singapore?",
              },
            ]}
          />

          <p className="mt-5 text-center text-sm text-slate">
            Educational estimate — not financial advice.
          </p>

          <Disclosure
            title="What these figures mean"
            detail="Investable and liquid wealth, explained"
            className="mt-8"
          >
            <dl className="max-w-2xl space-y-5">
              <div>
                <dt className="font-display text-base font-bold text-navy">
                  Investable wealth
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate">
                  {NET_WORTH_DEFINITIONS.investableWealth}
                </dd>
              </div>
              <div>
                <dt className="font-display text-base font-bold text-navy">
                  Liquid wealth
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate">
                  {NET_WORTH_DEFINITIONS.liquidWealth}
                </dd>
              </div>
            </dl>
          </Disclosure>

          <Disclosure title="Important information">
            <aside aria-label="Calculator disclaimer">
              <p className="text-sm leading-relaxed text-slate">
                {DISCLAIMER}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate">
                Based on the figures you entered, your illustrative net
                worth is {formatSGD(results.netWorth)}. Read our{" "}
                <Link
                  href="/legal/disclaimer"
                  className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                >
                  Financial Disclaimer
                </Link>
                .
              </p>
            </aside>
          </Disclosure>

          {/* Asset breakdown */}
          <Disclosure
            title="Where your assets sit"
            detail={`${formatSGD(results.totalAssets)} in total assets`}
          >
            <h3 className="sr-only">Where your assets sit</h3>
            {results.totalAssets > 0 ? (
              <ul className="mt-3 space-y-3">
                {assetRows.map((row) => {
                  const pct = (row.value / results.totalAssets) * 100;
                  return (
                    <li key={row.label}>
                      <div className="flex items-baseline justify-between text-sm">
                        <span className="font-bold text-navy">
                          {row.label}
                        </span>
                        <span className="text-slate">
                          {formatSGD(row.value)} · {pct.toFixed(1)}%
                        </span>
                      </div>
                      <div
                        className="mt-1 h-2 overflow-hidden rounded-full bg-sage/60"
                        role="img"
                        aria-label={`${row.label}: ${pct.toFixed(1)}% of total assets`}
                      >
                        <div
                          className="h-full rounded-full bg-emerald"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate">
                No assets entered yet.
              </p>
            )}
            <p className="mt-4 text-sm leading-relaxed text-slate">
              Total liabilities of {formatSGD(results.totalLiabilities)}{" "}
              are{" "}
              {results.debtRatio === null
                ? "—"
                : `${(results.debtRatio * 100).toFixed(1)}%`}{" "}
              of total assets of {formatSGD(results.totalAssets)}.
            </p>
          </Disclosure>
        </section>
      )}
    </div>
  );
}
