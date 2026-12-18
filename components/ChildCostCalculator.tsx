"use client";

import { useMemo, useState } from "react";
import {
  CHILD_COST_PRESETS,
  childCostOutcome,
} from "@/lib/child-cost-calculator";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * ChildCostCalculator — embedded in "Cost of Raising a Child
 * in Singapore". Stage-by-stage example in today's dollars.
 * Inputs never leave the device.
 */

const DEFAULTS = CHILD_COST_PRESETS[1];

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

export default function ChildCostCalculator() {
  const [preschool, setPreschool] = useState(DEFAULTS.preschoolMonthly);
  const [enrichment, setEnrichment] = useState(DEFAULTS.enrichmentMonthly);
  const [living, setLiving] = useState(DEFAULTS.livingMonthly);
  const [degree, setDegree] = useState(DEFAULTS.degreeYearly);

  const result = useMemo(
    () => childCostOutcome({
      preschoolMonthly: preschool,
      enrichmentMonthly: enrichment,
      livingMonthly: living,
      degreeYearly: degree,
    }),
    [preschool, enrichment, living, degree],
  );

  const applyPreset = (p: (typeof CHILD_COST_PRESETS)[number]) => {
    setPreschool(p.preschoolMonthly);
    setEnrichment(p.enrichmentMonthly);
    setLiving(p.livingMonthly);
    setDegree(p.degreeYearly);
  };

  return (
    <section id="child-cost-calculator" aria-label="Cost of raising a child calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8">
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        What would your version cost?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        An example in today&apos;s dollars, before government support.
        Housing, car, helper and overseas study are not included.
        Your numbers stay on your device.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Child cost preset">
        {CHILD_COST_PRESETS.map((preset) => {
          const pressed =
            preschool === preset.preschoolMonthly &&
            enrichment === preset.enrichmentMonthly &&
            living === preset.livingMonthly &&
            degree === preset.degreeYearly;
          return (
            <button key={preset.label} type="button"
              onClick={() => applyPreset(preset)}
              aria-pressed={pressed}
              className={`min-h-11 rounded-full border px-4 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${pressed ? "border-navy bg-navy text-ivory" : "border-sage bg-white text-navy hover:border-emerald-dark hover:text-emerald-dark"}`}>
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-5">
        <SliderField id="cc-preschool" label="Preschool a month, after subsidy"
          hint="Six years. Anchor Operator cap S$610 before GST, minus subsidies."
          value={preschool} min={0} max={2500} step={5}
          display={`${fmtSGD(preschool)}/mo`} onChange={setPreschool} />
        <SliderField id="cc-enrichment" label="Enrichment and tuition a month"
          hint="School years, 12 years. School fees themselves are only S$13–S$25 a month."
          value={enrichment} min={0} max={2000} step={10}
          display={`${fmtSGD(enrichment)}/mo`} onChange={setEnrichment} />
        <SliderField id="cc-living" label="Everyday living a month"
          hint="Food, transport, clothes, healthcare and fun, for 18 years."
          value={living} min={100} max={2000} step={10}
          display={`${fmtSGD(living)}/mo`} onChange={setLiving} />
        <SliderField id="cc-degree" label="University tuition a year"
          hint="Four years. Most NUS and NTU degrees: S$8,300 a year for citizens."
          value={degree} min={0} max={40000} step={50}
          display={`${fmtSGD(degree)}/yr`} onChange={setDegree} />
      </div>

      <div className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory" aria-label="Your child cost result" aria-live="polite">
        <p className="text-sm font-bold uppercase tracking-wide text-gold">Your example</p>
        <ul className="mt-3 space-y-3">
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">Birth to 18</span>
            <span className="tabular-nums text-ivory/90">about {fmtSGD(result.to18)}</span>
            <span className="w-full text-sm text-ivory/75">
              Roughly {fmtSGD(result.monthlyTo18)} a month, including S$5,000 of one-off
              costs and {fmtSGD(result.schoolFees)} of school fees.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">Including the degree</span>
            <span className="tabular-nums text-ivory/90">about {fmtSGD(result.total)}</span>
            <span className="w-full text-sm text-ivory/75">
              Before government support of up to S$62,000 plus preschool subsidies.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-display text-lg font-extrabold">Saving for the degree</span>
            <span className="tabular-nums text-ivory/90">about {fmtSGD(result.monthlyForDegree)}/mo</span>
            <span className="w-full text-sm text-ivory/75">
              From birth for 18 years at an assumed 4% a year — an illustration, not a guarantee.
            </span>
          </li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          The point is not the exact total. It is a monthly amount
          you can save calmly, starting early.
        </p>
      </div>

      <TopLeverCard title="Preschool and enrichment are the levers">
        <p>
          School fees are almost fixed — and tiny. Preschool choice
          and enrichment are where families actually decide, and
          together they can swing the total by six figures.
        </p>
      </TopLeverCard>

      <NextActions actions={[
        { title: "Size the family emergency fund", detail: "Months of essential spending, before investing for education.", href: "/articles/emergency-fund-size-singapore", linkLabel: "Read emergency fund sizing" },
        { title: "Build passive income alongside", detail: "Regular investing that can carry education and freedom goals.", href: "/articles/passive-income-singapore-2027", linkLabel: "Read passive income guide" },
        { title: "See your whole freedom picture", detail: "Family spending is one line in the full plan.", href: "/tools/freedom-calculator", linkLabel: "Take the Full Freedom Score" },
      ]} />
    </section>
  );
}
