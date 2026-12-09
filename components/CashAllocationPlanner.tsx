"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AMOUNT_LIMITS,
  CASH_ALLOCATION_CATEGORIES,
  CASH_ALLOCATION_DEFAULTS,
  PERCENTAGE_LIMITS,
  type CashCategoryId,
} from "@/config/cash-allocation-assumptions";
import {
  allocationDollars,
  barSegmentWidth,
  isValidAllocation,
  overallocatedDollars,
  parsePercentageText,
  unallocatedDollars,
  type PercentageMap,
} from "@/lib/cash-allocation-calculator";
import {
  cashAllocationAmountRange,
  isValidCashAllocationCompletion,
  trackCashAllocationCompleted,
  trackCashAllocationReset,
  trackCashAllocationStarted,
} from "@/lib/analytics";
import MoneyInput from "@/components/MoneyInput";
import Disclosure from "@/components/calculator/Disclosure";
import { ResetIcon } from "@/components/icons";

const DISCLAIMER =
  "This calculator provides illustrative estimates for educational purposes only. It does not constitute personalised financial advice.";

const DEFAULT_PERCENTAGES: Record<CashCategoryId, number> =
  Object.fromEntries(
    CASH_ALLOCATION_CATEGORIES.map((c) => [c.id, c.defaultPercentage]),
  ) as Record<CashCategoryId, number>;

/** Segment colours, in category order — brand tokens only. */
const SEGMENT_CLASSES: Record<CashCategoryId, string> = {
  savings: "bg-emerald",
  "fixed-deposits": "bg-gold",
  "tbills-ssbs": "bg-navy",
  "cash-management": "bg-slate",
  "long-term-investments": "bg-sage",
};

function fmtSGD(value: number): string {
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

const labelClass = "font-display text-base font-bold text-navy";

export default function CashAllocationPlanner({
  articleSlug = "cash-allocation-planner",
}: {
  /** Article slug carried on analytics events; defaults to the planner id. */
  articleSlug?: string;
}) {
  const [totalAmount, setTotalAmount] = useState<number>(
    CASH_ALLOCATION_DEFAULTS.totalAmount,
  );
  const [percentages, setPercentages] =
    useState<Record<CashCategoryId, number>>(DEFAULT_PERCENTAGES);
  // Raw text of each percentage number field, so clearing a field to
  // type a new value does not snap it back to 0 mid-edit. The engine
  // percentages only update when the text parses to a number.
  const [pctText, setPctText] = useState<Record<CashCategoryId, string>>(
    Object.fromEntries(
      CASH_ALLOCATION_CATEGORIES.map((c) => [
        c.id,
        String(c.defaultPercentage),
      ]),
    ) as Record<CashCategoryId, string>,
  );

  const startedTracked = useRef(false);
  const completedTracked = useRef(false);

  const result = useMemo(
    () => allocationDollars(totalAmount, percentages as PercentageMap),
    [totalAmount, percentages],
  );

  // Complete fires once per page load, and only on a genuine valid
  // allocation after the user has interacted (the defaults are valid
  // on load, but an untouched default is not a completion). The
  // validity gate lives in trackCashAllocationCompleted; the ref
  // mirrors the FreedomCalculator's completedTracked discipline.
  useEffect(() => {
    if (
      !startedTracked.current ||
      completedTracked.current ||
      result.totalAmount <= 0 ||
      !isValidAllocation(result)
    ) {
      return;
    }
    const params = {
      article_slug: articleSlug,
      calculator_amount_range: cashAllocationAmountRange(result.totalAmount),
      percentage_total: result.percentageTotal,
    };
    // Only mark the run as tracked once the result is valid — an
    // invalid first render must not burn the single completion.
    if (!isValidCashAllocationCompletion(params)) return;
    completedTracked.current = true;
    trackCashAllocationCompleted(params);
  }, [result, articleSlug]);

  function markInteracted() {
    if (startedTracked.current) return;
    startedTracked.current = true;
    trackCashAllocationStarted({ article_slug: articleSlug });
  }

  function changeTotalAmount(value: number) {
    markInteracted();
    setTotalAmount(
      Math.min(
        AMOUNT_LIMITS.max,
        Math.max(AMOUNT_LIMITS.min, Math.round(value) || 0),
      ),
    );
  }

  function changePercentage(id: CashCategoryId, value: number) {
    markInteracted();
    const clamped = Math.min(
      PERCENTAGE_LIMITS.max,
      Math.max(PERCENTAGE_LIMITS.min, Math.round(value)),
    );
    setPercentages((prev) => ({ ...prev, [id]: clamped }));
    setPctText((prev) => ({ ...prev, [id]: String(clamped) }));
  }

  function changePercentageText(id: CashCategoryId, text: string) {
    setPctText((prev) => ({ ...prev, [id]: text }));
    // Empty/partial text is an editing state, not zero: Number("")
    // is 0, which used to zero the category the moment the field
    // was cleared. Only a real number commits.
    const parsed = parsePercentageText(text);
    if (parsed !== null) {
      markInteracted();
      setPercentages((prev) => ({ ...prev, [id]: parsed }));
    }
  }

  function blurPercentageText(id: CashCategoryId) {
    // Leaving the field empty/invalid restores the last committed
    // value, so the text never disagrees with the slider/amounts.
    setPctText((prev) => ({ ...prev, [id]: String(percentages[id]) }));
  }

  function resetAll() {
    setTotalAmount(CASH_ALLOCATION_DEFAULTS.totalAmount);
    setPercentages(DEFAULT_PERCENTAGES);
    setPctText(
      Object.fromEntries(
        CASH_ALLOCATION_CATEGORIES.map((c) => [
          c.id,
          String(c.defaultPercentage),
        ]),
      ) as Record<CashCategoryId, string>,
    );
    // Deliberately does NOT reset completedTracked: a reset restores
    // the defaults, it is not a new completed run.
    trackCashAllocationReset({ article_slug: articleSlug });
  }

  const unallocated = unallocatedDollars(result);
  const overallocated = overallocatedDollars(result);
  const largest = CASH_ALLOCATION_CATEGORIES.reduce((best, c) =>
    result.amounts[c.id] > result.amounts[best.id] ? c : best,
  );

  const validationMessage = !result.ok
    ? (result.error ?? "Check your numbers and try again.")
    : result.totalAmount <= 0
      ? "Enter a cash amount above S$0 to see your allocation."
      : result.isComplete
        ? `Your allocation adds up to 100% — all ${fmtSGD(result.totalAmount)} is allocated.`
        : result.difference < 0
          ? `You're ${Math.abs(result.difference)} points short of 100% — add ${Math.abs(result.difference)} more points across the categories. ${fmtSGD(unallocated)} is still unallocated.`
          : `You're ${result.difference} points over 100% — reduce the total by ${result.difference} points. That's ${fmtSGD(overallocated)} more than you have.`;

  const summary =
    result.ok && result.totalAmount > 0
      ? result.isComplete
        ? `With ${fmtSGD(result.totalAmount)}, the largest share — ${fmtSGD(result.amounts[largest.id])} (${percentages[largest.id]}%) — goes to ${largest.label.toLowerCase()}.`
        : result.difference > 0
          ? `With ${fmtSGD(result.totalAmount)}, you've allocated ${fmtSGD(overallocated)} more than the total — trim ${result.difference} points to balance.`
          : `With ${fmtSGD(result.totalAmount)}, ${fmtSGD(unallocated)} is still unallocated until the percentages add up to 100%.`
      : "Enter a cash amount and percentages to see your allocation.";

  return (
    <section
      aria-label="Cash Allocation Planner"
      className="my-10 border-y border-sage/80 py-8"
    >
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Cash Allocation Planner
      </h3>
      <p className="mt-2 text-sm text-slate">
        Try your own split across five places cash can sit. Educational
        only, not personalised advice.
      </p>

      <div className="mt-5">
        <label htmlFor="cash-total-amount" className={labelClass}>
          Total cash to allocate
        </label>
        <div className="mt-3 flex items-center gap-2">
          <span aria-hidden="true" className="text-lg font-bold text-navy">
            S$
          </span>
          <MoneyInput
            id="cash-total-amount"
            value={totalAmount}
            onChange={changeTotalAmount}
            ariaLabel="Total cash to allocate"
            min={AMOUNT_LIMITS.min}
          />
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {CASH_ALLOCATION_CATEGORIES.map((category) => (
          <div key={category.id}>
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor={`cash-pct-slider-${category.id}`}
                className="text-sm font-bold leading-tight text-navy"
              >
                <span
                  aria-hidden="true"
                  className={`mr-2 inline-block h-3 w-3 rounded-sm ${SEGMENT_CLASSES[category.id]}`}
                />
                {category.label}
              </label>
              <span className="shrink-0 text-sm font-bold text-navy">
                {fmtSGD(result.amounts[category.id])}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input
                id={`cash-pct-slider-${category.id}`}
                type="range"
                min={PERCENTAGE_LIMITS.min}
                max={PERCENTAGE_LIMITS.max}
                step={1}
                value={percentages[category.id]}
                onChange={(e) =>
                  changePercentage(category.id, Number(e.target.value))
                }
                aria-label={`${category.label} percentage`}
                className="fire-slider min-w-0 flex-1"
              />
              <span className="flex shrink-0 items-center gap-1">
                <input
                  id={`cash-pct-${category.id}`}
                  type="number"
                  inputMode="numeric"
                  min={PERCENTAGE_LIMITS.min}
                  max={PERCENTAGE_LIMITS.max}
                  step={1}
                  value={pctText[category.id]}
                  onChange={(e) =>
                    changePercentageText(category.id, e.target.value)
                  }
                  onBlur={() => blurPercentageText(category.id)}
                  aria-label={`${category.label} percentage`}
                  className="h-11 w-16 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy focus:border-emerald focus:outline-none"
                />
                <span aria-hidden="true" className="text-sm font-bold text-navy">
                  %
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>

      <Disclosure title="What each category means" className="mt-6">
        <dl className="space-y-4">
          {CASH_ALLOCATION_CATEGORIES.map((category) => (
            <div key={category.id}>
              <dt className="text-sm font-bold text-navy">{category.label}</dt>
              <dd className="mt-1 text-xs leading-relaxed text-slate">
                {category.blurb}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-slate">
          Try your own split of a cash sum across five places it can sit.
          Move the sliders or type a percentage — the dollar amounts
          update as you go.
        </p>
      </Disclosure>

      <div
        role="img"
        aria-label={`Allocation: ${CASH_ALLOCATION_CATEGORIES.map((c) => `${c.label} ${percentages[c.id]}%`).join(", ")}`}
        className="mt-6 flex h-4 w-full overflow-hidden rounded-full border border-sage"
      >
        {CASH_ALLOCATION_CATEGORIES.filter(
          (c) => percentages[c.id] > 0,
        ).map((c) => (
          <div
            key={c.id}
            aria-hidden="true"
            className={`${SEGMENT_CLASSES[c.id]} h-full border-r border-white last:border-r-0`}
            style={{
              width: `${barSegmentWidth(percentages[c.id], result.percentageTotal)}%`,
            }}
          />
        ))}
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`mt-4 text-sm font-bold leading-relaxed ${
          result.ok && result.isComplete ? "text-emerald" : "text-navy"
        }`}
      >
        {validationMessage}
      </p>

      <p className="mt-2 text-sm leading-relaxed text-slate">{summary}</p>

      <div className="mt-5">
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2.5 text-sm font-bold text-navy hover:border-emerald hover:text-emerald focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <ResetIcon />
          Reset to defaults
        </button>
      </div>

      <Disclosure title="Important information" className="mt-6">
        <p className="text-xs leading-relaxed text-slate">{DISCLAIMER}</p>
      </Disclosure>
    </section>
  );
}
