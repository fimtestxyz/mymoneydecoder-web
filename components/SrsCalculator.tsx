"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import MoneyInput from "@/components/MoneyInput";
import Disclosure from "@/components/calculator/Disclosure";
import {
  SRS_CALCULATOR_TYPE,
  SRS_CALCULATOR_VERSION,
  trackCalculatorStart,
  trackCalculatorView,
} from "@/lib/analytics";
import { srsInsights } from "@/lib/result-insights-c";
import {
  NextActions,
  TopLeverCard,
  WhatIfShell,
  WhatIfSlider,
} from "@/components/ResultInsightsC";
import {
  SRS_LIMITS,
  SRS_PRESCRIBED_AGE,
  derivedChargeableIncome,
  srsDecision,
  type SrsStatus,
} from "@/lib/srs-calculator";

/**
 * Interactive SRS decision calculator — "Should I Max Out My SRS?"
 *
 * All tax maths runs on the SRS engine (lib/srs-calculator.ts), which
 * uses the IRAS-verified YA2026/YA2027 resident rate table and checks
 * room under the S$80,000 overall relief cap before crediting any
 * saving. Figures are estimates from the reader's own inputs and are
 * labelled illustrative where they project the future — never actual
 * tax outcomes. The verdict is the site's recommendation framework,
 * not tax advice.
 *
 * Chargeable income is estimated from annual income minus existing
 * reliefs until the reader edits it directly; the estimate then stops
 * following the inputs (the same pattern as the hero mini-calculator's
 * derived values).
 */

const fmtSgd = (n: number): string =>
  Number.isFinite(n)
    ? `${n < 0 ? "−" : ""}S$${Math.abs(Math.round(n)).toLocaleString("en-SG")}`
    : "S$0";
const fmtPct = (r: number): string => `${(r * 100).toFixed(1)}%`;

const VERDICTS = {
  maximise: {
    emoji: "🟢",
    label: "Maximise",
    card: "border-emerald",
    title: "text-emerald-dark",
  },
  partial: {
    emoji: "🟡",
    label: "Consider a partial contribution",
    card: "border-gold",
    title: "text-navy",
  },
  liquidity: {
    emoji: "🔵",
    label: "Prioritise liquidity",
    card: "border-navy",
    title: "text-navy",
  },
  "no-benefit": {
    emoji: "⚪",
    label: "No tax benefit at this income",
    card: "border-slate",
    title: "text-navy",
  },
} as const;

/**
 * With S$0 monthly expenses entered, engine reasons that quote a
 * "3 months of expenses (S$0)" buffer or a "bridge of S$0" are
 * nonsense. Replace those sentences with the actual problem:
 * the expenses figure is missing, so the buffer cannot be checked.
 */
export function srsDisplayReasons(
  reasons: string[],
  monthlyExpenses: number,
): string[] {
  if (monthlyExpenses > 0) return reasons;
  return reasons.map((reason) =>
    reason.includes("3 months of expenses (S$0)") ||
    reason.includes("bridge of S$0")
      ? "You entered S$0 monthly expenses, so the expenses buffer and the bridge to 64 cannot be checked — enter your real monthly expenses to see whether this lock-in strains your liquidity."
      : reason,
  );
}

function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold leading-tight text-navy">
          {label}
        </label>
        <span className="text-sm font-bold text-navy">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="fire-slider mt-2 w-full"
      />
    </div>
  );
}

export default function SrsCalculator() {
  const [age, setAge] = useState(35);
  const [status, setStatus] = useState<SrsStatus>("citizenPR");
  const [annualIncome, setAnnualIncome] = useState(120_000);
  const [existingReliefs, setExistingReliefs] = useState(30_000);
  const [chargeableIncome, setChargeableIncome] = useState(90_000);
  const [chargeableTouched, setChargeableTouched] = useState(false);
  const [contribution, setContribution] = useState(15_300);
  const [targetFireAge, setTargetFireAge] = useState(50);
  const [monthlyExpenses, setMonthlyExpenses] = useState(5_000);
  const [investableAssets, setInvestableAssets] = useState(300_000);
  // What-if scenario, separate from the inputs above; no analytics.
  const [scenarioContribution, setScenarioContribution] = useState(10_000);
  const [scenarioChargeableDelta, setScenarioChargeableDelta] = useState(0);
  const startedTracked = useRef(false);
  const firstInputRun = useRef(true);

  // Analytics: a view on mount, a start on the first edit of any
  // input (the effect below skips its first run, so mounting does
  // not count as a start). No step/complete events — this is a
  // single-screen verdict widget, not a wizard. No inputs are sent.
  useEffect(() => {
    trackCalculatorView({
      calculator_type: SRS_CALCULATOR_TYPE,
      calculator_version: SRS_CALCULATOR_VERSION,
    });
  }, []);
  useEffect(() => {
    if (firstInputRun.current) {
      firstInputRun.current = false;
      return;
    }
    if (startedTracked.current) return;
    startedTracked.current = true;
    trackCalculatorStart({
      calculator_type: SRS_CALCULATOR_TYPE,
      calculator_version: SRS_CALCULATOR_VERSION,
    });
  }, [
    age,
    status,
    annualIncome,
    existingReliefs,
    chargeableIncome,
    contribution,
    targetFireAge,
    monthlyExpenses,
    investableAssets,
  ]);

  const statusCap = SRS_LIMITS[status];

  // Derived chargeable income caps reliefs at the S$80,000 overall
  // relief cap: income − min(reliefs, 80,000). Reliefs above the cap
  // are disregarded, so they must not reduce chargeable income.
  const changeAnnualIncome = (value: number) => {
    setAnnualIncome(value);
    if (!chargeableTouched) {
      setChargeableIncome(derivedChargeableIncome(value, existingReliefs));
    }
  };
  const changeReliefs = (value: number) => {
    setExistingReliefs(value);
    if (!chargeableTouched) {
      setChargeableIncome(derivedChargeableIncome(annualIncome, value));
    }
  };
  const changeStatus = (next: SrsStatus) => {
    setStatus(next);
    setContribution((c) => Math.min(c, SRS_LIMITS[next]));
  };

  const result = useMemo(
    () =>
      srsDecision({
        age,
        status,
        annualIncome,
        chargeableIncome,
        existingReliefs,
        contribution,
        targetFireAge,
        monthlyExpenses,
        investableAssets,
      }),
    [
      age,
      status,
      annualIncome,
      chargeableIncome,
      existingReliefs,
      contribution,
      targetFireAge,
      monthlyExpenses,
      investableAssets,
    ],
  );

  const srsInputs = {
    age,
    status,
    annualIncome,
    chargeableIncome,
    existingReliefs,
    contribution,
    targetFireAge,
    monthlyExpenses,
    investableAssets,
  };
  const insights = useMemo(() => srsInsights(srsInputs), [
    age, status, annualIncome, chargeableIncome, existingReliefs,
    contribution, targetFireAge, monthlyExpenses, investableAssets,
  ]); // eslint-disable-line react-hooks/exhaustive-deps
  const scenario = useMemo(
    () =>
      srsDecision({
        ...srsInputs,
        contribution: Math.min(scenarioContribution, statusCap),
        chargeableIncome: Math.max(
          0,
          chargeableIncome + scenarioChargeableDelta,
        ),
      }),
    // srsInputs is rebuilt each render; its fields are the real deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [age, status, annualIncome, chargeableIncome, existingReliefs,
     targetFireAge, monthlyExpenses, investableAssets,
     scenarioContribution, scenarioChargeableDelta, statusCap],
  );
  const scenarioDelta = scenario.taxSaving - result.taxSaving;

  const verdict = VERDICTS[result.verdict];
  const fireLocked = targetFireAge < SRS_PRESCRIBED_AGE;

  return (
    <section
      aria-labelledby="srs-calculator-heading"
      className="my-10 border-y border-sage/80 py-8"
    >
      <h3
        id="srs-calculator-heading"
        className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl"
      >
        Should I Max Out My SRS?
      </h3>
      <p className="mt-2 text-sm text-slate">
        Illustrative, not a tax filing — and not tax advice.
      </p>

      <div className="mt-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <SliderField
            id="srs-age"
            label="Your age"
            value={age}
            min={18}
            max={70}
            step={1}
            display={`${age}`}
            onChange={setAge}
          />
          <div>
            <span className="text-sm font-bold leading-tight text-navy">
              Residence status
            </span>
            <div
              className="mt-2 flex overflow-hidden rounded-lg border border-sage"
              role="group"
              aria-label="Residence status"
            >
              {(
                [
                  ["citizenPR", "Citizen / PR"],
                  ["foreigner", "Foreigner"],
                ] as [SrsStatus, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => changeStatus(value)}
                  aria-pressed={status === value}
                  className={`min-h-11 flex-1 px-3 py-2.5 text-sm font-bold transition-colors ${
                    status === value
                      ? "bg-navy text-ivory"
                      : "bg-white text-slate hover:bg-ivory"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate/80">
              Contribution cap: {fmtSgd(statusCap)} a year.
              {status === "foreigner" &&
                " Tax saving below is estimated on the resident tax bands — if you are non-resident for tax, employment income is taxed at a flat 15% or the resident rates, whichever is higher, so this estimate may not apply to you."}
            </p>
          </div>

          <div>
            <label
              htmlFor="srs-annual-income"
              className="text-sm font-bold leading-tight text-navy"
            >
              Annual income (S$/yr)
            </label>
            <MoneyInput
              id="srs-annual-income"
              value={annualIncome}
              onChange={changeAnnualIncome}
              ariaLabel="Annual income"
              className="relative mt-2"
              inputClassName="w-full rounded-lg border border-sage bg-white px-3 py-2.5 text-right text-base font-bold text-navy focus:border-emerald-dark focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="srs-chargeable"
              className="text-sm font-bold leading-tight text-navy"
            >
              Estimated chargeable income (S$/yr)
            </label>
            <MoneyInput
              id="srs-chargeable"
              value={chargeableIncome}
              onChange={(v) => {
                setChargeableTouched(true);
                setChargeableIncome(v);
              }}
              ariaLabel="Estimated chargeable income"
              className="relative mt-2"
              inputClassName="w-full rounded-lg border border-sage bg-white px-3 py-2.5 text-right text-base font-bold text-navy focus:border-emerald-dark focus:outline-none"
            />
            <p className="mt-1.5 text-xs leading-relaxed text-slate/80">
              Estimated from your income minus reliefs — adjust it if you
              know your actual figure.
            </p>
          </div>

          <div>
            <label
              htmlFor="srs-reliefs"
              className="text-sm font-bold leading-tight text-navy"
            >
              Existing tax reliefs (S$/yr)
            </label>
            <MoneyInput
              id="srs-reliefs"
              value={existingReliefs}
              onChange={changeReliefs}
              ariaLabel="Existing tax reliefs"
              className="relative mt-2"
              inputClassName="w-full rounded-lg border border-sage bg-white px-3 py-2.5 text-right text-base font-bold text-navy focus:border-emerald-dark focus:outline-none"
            />
            <p className="mt-1.5 text-xs leading-relaxed text-slate/80">
              All personal reliefs together are capped at S$80,000 a year.
            </p>
          </div>
          <SliderField
            id="srs-contribution"
            label="Proposed SRS contribution"
            value={contribution}
            min={0}
            max={statusCap}
            step={100}
            display={fmtSgd(contribution)}
            onChange={setContribution}
          />

          <SliderField
            id="srs-fire-age"
            label="Target FIRE age"
            value={targetFireAge}
            min={30}
            max={75}
            step={1}
            display={`${targetFireAge}`}
            onChange={setTargetFireAge}
          />
          <div>
            <label
              htmlFor="srs-expenses"
              className="text-sm font-bold leading-tight text-navy"
            >
              Monthly expenses (S$/mo)
            </label>
            <MoneyInput
              id="srs-expenses"
              value={monthlyExpenses}
              onChange={setMonthlyExpenses}
              ariaLabel="Monthly expenses"
              className="relative mt-2"
              inputClassName="w-full rounded-lg border border-sage bg-white px-3 py-2.5 text-right text-base font-bold text-navy focus:border-emerald-dark focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="srs-assets"
              className="text-sm font-bold leading-tight text-navy"
            >
              Current investable assets (S$)
            </label>
            <MoneyInput
              id="srs-assets"
              value={investableAssets}
              onChange={setInvestableAssets}
              ariaLabel="Current investable assets"
              className="relative mt-2"
              inputClassName="w-full rounded-lg border border-sage bg-white px-3 py-2.5 text-right text-base font-bold text-navy focus:border-emerald-dark focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col border-t border-sage pt-6">
          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Your SRS picture
          </p>
          <p className="mt-3 font-display text-4xl font-extrabold leading-none text-navy tabular-nums">
            {fmtSgd(result.taxSaving)}
            <span className="ml-2 text-base font-bold text-slate">
              estimated tax saving
            </span>
          </p>
          <Disclosure title="More detail" detail="Rates, liquidity, value at 64 and FIRE impact" className="order-4 mt-6">
          <p className="text-sm leading-relaxed text-slate">
            Your numbers, run through the YA 2027 resident tax rates — with
            the S$80,000 relief cap and the lock-in to age 64 accounted for.
            Illustrative, not a tax filing.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate">
            On a {fmtSgd(result.contributedAmount)} contribution,{" "}
            {fmtSgd(result.effectiveContribution)} earns relief —{" "}
            {fmtSgd(result.capRoom)} of room left under the S$80,000 cap.
            Your average rate on this contribution is{" "}
            {fmtPct(result.averageRate)} (marginal{" "}
            {fmtPct(result.marginalRate)}). Relief is for YA 2027, on 2026
            contributions.
            {result.wastedReliefAmount > 0 &&
              ` ${fmtSgd(result.wastedReliefAmount)} of the relief is wasted against the S$20,000 zero-rate floor — only ${fmtSgd(result.taxBenefitingContribution)} reduces income that is actually taxed.`}
          </p>

          <div className="mt-6 divide-y divide-sage/70">
            <div className="py-4 first:pt-0 last:pb-0">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-slate">
                Liquidity impact
              </p>
              <p className="mt-2 font-display text-xl font-extrabold text-navy">
                {monthlyExpenses > 0
                  ? `${result.monthsOfExpenses.toFixed(1)} months`
                  : "Not checked"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                {monthlyExpenses > 0 ? (
                  <>
                    of expenses locked away ({fmtPct(result.pctOfInvestable)}{" "}
                    of your investable assets).{" "}
                  </>
                ) : (
                  <>
                    You entered S$0 monthly expenses, so months of
                    expenses cannot be worked out — enter your real
                    monthly expenses. This contribution is{" "}
                    {fmtPct(result.pctOfInvestable)} of your investable
                    assets.{" "}
                  </>
                )}
                {fmtSgd(Math.max(0, result.remainingInvestable))} stays
                invested and accessible.
              </p>
            </div>
            <div className="py-4 first:pt-0 last:pb-0">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-slate">
                Potential value at 64
              </p>
              <p className="mt-2 font-display text-xl font-extrabold text-navy">
                {fmtSgd(result.futureValueAt64)}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                Illustrative — {fmtSgd(result.contributedAmount)} growing
                at 5% a year for {result.yearsToPrescribedAge} years. Not a
                forecast.
              </p>
            </div>
            <div className="py-4 first:pt-0 last:pb-0">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-slate">
                FIRE impact
              </p>
              <p className="mt-2 font-display text-xl font-extrabold text-navy">
                {fireLocked ? `Locked to ${SRS_PRESCRIBED_AGE}` : "Available"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                {fireLocked
                  ? `This money stays in SRS until ${SRS_PRESCRIBED_AGE} — it funds the years after ${SRS_PRESCRIBED_AGE}, not the bridge to ${targetFireAge}.`
                  : `Your target FIRE age is ${targetFireAge}, at or after the prescribed age of ${SRS_PRESCRIBED_AGE} — the SRS money is available by then.`}
              </p>
            </div>
          </div>
          </Disclosure>

          <div className={`order-2 mt-6 border-l-4 pl-5 ${verdict.card}`}>
            <p className={`font-display text-xl font-extrabold ${verdict.title}`}>
              {verdict.emoji} {verdict.label}
              {result.verdict === "partial" &&
                result.suggestedPartial > 0 &&
                result.suggestedPartial < result.contributedAmount &&
                ` — about ${fmtSgd(result.suggestedPartial)}`}
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate">
              {srsDisplayReasons(result.reasons, monthlyExpenses).map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>


          <div className="order-3">
          <TopLeverCard
            title={
              insights.topLeverId === "trim-wasted"
                ? `${fmtSgd(insights.cashFreedAtSameSaving)} of this contribution earns no relief`
                : insights.topLeverId === "top-up"
                  ? `Topping up by ${fmtSgd(insights.topUpAmount)} saves an estimated ${fmtSgd(insights.topUpExtraSaving)} more tax`
                  : insights.topLeverId === "no-benefit"
                    ? "Contributing more still saves an estimated S$0"
                    : `Timing is the lever: five years' delay costs about ${fmtSgd(insights.delayFiveYearsCost)} at 64`
            }
          >
            {insights.topLeverId === "trim-wasted" && (
              <p>
                Only {fmtSgd(result.taxBenefitingContribution)} of the{" "}
                {fmtSgd(result.contributedAmount)} reduces income that is
                actually taxed — the rest is clipped by the S$80,000
                relief cap or wasted against the S$20,000 zero-rate
                floor. Contributing about{" "}
                {fmtSgd(result.taxBenefitingContribution)} instead keeps
                the same estimated {fmtSgd(result.taxSaving)} saving and
                leaves {fmtSgd(insights.cashFreedAtSameSaving)} accessible.
                Estimated on YA 2027 resident rates; not tax advice.
              </p>
            )}
            {insights.topLeverId === "top-up" && (
              <p>
                The largest amount that still earns relief above 0% on
                your inputs is {fmtSgd(insights.maxUsefulContribution)} —
                the next S$1,000 alone saves an estimated{" "}
                {fmtSgd(insights.nextThousandSaving)}. Relief lands in
                YA 2027 for 2026 contributions, and the money is locked
                to the prescribed age of 64 (early withdrawal: 100%
                taxable plus a 5% penalty), so weigh the saving against
                liquidity. Education only, not tax advice.
              </p>
            )}
            {insights.topLeverId === "no-benefit" && (
              <p>
                Even the largest amount that could earn relief (
                {fmtSgd(insights.maxUsefulContribution)}) saves an
                estimated {fmtSgd(insights.savingAtMaxUseful)} at this
                chargeable income — relief only saves tax above the
                S$20,000 zero-rate floor and within the S$80,000 relief
                cap. SRS money cannot be refunded, so there is no tax
                case for locking cash away this year; revisit it in a
                higher-income year.
              </p>
            )}
            {insights.topLeverId === "timing" && (
              <p>
                You are already at the largest amount earning relief (
                {fmtSgd(insights.maxUsefulContribution)}), so amount is
                not the lever — timing is. The same contribution made
                five years later would be worth about{" "}
                {fmtSgd(insights.delayFiveYearsCost)} less at 64 at an
                illustrative 5% a year (growth on your own money, not a
                forecast and not a tax saving), and each year&apos;s
                relief belongs to the following YA. Education only, not
                tax advice.
              </p>
            )}
          </TopLeverCard>

          <WhatIfShell
            title="Try a different amount or income year"
            intro="Scenario only — your verdict above does not move. Estimated on YA 2027 resident rates; not tax advice."
            headline={`${fmtSgd(scenario.taxSaving)} estimated tax saving`}
            headlineNote={`${scenarioDelta >= 0 ? "+" : "−"}${fmtSgd(Math.abs(scenarioDelta))} vs your numbers above · scenario verdict: ${VERDICTS[scenario.verdict].label} · ${fmtSgd(scenario.contributedAmount)} locked to 64.`}
            resetLabel="Back to your numbers"
            onReset={() => {
              setScenarioContribution(contribution);
              setScenarioChargeableDelta(0);
            }}
          >
            <WhatIfSlider
              id="srs-whatif-contribution"
              label="Scenario contribution"
              value={Math.min(scenarioContribution, statusCap)}
              min={0}
              max={statusCap}
              step={100}
              display={fmtSgd(Math.min(scenarioContribution, statusCap))}
              onChange={setScenarioContribution}
            />
            <WhatIfSlider
              id="srs-whatif-chargeable"
              label="Chargeable income vs your figure above"
              hint="A higher-income year is when SRS relief is worth most — relief only saves tax above the S$20,000 floor."
              value={scenarioChargeableDelta}
              min={-50_000}
              max={50_000}
              step={5_000}
              display={`${scenarioChargeableDelta >= 0 ? "+" : "−"}${fmtSgd(Math.abs(scenarioChargeableDelta))}`}
              onChange={setScenarioChargeableDelta}
            />
          </WhatIfShell>

          <NextActions
            actions={[
              {
                title:
                  insights.topLeverId === "trim-wasted"
                    ? `Keep ${fmtSgd(insights.cashFreedAtSameSaving)} accessible at the same saving`
                    : insights.topLeverId === "top-up"
                      ? `Decide on the extra ${fmtSgd(insights.topUpAmount)} before the year ends`
                      : insights.topLeverId === "no-benefit"
                        ? "Park SRS until a higher-income year"
                        : "Contribute in the year the relief is worth most",
                detail:
                  insights.topLeverId === "no-benefit"
                    ? `Estimated saving stays ${fmtSgd(insights.savingAtMaxUseful)} even at ${fmtSgd(insights.maxUsefulContribution)} contributed. Accessible cash and a funded bridge are worth more this year.`
                    : `Estimated saving ${fmtSgd(result.taxSaving)} on ${fmtSgd(result.contributedAmount)} locked to 64 — check the lock-in against your early-retirement bridge before committing.`,
                href: "/tools/fire",
                linkLabel: "FIRE calculator",
              },
              {
                title: "Check the bridge to 64 stays funded",
                detail:
                  result.bridgeYears > 0 && monthlyExpenses <= 0
                    ? `Stopping work at ${targetFireAge} needs accessible money for ${result.bridgeYears} years until 64, but with S$0 monthly expenses entered that bridge cannot be sized — enter your real monthly expenses. After this contribution ${fmtSgd(Math.max(0, result.remainingInvestable))} stays accessible.`
                    : result.bridgeYears > 0
                      ? `Stopping work at ${targetFireAge} needs about ${fmtSgd(result.bridgeCost)} of accessible money for ${result.bridgeYears} years; after this contribution ${fmtSgd(Math.max(0, result.remainingInvestable))} stays accessible.`
                      : `Your target age is at or after 64, so no bridge is needed — ${fmtSgd(Math.max(0, result.remainingInvestable))} stays accessible after this contribution.`,
                href: "/tools/net-worth",
                linkLabel: "Net worth calculator",
              },
              {
                title: "Understand what SRS money can be invested in",
                detail: `At an illustrative 5% a year this contribution could be about ${fmtSgd(result.futureValueAt64)} at 64 — not a forecast. The investment choice inside SRS is yours; learn the building blocks first, no product pick needed.`,
                href: "/articles/multi-asset-portfolio-construction",
                linkLabel: "Multi-asset portfolio basics",
              },
            ]}
          />
          </div>

          <Disclosure title="Important information" className="order-5 mt-8">
          <p className="text-xs leading-relaxed text-slate/80">
            Illustrative only, based on the YA 2027 resident tax rates, no
            rebate assumed, and a prescribed retirement age of 64 for a new
            SRS joiner. Your actual tax outcome depends on your full
            chargeable income and reliefs — check your own figures and the
            current IRAS rules. This is not financial, tax or investment
            advice.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate/80">
            Your inputs stay in your browser and are never sent to us or
            included in analytics. Analytics records usage events, such as
            starting this calculator, never your figures. Accepting analytics cookies ties that record to a
 cookie identifier; if you decline, Google may still receive limited
            cookieless signals, and Vercel Analytics records page views
            either way.
          </p>
          </Disclosure>
        </div>
      </div>
    </section>
  );
}
