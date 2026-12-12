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
            min={25}
            max={60}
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
                  className={`flex-1 px-3 py-2.5 text-sm font-bold transition-colors ${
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
            min={35}
            max={70}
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
          <Disclosure title="More detail" detail="Rates, liquidity, value at 64 and FIRE impact" className="order-3 mt-6">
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
                {result.monthsOfExpenses.toFixed(1)} months
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                of expenses locked away ({fmtPct(result.pctOfInvestable)}{" "}
                of your investable assets).{" "}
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
              {result.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>

          <Disclosure title="Important information" className="order-4 mt-8">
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
