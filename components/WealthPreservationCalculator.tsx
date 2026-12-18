"use client";

import { useMemo, useState } from "react";
import {
  PRESERVATION_PRESETS,
  preservationOutcome,
} from "@/lib/wealth-preservation-calculator";
import { MAX_MONEY_INPUT } from "@/lib/money-limits";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * WealthPreservationCalculator — embedded in "Wealth
 * Preservation in Singapore: Keep What You Built".
 *
 * Capital + chosen return + inflation + years -> nominal
 * value and purchasing power in today's dollars, side by
 * side. Presets are Dec 2026 article examples, labelled not
 * guaranteed. Inputs never leave the device.
 */

const DEFAULTS = { capital: 500000, returnPct: 2.22, inflationPct: 2.5, years: 20 };

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function SliderField({
  id,
  label,
  hint,
  value,
  min,
  max,
  inputMax,
  step,
  display,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  inputMax?: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const numberMax = inputMax ?? max;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold leading-tight text-navy">
          {label}
        </label>
        <span className="shrink-0 text-sm font-bold text-navy tabular-nums">
          {display}
        </span>
      </div>
      {hint && <p className="mt-0.5 text-xs leading-relaxed text-slate">{hint}</p>}
      <div className="mt-2 flex items-center gap-3">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          aria-label={label}
          className="fire-slider min-w-0 flex-1"
        />
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={numberMax}
          step={step}
          value={value}
          onChange={(e) =>
            onChange(clamp(Number(e.target.value), min, numberMax))
          }
          aria-label={`${label} (number)`}
          className="h-11 w-32 shrink-0 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy tabular-nums focus:border-emerald-dark focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function WealthPreservationCalculator() {
  const [capital, setCapital] = useState(DEFAULTS.capital);
  const [returnPct, setReturnPct] = useState(DEFAULTS.returnPct);
  const [inflationPct, setInflationPct] = useState(DEFAULTS.inflationPct);
  const [years, setYears] = useState(DEFAULTS.years);

  const result = useMemo(
    () =>
      preservationOutcome({
        capital,
        returnRate: returnPct / 100,
        inflationRate: inflationPct / 100,
        years,
      }),
    [capital, returnPct, inflationPct, years],
  );

  return (
    <section
      id="wealth-preservation-calculator"
      aria-label="Wealth preservation calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8"
    >
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        What will your money buy in {years} years?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        An example, not a promise. You choose the return and
        inflation. Your numbers stay on your device. For learning
        only.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Return preset">
        {PRESERVATION_PRESETS.map((preset) => {
          const pressed = returnPct === preset.returnPct;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => setReturnPct(preset.returnPct)}
              aria-pressed={pressed}
              className={`min-h-11 rounded-full border px-4 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                pressed
                  ? "border-navy bg-navy text-ivory"
                  : "border-sage bg-white text-navy hover:border-emerald-dark hover:text-emerald-dark"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            setCapital(DEFAULTS.capital);
            setReturnPct(DEFAULTS.returnPct);
            setInflationPct(DEFAULTS.inflationPct);
            setYears(DEFAULTS.years);
          }}
          className="min-h-11 rounded-full border border-sage bg-white px-4 py-2.5 text-sm font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Reset
        </button>
      </div>

      <div className="mt-6 space-y-5">
        <SliderField
          id="wp-capital"
          label="Capital today"
          value={capital}
          min={10000}
          max={Math.max(2000000, Math.ceil(capital / 10000) * 10000)}
          inputMax={MAX_MONEY_INPUT}
          step={10000}
          display={fmtSGD(capital)}
          onChange={setCapital}
        />
        <SliderField
          id="wp-return"
          label="Return each year — example only, not promised"
          hint="Presets: idle cash, SSB average, CPF Special Account floor. Investments can fall."
          value={returnPct}
          min={0}
          max={8}
          step={0.01}
          display={`${returnPct.toFixed(2)}%`}
          onChange={setReturnPct}
        />
        <SliderField
          id="wp-inflation"
          label="Inflation each year"
          hint="Singapore core inflation was 1.5% in Oct 2026; 2.5% is a sterner test."
          value={inflationPct}
          min={0}
          max={6}
          step={0.1}
          display={`${inflationPct.toFixed(1)}%`}
          onChange={setInflationPct}
        />
        <SliderField
          id="wp-years"
          label="Years ahead"
          value={years}
          min={1}
          max={40}
          step={1}
          display={`${years} years`}
          onChange={setYears}
        />
      </div>

      <div
        className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory"
        aria-label="Your preservation result"
        aria-live="polite"
      >
        <p className="text-sm font-bold uppercase tracking-wide text-gold">
          Nominal versus real
        </p>
        <ul className="mt-3 space-y-3">
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">
              In {years} years, the balance reads
            </span>
            <span className="tabular-nums text-ivory/90">
              about {fmtSGD(result.nominalValue)}
            </span>
            <span className="w-full text-sm text-ivory/75 tabular-nums">
              Future dollars, before tax and fees, at an example{" "}
              {returnPct.toFixed(2)}% a year. Not promised.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">
              It buys what this buys today
            </span>
            <span className="tabular-nums text-ivory/90">
              about {fmtSGD(result.realValue)}
            </span>
            <span className="w-full text-sm text-ivory/75 tabular-nums">
              In today&apos;s dollars at {inflationPct.toFixed(1)}%
              inflation —{" "}
              {result.realChange >= 0
                ? `${fmtSGD(result.realChange)} more purchasing power than today.`
                : `${fmtSGD(-result.realChange)} less purchasing power than today.`}
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-display text-lg font-extrabold">
              Just to stand still, you need
            </span>
            <span className="tabular-nums text-ivory/90">
              {result.breakEvenReturnPct.toFixed(1)}% a year
            </span>
            <span className="w-full text-sm text-ivory/75">
              Matching inflation preserves purchasing power. Beating
              it grows wealth; trailing it quietly spends it.
            </span>
          </li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          Preservation is not hiding from risk. It is choosing
          which risks to carry — inflation, markets, or one bad
          event — with your eyes open.
        </p>
      </div>

      <TopLeverCard title="The floor matters more than the ceiling">
        <p>
          A guaranteed floor — CPF, SSB, insured deposits — lets the
          rest of your money take sensible risk. Protect the base
          first, then let growth do its slower work.
        </p>
      </TopLeverCard>

      <NextActions
        actions={[
          {
            title: "List what there is to protect",
            detail:
              "Spendable versus paper wealth, in one honest picture — free, on your device.",
            href: "/tools/net-worth",
            linkLabel: "Try the Net Worth Decoder",
          },
          {
            title: "Find the gaps across five checks",
            detail:
              "Resilience is one of the five Freedom Score dimensions. See where yours stands.",
            href: "/tools/freedom-calculator",
            linkLabel: "Take the Full Freedom Score",
          },
          {
            title: "Who decides, who receives?",
            detail:
              "The estate half of preservation: wills, CPF nomination and records that agree.",
            href: "/articles/lifestyle-and-legacy-planning",
            linkLabel: "Read lifestyle and legacy planning",
          },
        ]}
      />
    </section>
  );
}
