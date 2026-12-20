/**
 * Property loan vs investing example maths for
 * "Pay Off Your Property Loan or Invest the Extra Cash?".
 *
 * Simplified lump-sum comparison, labelled in the UI:
 * prepaying S$X of a loan at rate L for Y years avoids debt
 * worth X x (1+L)^Y at the end; investing it at return R is
 * worth X x (1+R)^Y. Break-even (before risk, fees and tax)
 * is therefore R = L. Monthly instalment changes, lock-in
 * penalties, fees, taxes and CPF accrued interest are NOT
 * modelled. Rates checked Dec 2026: HDB concessionary 2.6%
 * (Q4 2026 and Q1 2027, CPF OA + 0.1%), best indicative bank
 * packages around 1.6% floating / 1.8% fixed (broker
 * listings, mid-Dec 2026; many published packages higher),
 * CPF OA 2.5%, SSB SBJAN27 2.22% 10-year average. The 5%
 * investment return is an example assumption, not a forecast
 * or guarantee.
 */

export type LoanVsInvestInputs = {
  /** Extra cash available as a lump sum, in S$. */
  amount: number;
  /** Property loan interest rate, percent a year. */
  loanRatePct: number;
  /** Assumed investment return, percent a year. */
  investReturnPct: number;
  years: number;
};

export function loanVsInvestOutcome(inputs: LoanVsInvestInputs) {
  const amount = Math.max(0, inputs.amount);
  const years = Math.max(0, inputs.years);
  const prepayValue =
    amount * Math.pow(1 + inputs.loanRatePct / 100, years);
  const investValue =
    amount * Math.pow(1 + inputs.investReturnPct / 100, years);
  return {
    prepayValue,
    interestSaved: prepayValue - amount,
    investValue,
    investGain: investValue - amount,
    /** Positive: investing ahead in this example. Negative: prepaying ahead. */
    difference: investValue - prepayValue,
    /** Return needed just to match prepaying, before risk/fees/tax. */
    breakEvenPct: inputs.loanRatePct,
  };
}
