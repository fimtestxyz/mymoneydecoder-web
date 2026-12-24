"use client";

import { useMemo, useState } from "react";
import {
  cpfLifeLivingOutcome,
  type PayoutTier,
} from "@/lib/cpf-life-living-calculator";

/**
 * CpfLifeLivingCalculator — can you live on the CPF LIFE payout?
 * Payouts are CPF Board estimates (turning 55 in 2026, from 65).
 * Spending, rent and inflation are the reader's own examples.
 * Inputs never leave the device; nothing is sent to analytics.
 */

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

const TIERS: { key: PayoutTier; label: string; payout: string }[] = [
  { key: "brs", label: "Basic", payout: "about S$950/mo" },
  { key: "frs", label: "Full", payout: "about S$1,780/mo" },
  { key: "ers", label: "Enhanced", payout: "about S$3,440/mo" },
];

const PRESETS = [
  { label: "Basic, home paid off", spending: 1500, rent: 0 },
  { label: "Comfortable single", spending: 2500, rent: 0 },
  { label: "Basic + renting a room", spending: 1500, rent: 900 },
  { label: "Couple, comfortable", spending: 4000, rent: 0 },
];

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

export default function CpfLifeLivingCalculator() {
  const [tier, setTier] = useState<PayoutTier>("frs");
  const [people, setPeople] = useState<1 | 2>(1);
  const [spending, setSpending] = useState(2500);
  const [rent, setRent] = useState(0);
  const [inflation, setInflation] = useState(2.5);

  const result = useMemo(
    () =>
      cpfLifeLivingOutcome({
        tier,
        people,
        monthlySpending: spending,
        monthlyRent: rent,
        inflationPct: inflation,
      }),
    [tier, people, spending, rent, inflation],
  );

  const verdict =
    result.gap >= 0
      ? "CPF LIFE alone covers this life — for now"
      : result.coverage >= 0.7
        ? "Close: CPF LIFE carries most of it"
        : "Not on CPF LIFE alone";

  return (
    <section id="can-you-live-on-cpf-life" aria-label="Can you live on CPF LIFE calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8">
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Can you actually live on it? Test your month
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        Payouts are CPF Board estimates from 65 for members turning 55
        in 2026 (male Standard Plan; payouts may adjust). Spending is
        your example — try a basic month, a comfortable month, and
        then add rent. Your numbers stay on your device.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Spending presets">
        {PRESETS.map((preset) => (
          <button key={preset.label} type="button"
            onClick={() => {
              setSpending(preset.spending);
              setRent(preset.rent);
              if (preset.label.startsWith("Couple")) setPeople(2);
            }}
            className="min-h-11 rounded-full border border-sage bg-white px-3 py-2 text-sm font-semibold text-navy hover:border-emerald-dark focus:outline-none focus:ring-2 focus:ring-emerald-dark">
            {preset.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-sm font-bold text-navy">Retirement sum</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Retirement sum">
            {TIERS.map((t) => (
              <button key={t.key} type="button" aria-pressed={tier === t.key}
                onClick={() => setTier(t.key)}
                className={`min-h-11 rounded-lg border px-3 py-2 text-left text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-dark ${
                  tier === t.key
                    ? "border-navy bg-navy text-ivory"
                    : "border-sage bg-white text-navy hover:border-emerald-dark"
                }`}>
                {t.label}
                <span className="block text-xs font-normal opacity-80">{t.payout} each</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-bold text-navy">How many payouts?</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Number of payouts">
            {([1, 2] as const).map((n) => (
              <button key={n} type="button" aria-pressed={people === n}
                onClick={() => setPeople(n)}
                className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-dark ${
                  people === n
                    ? "border-navy bg-navy text-ivory"
                    : "border-sage bg-white text-navy hover:border-emerald-dark"
                }`}>
                {n === 1 ? "Just me" : "Couple — both hit it"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        <SliderField id="cpf-life-spending" label="Monthly spending, excluding rent"
          hint="Food, transport, utilities, healthcare, family, fun — your real month."
          value={spending} min={500} max={8000} step={50}
          display={`${fmtSGD(spending)}/mo`} onChange={setSpending} />
        <SliderField id="cpf-life-rent" label="Monthly rent (0 if your home is paid off)"
          hint="Rent is the line that breaks most CPF-only budgets."
          value={rent} min={0} max={4000} step={50}
          display={`${fmtSGD(rent)}/mo`} onChange={setRent} />
        <SliderField id="cpf-life-inflation" label="Inflation assumption"
          hint="Standard Plan payouts are broadly flat, so prices slowly eat into them."
          value={inflation} min={0} max={5} step={0.5}
          display={`${inflation.toFixed(1)}% a year`} onChange={setInflation} />
      </div>

      <div className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory" aria-label="Your CPF LIFE living result" aria-live="polite">
        <p className="text-sm font-bold uppercase tracking-wide text-gold">{verdict}</p>
        <ul className="mt-3 space-y-3">
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">CPF LIFE pays</span>
            <span className="tabular-nums text-ivory/90">about {fmtSGD(result.payout)}/mo</span>
            <span className="w-full text-sm text-ivory/75">
              {people === 2 ? "Two payouts combined. " : ""}
              It covers about {Math.round(result.coverage * 100)}% of your{" "}
              {fmtSGD(result.totalSpending)} month
              {rent > 0 ? ` (including ${fmtSGD(rent)} rent)` : ""}.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">
              {result.gap >= 0 ? "Left over each month" : "Gap your portfolio must cover"}
            </span>
            <span className="tabular-nums text-ivory/90">
              about {fmtSGD(Math.abs(result.gap))}/mo
            </span>
            <span className="w-full text-sm text-ivory/75">
              {result.gap >= 0
                ? "A buffer for healthcare, family and the occasional treat — not a licence to stop building."
                : "This gap, not your whole spending, is what savings and investments need to fund."}
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-display text-lg font-extrabold">After inflation</span>
            <span className="tabular-nums text-ivory/90">
              {fmtSGD(result.payout)} buys like {fmtSGD(result.payoutReal20)} in 20 years
            </span>
            <span className="w-full text-sm text-ivory/75">
              At {inflation.toFixed(1)}% inflation, your {fmtSGD(result.totalSpending)} month
              costs about {fmtSGD(result.spendingIn10)} in 10 years and{" "}
              {fmtSGD(result.spendingIn20)} in 20, while a flat payout stays{" "}
              {fmtSGD(result.payout)}.
              {result.gap >= 0 && Number.isFinite(result.yearsUntilGap)
                ? ` On these assumptions the surplus lasts about ${Math.floor(result.yearsUntilGap)} years before prices catch up.`
                : ""}
            </span>
          </li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          Surviving and living well are different budgets. CPF LIFE is
          built to stop you falling — your own portfolio decides how
          much life sits on top of the floor.
        </p>
      </div>
    </section>
  );
}
