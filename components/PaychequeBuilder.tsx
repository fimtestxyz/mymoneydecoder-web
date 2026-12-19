"use client";

import { useMemo, useState } from "react";
import MoneyInput from "@/components/MoneyInput";
import {
  computePaycheque,
  PAYCHEQUE_DEFAULTS,
} from "@/lib/paycheque-builder";

/**
 * Paycheque Builder — "Your Portfolio Doesn't Pay Your Whole Retirement.
 * It Pays the Gap." Count the guaranteed floor (CPF LIFE estimate +
 * pension/annuity, reader's own figures), size the portfolio only for
 * the gap, and pre-decide a guardrail cut.
 *
 * Maths in lib/paycheque-builder.ts (unit-tested). Monthly inputs are
 * uncapped — sliders are shortcuts only, S$1bn sanity warning only.
 * Withdrawal rate is a rule of thumb, not a promise; sensitivity rates
 * are for scale only, never ranked or recommended. Figures stay on the
 * device; no analytics payload carries typed values.
 */

const fmtSgd = (n: number): string =>
  `S$${Math.round(n).toLocaleString("en-SG")}`;

function MoneyField({
  id,
  label,
  hint,
  value,
  sliderMax,
  sliderStep,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: number;
  sliderMax: number;
  sliderStep: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold leading-tight text-navy">
        {label}{" "}
        <span className="font-normal text-slate/80">{hint}</span>
      </label>
      <div className="relative mt-2">
        <MoneyInput
          id={id}
          value={value}
          onChange={onChange}
          ariaLabel={label}
          min={0}
        />
      </div>
      <input
        type="range"
        aria-label={`${label} slider (shortcut only — type any amount above)`}
        className="fire-slider mt-2 w-full"
        min={0}
        max={sliderMax}
        step={sliderStep}
        value={Math.min(value, sliderMax)}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export default function PaychequeBuilder({
  articleSlug,
}: {
  articleSlug?: string;
}) {
  const [spending, setSpending] = useState(PAYCHEQUE_DEFAULTS.spending);
  const [floor, setFloor] = useState(PAYCHEQUE_DEFAULTS.floor);
  const [portfolio, setPortfolio] = useState(PAYCHEQUE_DEFAULTS.portfolio);
  const [ratePct, setRatePct] = useState(PAYCHEQUE_DEFAULTS.rate * 100);

  const r = useMemo(
    () =>
      computePaycheque({
        spending,
        floor,
        portfolio,
        rate: ratePct / 100,
      }),
    [spending, floor, portfolio, ratePct],
  );

  const floorShare =
    spending > 0 ? Math.min(floor, spending) / spending : 0;
  const gapShare = spending > 0 ? r.gap / spending : 0;

  const actions: string[] =
    r.guardrailCut > 0
      ? [
          `Set the guardrail now: trim ${fmtSgd(r.guardrailCut)}/mo (${r.guardrailCutPctOfSpending.toFixed(1)}% of spending) from flexible items if markets fall early.`,
          `Or cover it with chosen work: ${fmtSgd(r.guardrailCut)}/mo part-time closes the same gap.`,
          `Or raise the floor by ${fmtSgd(r.guardrailCut)}/mo (CPF top-up/deferral or annuity — check irreversibility and bridge years first).`,
          `Or save the difference: ${fmtSgd(r.lumpToClose)} more portfolio at this rule of thumb.`,
        ]
      : [
          `Protect the headroom: pre-agree a ${fmtSgd(Math.max(r.diff, spending * 0.05))}/mo flexible trim for an early market fall, so the plan never forces selling in a panic.`,
          "Check the floor shape: Standard payouts do not rise with inflation; Escalating grows 2%/yr from a lower start (CPF Board).",
          `Use surplus deliberately: earlier freedom, family help, or a larger health/legacy buffer — priced at ${fmtSgd(r.diff)}/mo of headroom.`,
        ];

  return (
    <section
      id="paycheque-builder"
      data-article-slug={articleSlug}
      className="overflow-hidden rounded-2xl border border-sage bg-white shadow-sm"
    >
      <div className="bg-navy px-6 py-5 text-ivory sm:px-8">
        <h3 className="font-display text-2xl font-extrabold text-ivory">
          Paycheque Builder
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-ivory/80">
          Count the floor. Fund the gap. Your figures stay on this device —
          nothing is sent anywhere.
        </p>
      </div>

      <div className="px-6 py-6 sm:px-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <MoneyField
            id="paycheque-spending"
            label="Monthly spending (S$)"
            hint="the month you want to fund"
            value={spending}
            sliderMax={30000}
            sliderStep={100}
            onChange={setSpending}
          />
          <MoneyField
            id="paycheque-floor"
            label="Guaranteed monthly floor (S$)"
            hint="CPF LIFE estimate + pension/annuity, your figures"
            value={floor}
            sliderMax={15000}
            sliderStep={20}
            onChange={setFloor}
          />
          <MoneyField
            id="paycheque-portfolio"
            label="Portfolio today (S$)"
            hint="exclude CPF RA if its payout is in your floor"
            value={portfolio}
            sliderMax={4000000}
            sliderStep={10000}
            onChange={setPortfolio}
          />
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="paycheque-rate"
                className="text-sm font-bold leading-tight text-navy"
              >
                Withdrawal rate{" "}
                <span className="font-normal text-slate/80">
                  rule of thumb, not a promise
                </span>
              </label>
              <span className="text-sm font-bold text-navy">
                {ratePct.toFixed(1)}%
              </span>
            </div>
            <input
              id="paycheque-rate"
              type="range"
              className="fire-slider mt-2 w-full"
              min={2}
              max={6}
              step={0.1}
              value={ratePct}
              onChange={(e) => setRatePct(Number(e.target.value))}
            />
          </div>
        </div>

        {r.sanityWarning && (
          <p className="mt-3 text-sm font-semibold text-orange-800">
            Sanity check: an input is above S$1 billion — check for an extra
            zero. Figures still shown as entered.
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed text-slate/80">
          Sliders are shortcuts only — type any amount. Monthly inputs are
          uncapped (S$1bn sanity check only).
        </p>

        <div className="mt-6 rounded-2xl bg-navy px-6 py-5 text-ivory">
          <p className="text-sm font-bold uppercase tracking-wide text-ivory/70">
            Top lever
          </p>
          <p className="font-display text-2xl font-extrabold">
            {r.topLever.label} — {fmtSgd(r.topLever.perMonth)}/mo
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ivory/80">
            Biggest single lever at your inputs: it {r.topLever.note} Portfolio
            needed impact ≈ {fmtSgd(r.topLever.portfolioImpact)} at this rate.
          </p>
        </div>

        <h4 className="mt-6 text-sm font-bold text-navy">Your paycheque</h4>
        <div
          className="mt-2 flex h-6 overflow-hidden rounded-lg"
          role="img"
          aria-label={`Floor covers ${(floorShare * 100).toFixed(0)}% of spending; gap is ${(gapShare * 100).toFixed(0)}%`}
        >
          <div
            className="bg-emerald"
            style={{ width: `${floorShare * 100}%` }}
          />
          <div className="bg-gold" style={{ width: `${gapShare * 100}%` }} />
        </div>
        <table className="mt-3 w-full text-sm">
          <tbody>
            <tr className="border-b border-sage/60">
              <td className="py-2 text-slate">Guaranteed floor</td>
              <td className="py-2 text-right font-bold text-navy">
                {fmtSgd(floor)}/mo
              </td>
            </tr>
            <tr className="border-b border-sage/60">
              <td className="py-2 text-slate">
                Gap your portfolio must fund
              </td>
              <td className="py-2 text-right font-bold text-navy">
                {fmtSgd(r.gap)}/mo
              </td>
            </tr>
            <tr className="border-b border-sage/60">
              <td className="py-2 text-slate">
                Your portfolio funds (at chosen rate)
              </td>
              <td className="py-2 text-right font-bold text-navy">
                {fmtSgd(r.fundsPerMonth)}/mo
              </td>
            </tr>
            <tr>
              <td className="py-2 font-bold text-navy">Surplus / shortfall</td>
              <td className="py-2 text-right font-bold text-navy">
                {r.diff >= 0 ? "+" : "−"}
                {fmtSgd(Math.abs(r.diff))}/mo{" "}
                {r.diff >= 0 ? "surplus" : "shortfall"}
              </td>
            </tr>
          </tbody>
        </table>

        <p className="mt-3 text-sm leading-relaxed text-slate">
          Portfolio needed for the gap at {ratePct.toFixed(1)}%:{" "}
          <strong className="text-navy">{fmtSgd(r.portfolioNeeded)}</strong>{" "}
          (you have {fmtSgd(portfolio)}). Funding the whole month with no
          floor would need {fmtSgd(r.noFloorNeeded)} at the same rule of
          thumb.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          {r.gap === 0
            ? "Your floor covers the whole month — the portfolio gap is S$0. Keep the surplus for inflation, health and choices."
            : r.guardrailCut > 0
              ? `Guardrail cut to close the shortfall: ${fmtSgd(r.guardrailCut)}/mo (${r.guardrailCutPctOfSpending.toFixed(1)}% of spending) — decide now which flexible spending that is.`
              : `No guardrail cut needed at these inputs — you have ${fmtSgd(r.diff)}/mo of headroom. A pre-agreed trim still protects the plan if markets fall early.`}
        </p>

        <h4 className="mt-6 text-sm font-bold text-navy">
          Ranked next actions
        </h4>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate">
          {actions.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ol>

        <h4 className="mt-6 text-sm font-bold text-navy">
          Rate sensitivity — for scale only
        </h4>
        <p className="mt-1 text-xs leading-relaxed text-slate/80">
          Illustrative portfolio needed for the same gap at different
          withdrawal rates. No rate here is recommended, ranked or promised; a
          higher rate simply assumes more from the same portfolio.
        </p>
        <table className="mt-2 w-full text-sm">
          <tbody>
            {r.sensitivity.map((s) => (
              <tr key={s.rate} className="border-b border-sage/60">
                <td className="py-2 text-slate">
                  {(s.rate * 100).toFixed(1)}%
                </td>
                <td className="py-2 text-right font-bold text-navy">
                  {fmtSgd(s.portfolioNeeded)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 text-xs leading-relaxed text-slate/80">
          Educational only — not personalised advice. Default floor
          S$3,560/mo = two × CPF Board estimated FRS payout S$1,780/mo (male
          member turning 55 in 2026, Standard Plan from 65, checked 19 Dec
          2026); your payout will differ. If CPF LIFE is in your floor, do
          not also count the Retirement Account funding it as portfolio.
        </p>
      </div>
    </section>
  );
}
