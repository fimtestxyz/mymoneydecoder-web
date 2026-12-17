"use client";

import { useMemo, useState } from "react";
import {
  RUNWAY_PRESETS,
  runwayOutcome,
} from "@/lib/retrenchment-runway-calculator";
import { MAX_MONEY_INPUT } from "@/lib/money-limits";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * RetrenchmentRunwayCalculator — embedded in "Retrenchment
 * Runway in Singapore". Savings + payout ÷ monthly spending
 * = months of runway. Examples only; inputs never leave
 * the device.
 */

const DEFAULTS = { savings: 30000, payout: 24000, expenses: 4000, bridge: 0 };

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function SliderField({
  id, label, hint, value, min, max, inputMax, step, display, onChange,
}: {
  id: string; label: string; hint?: string; value: number;
  min: number; max: number; inputMax?: number; step: number;
  display: string; onChange: (value: number) => void;
}) {
  const numberMax = inputMax ?? max;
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
        <input type="number" inputMode="decimal" min={min} max={numberMax} step={step} value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, numberMax))}
          aria-label={`${label} (number)`}
          className="h-11 w-32 shrink-0 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy tabular-nums focus:border-emerald-dark focus:outline-none" />
      </div>
    </div>
  );
}

export default function RetrenchmentRunwayCalculator() {
  const [savings, setSavings] = useState(DEFAULTS.savings);
  const [payout, setPayout] = useState(DEFAULTS.payout);
  const [expenses, setExpenses] = useState(DEFAULTS.expenses);
  const [bridge, setBridge] = useState(DEFAULTS.bridge);

  const result = useMemo(
    () => runwayOutcome({ savings, payout, monthlyExpenses: expenses, monthlyBridgeIncome: bridge }),
    [savings, payout, expenses, bridge],
  );

  return (
    <section id="retrenchment-runway-calculator" aria-label="Retrenchment runway calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8">
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        How many months can you last?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        Savings plus payout, divided by monthly spending. An example,
        not a promise. Your numbers stay on your device.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Runway preset">
        {RUNWAY_PRESETS.map((preset) => {
          const pressed = savings === preset.savings && payout === preset.payout && expenses === preset.expenses;
          return (
            <button key={preset.label} type="button"
              onClick={() => { setSavings(preset.savings); setPayout(preset.payout); setExpenses(preset.expenses); }}
              aria-pressed={pressed}
              className={`min-h-11 rounded-full border px-4 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${pressed ? "border-navy bg-navy text-ivory" : "border-sage bg-white text-navy hover:border-emerald-dark hover:text-emerald-dark"}`}>
              {preset.label}
            </button>
          );
        })}
        <button type="button"
          onClick={() => { setSavings(DEFAULTS.savings); setPayout(DEFAULTS.payout); setExpenses(DEFAULTS.expenses); setBridge(DEFAULTS.bridge); }}
          className="min-h-11 rounded-full border border-sage bg-white px-4 py-2.5 text-sm font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold">
          Reset
        </button>
      </div>

      <div className="mt-6 space-y-5">
        <SliderField id="rr-savings" label="Cash savings you can reach" hint="Bank savings only — not CPF, not investments you would hate to sell."
          value={savings} min={0} max={Math.max(300000, Math.ceil(savings / 1000) * 1000)} inputMax={MAX_MONEY_INPUT} step={1000}
          display={fmtSGD(savings)} onChange={setSavings} />
        <SliderField id="rr-payout" label="Retrenchment payout (if any)" hint="Example only. The norm is 2 weeks to 1 month per year of service, if eligible."
          value={payout} min={0} max={Math.max(200000, Math.ceil(payout / 1000) * 1000)} inputMax={MAX_MONEY_INPUT} step={1000}
          display={fmtSGD(payout)} onChange={setPayout} />
        <SliderField id="rr-expenses" label="Monthly spending" hint="What your household actually spends — not your salary."
          value={expenses} min={500} max={20000} step={100}
          display={`${fmtSGD(expenses)}/mo`} onChange={setExpenses} />
        <SliderField id="rr-bridge" label="Part-time or gig income (optional)" hint="Bridge income stretches runway more than most people expect."
          value={bridge} min={0} max={10000} step={100}
          display={`${fmtSGD(bridge)}/mo`} onChange={setBridge} />
      </div>

      <div className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory" aria-label="Your runway result" aria-live="polite">
        <p className="text-sm font-bold uppercase tracking-wide text-gold">Your runway</p>
        <ul className="mt-3 space-y-3">
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">Cash you can reach</span>
            <span className="tabular-nums text-ivory/90">{fmtSGD(result.totalCash)}</span>
            <span className="w-full text-sm text-ivory/75">Savings plus payout, before tax and any debts due.</span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">Months without a salary</span>
            <span className="tabular-nums text-ivory/90">about {result.months.toFixed(1)} months</span>
            <span className="w-full text-sm text-ivory/75 tabular-nums">
              At {fmtSGD(expenses)} a month{bridge > 0 ? `, or about ${result.monthsWithBridge.toFixed(1)} months with ${fmtSGD(bridge)} bridge income` : ""}.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-display text-lg font-extrabold">Targets at this spending</span>
            <span className="tabular-nums text-ivory/90">{fmtSGD(result.sixMonthTarget)} · {fmtSGD(result.twelveMonthTarget)}</span>
            <span className="w-full text-sm text-ivory/75">Six months and twelve months of spending — the two rungs most households aim for.</span>
          </li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          Runway is time to make calm decisions. Every month you add
          is a month you do not have to take the first job offered.
        </p>
      </div>

      <TopLeverCard title="Spending is the lever you control">
        <p>
          You cannot control when the next job comes. You can control
          monthly spending and bridge income — and both stretch every
          dollar of savings further.
        </p>
      </TopLeverCard>

      <NextActions actions={[
        { title: "Size the emergency fund properly", detail: "Three to six months of essential spending, twelve if income is irregular.", href: "/articles/emergency-fund-size-singapore", linkLabel: "Read emergency fund sizing" },
        { title: "See your whole freedom picture", detail: "Resilience is one of five Freedom Score dimensions.", href: "/tools/freedom-calculator", linkLabel: "Take the Full Freedom Score" },
        { title: "Protect what you have built", detail: "Inflation, insurance and scams — the other leaks.", href: "/articles/wealth-preservation-singapore", linkLabel: "Read wealth preservation" },
      ]} />
    </section>
  );
}
