# Freedom Blueprint — Calculation Methodology

**Version: 1.0.0** (`METHODOLOGY_VERSION = "1.0.0"`, exported from
`methodology.ts` and stamped on every result object.)

This document states every assumption, formula and limitation of the
Blueprint engine (`lib/blueprint-engine/`). It is the reference the
report's assumptions page is built from. All money is in SGD.

This is arithmetic on the user's own assumptions, not advice. All
outputs are illustrative projections. Nothing here is a
recommendation to buy, sell or hold any investment product or
insurance policy.

## 1. Nominal-or-real choice

**Nominal cash flows throughout.** Expenses grow at the inflation
assumption, investment assets grow at the nominal return assumption,
and CPF balances grow at the nominal CPF growth assumption — all
compounded monthly at `(1 + annual)^(1/12) - 1`. Real returns are
derived, never assumed directly. FI targets are in today's dollars
(annual spending / withdrawal rate) and are therefore directly
comparable with today's eligible assets.

## 2. Inputs

- One person = individual mode; two people = household mode. The
  same engine serves both — individual mode is household mode with
  one person.
- Every asset, liability and income line has exactly one owner: a
  person's id or `'shared'`. Shared lines are counted once;
  per-person lines are attributed to that person only.
- `monthlyDesired` on an expense line is the TOTAL desired monthly
  figure (it includes the essential amount), following the free
  calculator's convention. `monthlyDesired` must be >=
  `monthlyEssential`.
- All assumptions are explicit inputs (`Assumptions`): inflation,
  return before/during retirement, withdrawal rate, CPF growth rate,
  property proceeds. There are no hidden constants.
- The Freedom Date needs a calendar reference. It is the explicit
  `asOf` input (`{year, month}`); the engine never reads the system
  clock, so identical inputs always give identical outputs.

## 3. Net worth and asset buckets

- Net worth = total assets − total liabilities (all asset kinds at
  current value, all liability balances).
- Investable financial assets = cash + fixed deposits + stocks/ETFs +
  bonds + unit trusts + REITs (+ 'other' assets marked liquid).
  CPF and property are never in this bucket.
- Retirement-accessible assets = investable assets + CPF eligible at
  the current age(s). Owner-occupied primary-residence equity is in
  net worth only — it is NOT investable and NOT retirement-accessible
  unless a planned property proceed is modelled (see §6).
- Net retirement-accessible assets = retirement-accessible assets −
  non-mortgage liability balances (car, personal, credit-card,
  other). The mortgage is not netted here because the home is not
  in accessible assets. FI progress (§4) is measured on the net
  figure, so borrowing to invest does not raise the score; every
  liability is still serviced month by month in the simulation.
- Investment property value is in net worth only; it enters the
  projection only as explicitly planned proceeds.
- CPF-kind asset entries ('cpf-oa' / 'cpf-sa-ra') are included in
  total assets / net worth. `Person.cpf` is the source of truth for
  CPF modelling (growth, eligibility, annuitisation); the asset
  entries must mirror it — the questionnaire writes both from the
  same input, so the same money is never counted twice.

## 4. FI target and FI progress

- FI target = annual retirement spending / withdrawal rate, computed
  twice: essential (annual essential spending) and desired (annual
  desired spending).
- FI progress = net retirement-accessible assets (above) / FI
  target, for each of the essential and desired targets. The ratio
  is uncapped in the result; the score caps its component at 100.

## 5. Passive income coverage

- Coverage = annual passive income / annual desired retirement
  spending, split three ways:
  - **Actual**: passive lines (dividends, interest, rental,
    other-passive) with reliability `'actual'`.
  - **Estimated**: the same kinds with reliability `'estimated'`.
  - **Future**: passive lines with reliability `'future'`, plus
    other-retirement income lines, plus future income changes, plus
    the annualised CPF LIFE estimate.
- The score's passive-coverage component uses the reliable part
  (actual + estimated) only — future promises do not count toward it.

## 6. Monthly projection engine

Simulation runs month by month from the plan start to the oldest
person's longevity age.

- **Growth**: investable assets grow at `returnBefore` while anyone
  is working and at `returnDuring` once everyone has retired. CPF
  balances grow at `cpfGrowthRate`.
- **Contributions while working**: employment/business income + other
  income − inflation-adjusted expenses − debt repayments, floored at
  0. A negative working cash flow contributes 0 that month rather
  than drawing down assets (MVP simplification — see §11).
- **Stated savings**: `savings.monthlySavings` and
  `savings.monthlyInvestment` are validated and reported, but the
  baseline contribution is cash-flow derived (above), so they are not
  added on top — that would double-count the same surplus. The
  Accelerator's save-more lever is the mechanism that models
  investing more than the baseline surplus (see §9).
- **Debt**: each liability accrues interest monthly
  (`balance × annualRate / 12`) and is reduced by its monthly
  repayment (capped at the amount owed). When the balance hits 0 the
  repayment stops and frees cash flow. Repayments continue on
  schedule even in months where the household cash flow is negative
  (see §11).
- **Retirement withdrawals** (once everyone has retired): expenses −
  retirement income, where retirement income is CPF LIFE (from its
  start age) + other retirement income + part-time income + passive
  income. Withdrawals draw down the investable portfolio first, then
  eligible CPF balances. If eligible assets are exhausted, the
  simulation fails at that month.
- **Income start dates** are honoured: CPF LIFE from `lifeStartAge`,
  other-retirement lines from their `startAge` (default: the owner's
  target freedom age), part-time income from retirement to its end
  age, passive lines within their age window.
- **Lump sums and property proceeds** are added to investable assets
  at the end of the month at the stated age (`atAge` is measured
  against the first person's age). Property proceeds are added only
  when `include` is true.
- **Expenses** use the desired (total) figure throughout the
  projection, before and after retirement, inflated monthly. The
  essential figure is used for the essential FI target and for
  resilience only. Expenses do not step down after the first death
  in a household (see §11).

## 7. CPF treatment (simplified MVP assumptions)

- OA and SA/RA balances grow at `cpfGrowthRate`.
- CPF is NOT investable or eligible before age 55.
- From age 55 the full OA + SA/RA balances are treated as eligible
  retirement assets. The real rules involve minimum sums (Full
  Retirement Sum and related rules) — those are NOT modelled in the
  MVP. This simplification is stated, not hidden.
- CPF LIFE is a USER-SUPPLIED monthly estimate starting at
  `lifeStartAge` (65 or 70). There is no built-in estimator and no
  CPF payout table in the engine.
- At the CPF LIFE start age the SA/RA balance is treated as
  annuitised: it leaves the asset pool and the monthly payout begins.
  Counting both the balance AND the payout would double-count the
  same money. The OA balance is unaffected and stays eligible.
- CPF LIFE payouts and part-time income stop at the person's
  longevity age.

## 8. Freedom Date and decumulation

**Definition.** The Freedom Date is the EARLIEST retirement date
(month precision) at which the full simulation — accumulation to
that date, then decumulation (withdrawals = expenses − retirement
income) to longevity — never runs out of eligible assets.

Retirement dates shift together: each person's retirement month is
their target freedom age plus a common shift in months, so partners
keep different retirement dates. The household Freedom Date is the
month the LAST person retires under that shift. The shift may be
negative (earlier than the target ages), but no one retires before
the plan start.

A freedom date must leave at least 12 months of retirement in the
projection; the search stops 12 months before the oldest longevity
age. Without this, a plan could "reach freedom" one month before
longevity by funding a single month — a meaningless date.

If no shift works within the horizon, the result is exactly
**"Not reached within current projection"** — never a fabricated
date. The result then includes the projected assets at longevity
under the baseline plan, so the gap is visible.

The result also reports the projected eligible assets at the freedom
date and the decumulation outcome (assets at longevity, and the
month assets would run out, if any). A plan that reaches its FI
target but runs out before longevity does NOT report freedom at that
date — the decumulation test is what decides.

## 9. Freedom Accelerator

Five user-adjustable levers; each is a full engine re-run on a
patched input copy. No fixed constants for lever sizes — the caller
supplies every amount.

- Higher monthly savings: an extra monthly investment while
  working, on top of the baseline cash-flow surplus.
- Lower monthly spending: a reduction spread pro-rata across
  expense lines, never below each line's essential figure (the
  maximum feasible cut is applied if the request exceeds total
  discretionary spending). The freed cash flow is invested by the
  engine.
- Different retirement age: every person's target freedom age
  shifts by the supplied years.
- Different investment return: `returnBefore` and `returnDuring`
  are both set to the supplied annual return.
- Additional monthly income: an 'other-passive' income line with
  reliability 'actual', owned by the first person, with no end date.

Each scenario reports the FI target, the projected assets at the
target age, the Freedom Date (or "Not reached…"), and the score.

## 10. Freedom Score (educational MyMoneyDecoder indicator)

Four components, each 0–100 from a documented threshold table
(linear interpolation between anchor points), weighted:

| Component | Weight | Anchors (input → score) |
|---|---|---|
| FI progress | 40% | progress 0→0, 0.25→25, 0.5→50, 0.75→75, 1→100 |
| Passive income coverage | 25% | reliable coverage 0→0, 0.25→25, 0.5→50, 0.75→75, 1→100 |
| Financial resilience | 20% | emergency months 0→0, 3→25, 6→50, 9→75, 12→100 |
| Financial trajectory | 15% | on/before target→100; not reached→0; otherwise 100×(1 − months late / months from target to longevity) |

"Reliable coverage" is (actual + estimated) annual passive income /
annual desired spending. "Emergency months" is (cash + fixed
deposits) / essential monthly spending. The total is the weighted
sum, rounded and clamped to 0–100.

This score is independent of the free Full Freedom Score's
five-dimension score. It is labelled an educational
MyMoneyDecoder indicator wherever it appears.

The score is assumption-dependent by construction: the withdrawal
rate alone moves the FI target (and therefore FI progress), and the
trajectory component is measured against the target freedom age
you choose — a later target scores higher on identical finances.
Compare scores only under the same assumptions and target age.

## 11. What is NOT modelled (limitations)

- Tax, fees, and transaction costs.
- Salary or income growth beyond the stated assumptions (income
  figures are flat in nominal terms unless a future income change
  is explicitly supplied).
- Investment returns varying by asset class (one return assumption
  before retirement, one during).
- CPF minimum-sum rules (see §7); CPF top-ups and SRS are not
  modelled.
- A working-phase cash-flow deficit does not draw down assets — it
  contributes 0 that month — and debt repayments are still assumed
  paid on schedule in such months. This flatters plans that
  overspend while working; it is a stated simplification, not a
  modelling claim. (In retirement, shortfalls do draw down assets.)
- Expenses do not change at retirement beyond inflation, and do not
  step down after the first death in a household.
- No product recommendations, no buy/sell/hold advice, and no
  "you should" directives appear anywhere in the engine.
- The engine does not use AI, the network, the system clock, or
  randomness. AI may only draft explanatory text from verified
  calculation outputs, with controls — deferred to post-MVP.

## 12. Validation and sanitisation

Invalid inputs return a list of validation errors (field path +
message) instead of silently corrected values: negative amounts,
target age before current age, longevity at or before current age,
withdrawal rate outside (0, 0.2], rates outside their ranges, CPF
LIFE start age other than 65/70 when an estimate is given, desired
spending below essential spending, unknown owners, and more.

Sanitisation is limited to safe corrections: ages are rounded to
whole years, remaining months to whole months, and asset/liability
money fields are clamped to the shared S$1 billion per-field cap
(lib/money-limits.ts) so arithmetic stays finite. Emergency months
are capped at 120 so the result always serialises. Nothing else is
silently corrected.

## 13. Version history

See CHANGELOG.md next to this file.
