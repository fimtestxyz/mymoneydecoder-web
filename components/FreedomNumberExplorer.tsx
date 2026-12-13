"use client";

import { useRef, useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import MoneyInput from "@/components/MoneyInput";
import {
  FREEDOM_NUMBER_EXAMPLE_MONTHLY_EXPENSES,
  FREEDOM_NUMBER_EXAMPLE_WITHDRAWAL_RATE,
  FREEDOM_NUMBER_EXPENSES_MAX,
  FREEDOM_NUMBER_EXPENSES_MIN,
  FREEDOM_NUMBER_EXPENSES_STEP,
  WITHDRAWAL_RATES,
  formatSgd,
  formatWithdrawalRate,
  freedomNumber,
  type WithdrawalRate,
} from "@/lib/freedom-number";
import {
  trackFreedomNumberExplorerChange,
  trackFreedomNumberExplorerUsed,
} from "@/lib/analytics";
import { explorerInsights, explorerScenario } from "@/lib/result-insights-b";
import {
  NextActions,
  TopLeverPanel,
  WhatIfPanel,
  WhatIfSlider,
} from "@/components/ResultInsightsB";

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Freedom Number explorer — an educational scenario tool, NOT a
 * personal Freedom Score calculator.
 *
 * Two inputs only: monthly retirement expenses (slider + typed input)
 * and an illustrative withdrawal rate (2.5% / 3% / 3.5% / 4%).
 * The displayed Freedom Number is monthly × 12 ÷ rate, updating live
 * from lib/freedom-number.ts — the same formula the full calculator
 * uses for its Freedom Number, with no other engine involved. The
 * homepage computes no score here: there is no score input, no score
 * output, and no call to the Freedom Score engine.
 *
 * Analytics sends input NAMES only (never values): see
 * lib/analytics.ts — "monthly_expenses" / "withdrawal_rate".
 */
export default function FreedomNumberExplorer() {
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(
    FREEDOM_NUMBER_EXAMPLE_MONTHLY_EXPENSES,
  );
  const [withdrawalRate, setWithdrawalRate] = useState<WithdrawalRate>(
    FREEDOM_NUMBER_EXAMPLE_WITHDRAWAL_RATE,
  );
  // What-if deltas start at zero / the selected rate, so the
  // scenario starts exactly at the headline result.
  const [whatIfSpendDelta, setWhatIfSpendDelta] = useState(0);
  const [whatIfRate, setWhatIfRate] = useState<number>(
    FREEDOM_NUMBER_EXAMPLE_WITHDRAWAL_RATE,
  );
  // Until the reader moves the what-if rate themselves, it tracks
  // the main rate, so the scenario never silently compares against
  // a stale rate. Moving it (or Reset, which re-syncs) flips this.
  const [whatIfRateMoved, setWhatIfRateMoved] = useState(false);
  const usedTracked = useRef(false);

  const markUsed = () => {
    if (usedTracked.current) return;
    usedTracked.current = true;
    trackFreedomNumberExplorerUsed();
  };

  const changeExpenses = (value: number) => {
    // No per-keystroke floor: flooring here corrupts fresh entry (the
    // first digit below the minimum snaps the display back and the
    // remaining digits append to it). The value is stored exactly as
    // typed (no blur floor either: typing S$500 stays S$500); the
    // 0 floor is enforced at the formula boundary. The slider
    // shows the clamped value.
    setMonthlyExpenses(Math.max(value, 0));
    markUsed();
    trackFreedomNumberExplorerChange("monthly_expenses");
  };

  const changeRate = (rate: WithdrawalRate) => {
    setWithdrawalRate(rate);
    if (!whatIfRateMoved) setWhatIfRate(rate);
    markUsed();
    trackFreedomNumberExplorerChange("withdrawal_rate");
  };

  const result = freedomNumber(monthlyExpenses, withdrawalRate);
  const insights = explorerInsights(monthlyExpenses, withdrawalRate);
  const scenario = explorerScenario(
    monthlyExpenses,
    withdrawalRate,
    whatIfSpendDelta,
    whatIfRate,
  );
  const whatIfModified =
    whatIfSpendDelta !== 0 || whatIfRate !== withdrawalRate;

  return (
    <div className="rounded-card border border-sage bg-white p-6 shadow-card sm:p-8">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        Interactive explorer
      </p>
      <h3 className="mt-2 font-display text-2xl font-extrabold text-navy">
        What Freedom Number would your spending need?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        An educational scenario tool — not a personal Freedom Score
        calculator. Move the inputs and watch the Freedom Number change.
      </p>

      <div className="mt-6 space-y-6">
        <div>
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="explorer-expenses"
              className="text-sm font-bold leading-tight text-navy"
            >
              Monthly retirement expenses (S$/mo)
            </label>
            <MoneyInput
              id="explorer-expenses-input"
              value={monthlyExpenses}
              onChange={changeExpenses}
              ariaLabel="Monthly retirement expenses"
              className="relative w-32 shrink-0"
              inputClassName="w-full rounded-lg border border-sage bg-white px-3 py-1.5 pr-9 text-right text-base font-bold text-navy focus:border-emerald-dark focus:outline-none"
            />
          </div>
          <input
            id="explorer-expenses"
            type="range"
            min={FREEDOM_NUMBER_EXPENSES_MIN}
            max={FREEDOM_NUMBER_EXPENSES_MAX}
            step={FREEDOM_NUMBER_EXPENSES_STEP}
            value={clamp(
              monthlyExpenses,
              FREEDOM_NUMBER_EXPENSES_MIN,
              FREEDOM_NUMBER_EXPENSES_MAX,
            )}
            onChange={(e) => changeExpenses(Number(e.target.value))}
            aria-label="Monthly retirement expenses"
            className="fire-slider mt-2 w-full"
          />
          <p className="mt-1 text-xs text-slate/80">
            Slider S$1,000 – S$20,000 a month. Type any amount in the box —
            it stays exactly as typed.
          </p>
        </div>

        <div>
          <p
            id="explorer-rate-label"
            className="text-sm font-bold leading-tight text-navy"
          >
            Illustrative withdrawal rate
          </p>
          <div
            role="group"
            aria-labelledby="explorer-rate-label"
            className="mt-2 flex flex-wrap gap-2"
          >
            {WITHDRAWAL_RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                aria-pressed={withdrawalRate === rate}
                onClick={() => changeRate(rate)}
                className={
                  withdrawalRate === rate
                    ? "rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-ivory"
                    : "rounded-full border border-sage bg-ivory px-5 py-2.5 text-sm font-bold text-navy hover:border-emerald-dark"
                }
              >
                {formatWithdrawalRate(rate)}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate/80">
            The withdrawal assumption is illustrative and not a guaranteed
            sustainable rate.
          </p>
        </div>
      </div>

      <div className="mt-6 border-t border-sage pt-6">
        <p className="text-sm text-slate">Freedom Number</p>
        <p className="mt-1 font-display text-4xl font-extrabold leading-none text-navy">
          <AnimatedNumber
            value={result}
            format="sgd"
            startOnView={false}
            className="animated-number"
          />
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          {formatSgd(monthlyExpenses)} a month × 12 ÷{" "}
          {formatWithdrawalRate(withdrawalRate)} — the assets this spending
          level would need at this withdrawal rate.
        </p>
      </div>

      <TopLeverPanel
        title={`Every S$100 a month of spending is ${formatSgd(insights.perHundredMonthly)} of Freedom Number`}
      >
        <p>
          At a {formatWithdrawalRate(withdrawalRate)} withdrawal rate,
          spending S$500 a month less lowers the number by{" "}
          <strong className="tabular-nums text-navy">
            {formatSgd(insights.spendCut500Saving)}
          </strong>
          . The rate matters too: at a more conservative{" "}
          {formatWithdrawalRate(insights.conservativeRate)} the same{" "}
          {formatSgd(monthlyExpenses)} a month would need{" "}
          {formatSgd(insights.conservativeNumber)} —{" "}
          {formatSgd(insights.conservativeExtra)} more. The rate is an
          illustrative assumption, not a guaranteed sustainable rate.
        </p>
      </TopLeverPanel>

      <WhatIfPanel
        headlineLabel={`Scenario Freedom Number${whatIfModified ? "" : " (same as above)"}`}
        headlineValue={formatSgd(scenario)}
        headlineDetail={`${formatSgd(Math.max(0, monthlyExpenses + whatIfSpendDelta))} a month at a ${formatWithdrawalRate(whatIfRate)} withdrawal rate — ${
          scenario === result
            ? "unchanged from your headline number"
            : `${formatSgd(Math.abs(scenario - result))} ${scenario > result ? "higher" : "lower"} than your headline number`
        }.`}
        isModified={whatIfModified}
        onReset={() => {
          setWhatIfSpendDelta(0);
          setWhatIfRate(withdrawalRate);
          setWhatIfRateMoved(false);
        }}
      >
        <WhatIfSlider
          id="explorer-whatif-spend"
          label="Change monthly spending"
          valueDisplay={`${whatIfSpendDelta > 0 ? "+" : whatIfSpendDelta < 0 ? "−" : ""}${formatSgd(Math.abs(whatIfSpendDelta))}/mo`}
          min={-2000}
          max={2000}
          step={250}
          value={whatIfSpendDelta}
          onChange={setWhatIfSpendDelta}
        />
        <WhatIfSlider
          id="explorer-whatif-rate"
          label="Compare a withdrawal rate"
          valueDisplay={formatWithdrawalRate(whatIfRate)}
          min={0.025}
          max={0.04}
          step={0.005}
          value={whatIfRate}
          onChange={(rate) => {
            setWhatIfRate(rate);
            setWhatIfRateMoved(true);
          }}
          hint="A lower rate is the more conservative assumption — it needs more assets for the same spending."
        />
      </WhatIfPanel>

      <NextActions
        actions={[
          {
            title: `Test the lifestyle, not just the number: S$500/mo less is ${formatSgd(insights.spendCut500Saving)} less to save`,
            detail: `Your ${formatSgd(result)} assumes ${formatSgd(monthlyExpenses)} a month forever. Which parts of that spending actually buy freedom is the decision underneath the arithmetic.`,
            href: "/articles/fat-fire-vs-lean-fire",
            linkLabel: "Fat FIRE vs Lean FIRE: what each lifestyle costs",
          },
          {
            title: `Check the conservative case: ${formatSgd(insights.conservativeNumber)} at ${formatWithdrawalRate(insights.conservativeRate)}`,
            detail: `That is ${formatSgd(insights.conservativeExtra)} more than your headline number for identical spending. Planning to the conservative figure is a choice about margin, not a prediction.`,
            href: "/articles/do-you-really-need-3-million-to-retire-singapore",
            linkLabel: "Do you really need S$3 million to retire in Singapore?",
          },
          {
            title: `Turn ${formatSgd(result)} into a timeline`,
            detail: `This explorer sizes the target. The FIRE & Freedom Planner adds your assets, saving and age to estimate when you could reach it.`,
            href: "/tools/fire",
            linkLabel: "Open the FIRE & Freedom Planner",
          },
        ]}
      />
    </div>
  );
}
