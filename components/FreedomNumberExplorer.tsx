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
    // typed; the 0 floor is enforced at the formula boundary and on
    // blur instead. The slider shows the clamped value.
    setMonthlyExpenses(Math.max(value, 0));
    markUsed();
    trackFreedomNumberExplorerChange("monthly_expenses");
  };

  const changeRate = (rate: WithdrawalRate) => {
    setWithdrawalRate(rate);
    markUsed();
    trackFreedomNumberExplorerChange("withdrawal_rate");
  };

  const result = freedomNumber(monthlyExpenses, withdrawalRate);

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
              onBlur={() =>
                setMonthlyExpenses((v) =>
                  Math.max(v, FREEDOM_NUMBER_EXPENSES_MIN),
                )
              }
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
            S$1,000 – S$20,000 a month. Type any amount in the box.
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
    </div>
  );
}
