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
  cashOutcome,
  formatSGD as formatCashSGD,
  formatSignedSGD,
  parsePercentageText,
  parseRateText,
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
import {
  cashInsights,
  cashShiftScenario,
} from "@/lib/result-insights-c";
import {
  NextActions,
  TopLeverCard,
  WhatIfShell,
  WhatIfSlider,
} from "@/components/ResultInsightsC";
import MoneyInput from "@/components/MoneyInput";
import Disclosure from "@/components/calculator/Disclosure";
import { ResetIcon } from "@/components/icons";

const DISCLAIMER =
  "This calculator provides illustrative estimates for educational purposes only. It does not constitute personalised financial advice.";

const DEFAULT_PERCENTAGES: Record<CashCategoryId, number> =
  Object.fromEntries(
    CASH_ALLOCATION_CATEGORIES.map((c) => [c.id, c.defaultPercentage]),
  ) as Record<CashCategoryId, number>;
const DEFAULT_RATES: Record<CashCategoryId, number> = Object.fromEntries(
  CASH_ALLOCATION_CATEGORIES.map((c) => [c.id, c.defaultRate]),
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
  return formatCashSGD(value);
}

const labelClass = "font-display text-base font-bold text-navy";

/** Shifted points for copy: whole points plain, fractions at 1dp. */
export function fmtShiftedPoints(points: number): string {
  if (!Number.isFinite(points)) return "0";
  return Number.isInteger(points) ? String(points) : points.toFixed(1);
}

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

  const [rates, setRates] = useState(DEFAULT_RATES);
  const [rateText, setRateText] = useState<Record<CashCategoryId,string>>(
    Object.fromEntries(CASH_ALLOCATION_CATEGORIES.map(c=>[c.id,String(c.defaultRate)])) as Record<CashCategoryId,string>);
  // What-if scenario, separate from the split above; no analytics.
  const [shiftPoints, setShiftPoints] = useState(10);
  const [rateShiftPp, setRateShiftPp] = useState(0);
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

  function changeRateText(id: CashCategoryId, text: string) {
    setRateText(prev=>({...prev,[id]:text}));
    const parsed=parseRateText(text);
    if(parsed!==null){ markInteracted(); setRates(prev=>({...prev,[id]:parsed})); }
  }
  function resetAll() {
    setTotalAmount(CASH_ALLOCATION_DEFAULTS.totalAmount);
    setPercentages(DEFAULT_PERCENTAGES);
    setRates(DEFAULT_RATES);
    setRateText(Object.fromEntries(CASH_ALLOCATION_CATEGORIES.map(c=>[c.id,String(c.defaultRate)])) as Record<CashCategoryId,string>);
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

  const outcome = cashOutcome(result, rates);
  const insights = cashInsights(totalAmount, percentages, rates);
  const scenario = cashShiftScenario(
    totalAmount,
    percentages,
    rates,
    shiftPoints,
    rateShiftPp,
  );
  const categoryLabel = (id: CashCategoryId | null) =>
    CASH_ALLOCATION_CATEGORIES.find((c) => c.id === id)?.label ?? "";
  const dragCategory = outcome.largestDrag ? CASH_ALLOCATION_CATEGORIES.find(c=>c.id===outcome.largestDrag?.id) : undefined;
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
      id="cash-optimiser"
      aria-label="Cash Optimiser"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8"
    >
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Cash Optimiser: what could your split earn?
      </h3>
      <p className="mt-2 text-sm text-slate">
        Split by job and date, edit the assumed rate for each bucket,
        and see the estimated outcome. Rates are dated examples —
        caps and conditions apply. Educational only.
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
                  className="h-11 w-16 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy focus:border-emerald-dark focus:outline-none"
                />
                <span aria-hidden="true" className="text-sm font-bold text-navy">
                  %
                </span>
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-slate">{category.job} · {category.rateNote}</span>
              <label className="flex items-center gap-1 font-bold text-navy">
                Assumed
                <input aria-label={`${category.label} assumed annual rate`} type="number" inputMode="decimal" min={0} max={20} step={0.01} value={rateText[category.id]} onChange={e=>changeRateText(category.id,e.target.value)} onBlur={()=>setRateText(prev=>({...prev,[category.id]:String(rates[category.id])}))} className="h-11 w-20 rounded-lg border border-sage bg-white px-2 text-center text-base text-navy focus:border-emerald-dark focus:outline-none" />
                % p.a.
              </label>
              {result.isComplete ? <strong className="text-emerald-dark">≈ {fmtSGD(outcome.perCategory[category.id])}/yr</strong> : <strong className="text-slate">—/yr until the split adds up to 100%</strong>}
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
          Each bucket has a different job: reachable, locked/dated, government-backed, near-access invested, or longer-term invested. The outcome uses your assumed rates and ignores caps, fees, tax and compounding.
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
          result.ok && result.isComplete ? "text-emerald-dark" : "text-navy"
        }`}
      >
        {validationMessage}
      </p>

      <p className="mt-2 text-sm leading-relaxed text-slate">{summary}</p>

      {outcome.ok && !outcome.isComplete && (
        <div className="not-prose mt-6 rounded-panel border border-sage bg-white p-5" aria-label="Estimated outcome unavailable">
          <p className="text-sm font-bold uppercase tracking-wide text-slate">Estimated outcome</p>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Complete the allocation to exactly 100% to see the estimated
            outcome — at {result.percentageTotal}% the blended yield and
            accessible/locked split would not describe the{" "}
            {fmtSGD(result.totalAmount)} you actually have.
          </p>
        </div>
      )}

      {outcome.ok && outcome.isComplete && (
        <div className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory" aria-label="Estimated outcome">
          <p className="text-sm font-bold uppercase tracking-wide text-gold">Estimated outcome</p>
          <p className="mt-2 font-display text-4xl font-extrabold">{fmtSGD(outcome.annualInterest)}<span className="text-lg">/yr</span></p>
          <p className="mt-1 text-ivory/85">≈ {fmtSGD(outcome.monthlyInterest)}/month · {outcome.blendedYield.toFixed(2)}% blended assumed return</p>
          <p className="mt-2 text-sm text-ivory/85">Illustrative, on your assumed rates — including any assumed investment return. Not a recommendation or guarantee.</p>
          <p className="mt-3">Versus leaving it all at 0.05% ({fmtSGD(outcome.baselineAnnualInterest)}/yr): <strong className="text-gold!">{formatSignedSGD(outcome.upliftAnnual)}/yr</strong></p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <p><strong className="text-ivory!">{fmtSGD(outcome.accessibleNow)}</strong><br/><span className="text-ivory/75">accessible / near-access</span></p>
            <p><strong className="text-ivory!">{fmtSGD(outcome.lockedOrDated)}</strong><br/><span className="text-ivory/75">locked or dated</span></p>
            <p><strong className="text-ivory!">{fmtSGD(outcome.invested)}</strong><br/><span className="text-ivory/75">invested longer term</span></p>
          </div>
          {outcome.bankDeposits > 100000 && <p className="mt-4 text-sm text-ivory/85">SDIC check: {fmtSGD(outcome.bankDeposits)} sits in bank-deposit buckets. Cover is S$100,000 per depositor per bank, so check how this is split across banks.</p>}
          {dragCategory && outcome.largestDrag && <p className="mt-3 text-sm text-ivory/85">Rate gap check: {dragCategory.label} is the largest rate drag — about {fmtSGD(outcome.largestDrag.annualDrag)}/yr below your highest assumed cash rate ({outcome.largestDrag.benchmarkRate.toFixed(2)}%). Liquidity and caps may justify it; check the job before chasing yield.</p>}
        </div>
      )}


      {outcome.ok && outcome.isComplete && (
        <>
          <TopLeverCard
            title={
              insights.dragId
                ? `${categoryLabel(insights.dragId)} drags by about ${fmtSGD(insights.dragAnnual)}/yr`
                : `One percentage point on ${fmtSGD(result.totalAmount)} is ${fmtSGD(insights.onePointOnTotal)}/yr`
            }
          >
            {insights.dragId ? (
              <p>
                That bucket earns {rates[insights.dragId].toFixed(2)}% on
                your assumed rates while your highest assumed cash rate is{" "}
                {insights.benchmarkRate.toFixed(2)}% — a gap worth about{" "}
                {fmtSGD(insights.dragAnnual)}/yr on the money sitting
                there. Shifting {fmtShiftedPoints(insights.shiftedPoints)}{" "}
                points (
                {fmtSGD((result.totalAmount * insights.shiftedPoints) / 100)})
                toward the higher assumed rate would add about{" "}
                {fmtSGD(insights.shiftTenPointsDelta)}/yr and leave{" "}
                {fmtSGD(insights.accessibleAfterShift)} accessible or
                near-access. Assumed rates are dated examples — caps and
                conditions apply, and liquidity may justify the gap. Check
                the bucket&apos;s job before chasing yield; this is not a
                recommendation.
              </p>
            ) : (
              <p>
                No bucket drags against your highest assumed cash rate, so
                the lever is the rate itself: every 1 percentage point on
                the whole {fmtSGD(result.totalAmount)} is about{" "}
                {fmtSGD(insights.onePointOnTotal)}/yr. Assumed rates are
                dated examples — caps and conditions apply.
              </p>
            )}
          </TopLeverCard>

          <WhatIfShell
            title="Shift the split, move the rates"
            intro="Scenario only — your split above does not move. On your assumed rates (dated examples; caps and conditions apply, not modelled here)."
            headline={`${fmtSGD(scenario.outcome.annualInterest)}/yr estimated`}
            headlineNote={`${formatSignedSGD(scenario.deltaAnnual)}/yr vs your split above · ${fmtSGD(scenario.outcome.accessibleNow)} accessible or near-access in this scenario.`}
            resetLabel="Clear scenario"
            onReset={() => {
              setShiftPoints(0);
              setRateShiftPp(0);
            }}
          >
            <WhatIfSlider
              id="cash-whatif-shift"
              label={
                scenario.fromId && scenario.toId
                  ? `Shift points: ${categoryLabel(scenario.fromId)} → ${categoryLabel(scenario.toId)}`
                  : "Shift points out of the lowest-rate cash bucket"
              }
              hint="Moving money changes its job — locked or dated money is not reachable like instant-access cash."
              value={shiftPoints}
              min={0}
              max={20}
              step={1}
              display={`${scenario.shiftedPoints} points (${fmtSGD((result.totalAmount * scenario.shiftedPoints) / 100)})`}
              onChange={setShiftPoints}
            />
            <WhatIfSlider
              id="cash-whatif-rates"
              label="All assumed cash rates move by"
              hint="Rates fall as well as rise — see what a 1-point fall does to the year."
              value={rateShiftPp}
              min={-1}
              max={1}
              step={0.25}
              display={`${rateShiftPp >= 0 ? "+" : "−"}${Math.abs(rateShiftPp).toFixed(2)} points`}
              onChange={setRateShiftPp}
            />
          </WhatIfShell>

          <NextActions
            actions={[
              insights.dragId
                ? {
                    title: `Decide if the ${fmtSGD(insights.dragAnnual)}/yr drag is buying liquidity you need`,
                    detail: `A ${fmtShiftedPoints(insights.shiftedPoints)}-point shift (${fmtSGD((result.totalAmount * insights.shiftedPoints) / 100)}) adds about ${fmtSGD(insights.shiftTenPointsDelta)}/yr on assumed rates and leaves ${fmtSGD(insights.accessibleAfterShift)} accessible. If that still covers your emergency months, the drag is a choice, not a necessity.`,
                    href: "/articles/emergency-fund-size-singapore",
                    linkLabel: "Emergency fund sizing",
                  }
                : {
                    title: "Keep the accessible bucket sized to its job",
                    detail: `${fmtSGD(outcome.accessibleNow)} is accessible or near-access now. Size it against your monthly expenses before optimising the rest.`,
                    href: "/articles/emergency-fund-size-singapore",
                    linkLabel: "Emergency fund sizing",
                  },
              insights.sdicExcess > 0
                ? {
                    title: `Check the ${fmtSGD(insights.sdicExcess)} above per-bank SDIC cover`,
                    detail: `${fmtSGD(outcome.bankDeposits)} sits in bank-deposit buckets; SDIC cover is S$100,000 per depositor per bank. Confirm how it is split across banks before adding more.`,
                    href: "/tools/net-worth",
                    linkLabel: "Net worth calculator",
                  }
                : {
                    title: "Confirm deposit cover bank by bank",
                    detail: `${fmtSGD(outcome.bankDeposits)} sits in bank-deposit buckets, within S$100,000 per depositor per bank only if split accordingly — check the per-bank totals.`,
                    href: "/tools/net-worth",
                    linkLabel: "Net worth calculator",
                  },
              {
                title: "See what the yearly figure could fund",
                detail: `Roughly ${fmtSGD(outcome.monthlyInterest)}/month on assumed rates — and every extra percentage point on the total is ${fmtSGD(insights.onePointOnTotal)}/yr. Put it against a spending goal.`,
                href: "/tools/passive-income",
                linkLabel: "Passive income calculator",
              },
            ]}
          />
        </>
      )}

      <div className="mt-5">
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2.5 text-sm font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <ResetIcon />
          Reset to defaults
        </button>
      </div>

      <Disclosure title="Important information" className="mt-6">
        <p className="text-xs leading-relaxed text-slate">{DISCLAIMER}</p>
        <p className="mt-2 text-xs leading-relaxed text-slate">
          Your inputs stay in your browser and are never sent to us or
          included in analytics. Analytics records usage events and, when
          you finish, a broad amount range, never your exact figures.
          Accepting analytics cookies ties that record to a
          cookie identifier; if you decline, Google may still receive
          limited cookieless signals, and Vercel Analytics records page
          views either way.
        </p>
      </Disclosure>
    </section>
  );
}
