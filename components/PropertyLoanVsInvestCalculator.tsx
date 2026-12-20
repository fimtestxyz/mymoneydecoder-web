"use client";

import { useMemo, useState } from "react";
import { loanVsInvestOutcome } from "@/lib/property-loan-vs-invest-calculator";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * PropertyLoanVsInvestCalculator — embedded in "Pay Off Your
 * Property Loan or Invest the Extra Cash?". Defaults reproduce
 * the article example exactly: S$100,000 extra, HDB loan 2.6%,
 * investing at an assumed 5% a year, 10 years -> prepaying
 * avoids S$129,263 of debt, investing reaches S$162,889,
 * a S$33,627 gap in this example. Example only, not advice.
 * Inputs never leave the device.
 */

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function SliderField({
  id, label, hint, value, min, max, step, display, onChange,
}: {
  id: string; label: string; hint?: string; value: number;
  min: number; max: number; step: number;
  display: string; onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold leading-tight text-navy">{label}</label>
        <span className="shrink-0 text-sm font-bold text-navy tabular-nums">{display}</span>
      </div>
      {hint && <p className="mt-0.5 text-xs leading-relaxed text-slate">{hint}</p>}
      <div className="mt-2 flex items-center gap-3">
        <input id={id} type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          aria-label={label} className="fire-slider min-w-0 flex-1" />
        <input type="number" inputMode="decimal" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          aria-label={`${label} (number)`}
          className="h-11 w-32 shrink-0 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy tabular-nums focus:border-emerald-dark focus:outline-none" />
      </div>
    </div>
  );
}

const LOAN_PRESETS = [
  { label: "HDB loan 2.6%", value: 2.6 },
  { label: "Bank floating ~1.6%*", value: 1.6 },
  { label: "Bank fixed ~1.8%*", value: 1.8 },
];

const RETURN_PRESETS = [
  { label: "SSB 2.22%", value: 2.22 },
  { label: "CPF OA 2.5%", value: 2.5 },
  { label: "Invest 5% example", value: 5 },
  { label: "Invest 7.5% forecast", value: 7.5 },
];

export default function PropertyLoanVsInvestCalculator() {
  const [amount, setAmount] = useState(100000);
  const [loanRate, setLoanRate] = useState(2.6);
  const [investReturn, setInvestReturn] = useState(5);
  const [years, setYears] = useState(10);

  const result = useMemo(
    () =>
      loanVsInvestOutcome({
        amount,
        loanRatePct: loanRate,
        investReturnPct: investReturn,
        years,
      }),
    [amount, loanRate, investReturn, years],
  );
  const investAhead = result.difference >= 0;

  return (
    <section id="loan-vs-invest-calculator" aria-label="Property loan versus investing calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8">
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Prepay or invest? Run your numbers
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        A simple lump-sum example, not a forecast. Prepaying avoids
        debt compounding at your loan rate; investing compounds at
        whatever return you assume — which markets may not deliver.
        Lock-in penalties, fees, taxes and CPF accrued interest are
        not included. Your numbers stay on your device.
      </p>

      <div className="mt-6 space-y-5">
        <SliderField id="lvi-amount" label="Extra cash you could use"
          value={amount} min={0} max={500000} step={5000}
          display={fmtSGD(amount)} onChange={setAmount} />
        <div>
          <SliderField id="lvi-loan" label="Your property loan rate"
            hint="HDB concessionary is 2.6% in Q4 2026 and Q1 2027. *Best indicative bank packages were around 1.6% floating / 1.8% fixed in mid-Dec 2026 broker listings; many published packages were higher. Check your own letter."
            value={loanRate} min={0} max={6} step={0.05}
            display={`${loanRate.toFixed(2)}% a year`} onChange={setLoanRate} />
          <div className="mt-2 flex flex-wrap gap-2">
            {LOAN_PRESETS.map((preset) => (
              <button key={preset.label} type="button"
                onClick={() => setLoanRate(preset.value)}
                className="min-h-11 rounded-full border border-sage bg-white px-3 py-2 text-sm font-bold text-navy">
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <SliderField id="lvi-return" label="Assumed investment return"
            hint="An assumption, not a promise. SSB SBJAN27 averages 2.22% over 10 years; CPF OA pays 2.5%. Global equities might do better over long periods — or worse."
            value={investReturn} min={-5} max={12} step={0.1}
            display={`${investReturn.toFixed(1)}% a year`} onChange={setInvestReturn} />
          <div className="mt-2 flex flex-wrap gap-2">
            {RETURN_PRESETS.map((preset) => (
              <button key={preset.label} type="button"
                onClick={() => setInvestReturn(preset.value)}
                className="min-h-11 rounded-full border border-sage bg-white px-3 py-2 text-sm font-bold text-navy">
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <SliderField id="lvi-years" label="Years you can leave it alone"
          value={years} min={1} max={30} step={1}
          display={`${years} years`} onChange={setYears} />
      </div>

      <div className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory" aria-label="Your loan versus investing result" aria-live="polite">
        <p className="text-sm font-bold uppercase tracking-wide text-gold">
          Your example after {years} years
        </p>
        <ul className="mt-3 space-y-3">
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">Prepay the loan</span>
            <span className="tabular-nums text-ivory/90">{fmtSGD(result.prepayValue)}</span>
            <span className="w-full text-sm text-ivory/75">
              Debt avoided, including {fmtSGD(result.interestSaved)} of
              interest you no longer pay. Guaranteed, as long as there
              is no prepayment penalty.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">Invest it instead</span>
            <span className="tabular-nums text-ivory/90">{fmtSGD(result.investValue)}</span>
            <span className="w-full text-sm text-ivory/75">
              If it really earns {investReturn.toFixed(1)}% a year, every
              year. Markets do not move in straight lines.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-display text-lg font-extrabold">
              {investAhead ? "Investing ahead in this example" : "Prepaying ahead in this example"}
            </span>
            <span className="tabular-nums text-ivory/90">
              by {fmtSGD(Math.abs(result.difference))}
            </span>
            <span className="w-full text-sm text-ivory/75">
              Break-even is {result.breakEvenPct.toFixed(2)}% a year —
              your loan rate — before risk, fees and tax. You should
              want a clear margin above it, not just a tie.
            </span>
          </li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          The gap is payment for risk and patience. Only take it with
          money you will not need soon.
        </p>
      </div>

      <TopLeverCard title="The loan rate is your hurdle">
        <p>
          Every dollar prepaid earns your loan rate, guaranteed.
          Investing only wins if it clears that hurdle after fees —
          and survives the bad years without you selling in panic.
        </p>
      </TopLeverCard>

      <NextActions actions={[
        { title: "Idle cash elsewhere?", detail: "Compare safe places for cash you are not investing yet.", href: "/articles/how-to-optimise-500k-cash-singapore", linkLabel: "Optimise your cash" },
        { title: "How much wealth is enough?", detail: "Put the loan decision inside the bigger freedom picture.", href: "/articles/how-much-wealth-retire-singapore", linkLabel: "Read how much is enough" },
        { title: "See your whole freedom picture", detail: "Debt is one line in the full plan.", href: "/tools/freedom-calculator", linkLabel: "Get your Freedom Score" },
      ]} />
    </section>
  );
}
