// Paycheque Builder — pure logic (no React), unit-tested in tests/paycheque-builder.test.ts
// Educational illustration only. Withdrawal rate is a rule of thumb, not a promise;
// sensitivity rates are for scale only — never ranked or recommended.

export const SANITY_LIMIT = 1_000_000_000;

export interface PaychequeInputs {
  /** Monthly spending to fund (S$). Uncapped; sanity warning only above S$1bn. */
  spending: number;
  /** Guaranteed monthly floor: CPF LIFE estimate + pension/annuity (S$). */
  floor: number;
  /** Portfolio today (S$), excluding CPF RA if its payout is in the floor. */
  portfolio: number;
  /** Withdrawal rate as a fraction, e.g. 0.04. Rule of thumb, not a promise. */
  rate: number;
}

export interface PaychequeResult {
  gap: number;
  portfolioNeeded: number;
  noFloorNeeded: number;
  fundsPerMonth: number;
  /** funds − gap; positive = surplus, negative = shortfall. */
  diff: number;
  guardrailCut: number;
  guardrailCutPctOfSpending: number;
  lumpToClose: number;
  sanityWarning: boolean;
  topLever: { label: string; perMonth: number; portfolioImpact: number; note: string };
  sensitivity: { rate: number; portfolioNeeded: number }[];
}

const clean = (v: number): number => (Number.isFinite(v) && v > 0 ? v : 0);

export function computePaycheque(raw: PaychequeInputs): PaychequeResult {
  const spending = clean(raw.spending);
  const floor = clean(raw.floor);
  const portfolio = clean(raw.portfolio);
  const rate = Number.isFinite(raw.rate) && raw.rate > 0 ? raw.rate : 0;

  const gap = Math.max(spending - floor, 0);
  const portfolioNeeded = rate > 0 ? (gap * 12) / rate : 0;
  const noFloorNeeded = rate > 0 ? (spending * 12) / rate : 0;
  const fundsPerMonth = (portfolio * rate) / 12;
  const diff = fundsPerMonth - gap;
  const guardrailCut = Math.max(-diff, 0);
  const guardrailCutPctOfSpending = spending > 0 ? (guardrailCut / spending) * 100 : 0;
  const lumpToClose = Math.max(portfolioNeeded - portfolio, 0);
  const sanityWarning =
    spending > SANITY_LIMIT || floor > SANITY_LIMIT || portfolio > SANITY_LIMIT;

  const moves = [
    {
      label: "Trim spending 10%",
      perMonth: spending * 0.1,
      portfolioImpact: rate > 0 ? (spending * 0.1 * 12) / rate : 0,
      note: "frees gap every month and cuts the portfolio needed.",
    },
    {
      label: "Raise the floor by S$500/mo",
      perMonth: 500,
      portfolioImpact: rate > 0 ? (500 * 12) / rate : 0,
      note: "cuts the portfolio needed — via top-ups/deferral only if the trade-offs suit you.",
    },
    {
      label: "Earn S$500/mo part-time",
      perMonth: 500,
      portfolioImpact: rate > 0 ? (500 * 12) / rate : 0,
      note: "chosen work covers gap while you enjoy it.",
    },
  ].sort((a, b) => b.perMonth - a.perMonth);

  const sensitivity = [0.03, 0.035, 0.04, 0.045].map((r) => ({
    rate: r,
    portfolioNeeded: (gap * 12) / r,
  }));

  return {
    gap,
    portfolioNeeded,
    noFloorNeeded,
    fundsPerMonth,
    diff,
    guardrailCut,
    guardrailCutPctOfSpending,
    lumpToClose,
    sanityWarning,
    topLever: moves[0],
    sensitivity,
  };
}

export const PAYCHEQUE_DEFAULTS: PaychequeInputs = {
  spending: 8000,
  floor: 3560, // 2 × CPF Board est. FRS payout S$1,780/mo (male, 55 in 2026, Standard from 65; checked 19 Dec 2026)
  portfolio: 1_100_000,
  rate: 0.04,
};
