# Freedom Score v2 — formulas, assumptions and limitations

Engine: `lib/freedom-score-v2.ts` · entry point: `calculateFreedomScoreV2(inputs)` ·
assumption constants: `config/freedom-assumptions.ts` (withdrawal rates, weights,
resilience target, accumulation reference rate, scenario labels).

All figures are in today's dollars (S$) unless stated otherwise. No intermediate
rounding anywhere: component scores are returned unrounded (clamped 0–100) and
only the overall score is rounded to the nearest integer. Display rounding
(nearest dollar) is a UI concern, not the engine's.

## 0. Missing vs zero

Every optional numeric input is `number | null`. `null` = not provided
(missing); `0` = provided as zero. The engine never auto-zeroes a skipped
optional input. Every input is in one of three states, never converted
into another: **PROVIDED** (a figure was entered, including an explicit
zero), **MISSING** (not provided — the field was left blank) and
**NOT APPLICABLE** (the figure does not apply to this person — only
accumulation at zero income uses this state). A dimension that cannot be calculated is marked
`provisional` (or `not-applicable`) with the missing inputs listed; its
weight is never redistributed and it contributes 0 to the overall score,
which is then flagged `provisional`. A provisional overall is therefore a
floor: it can only rise as the user completes their inputs.

## 1. Asset classification

```
liquidAssets        = cash + savings + fixedDeposits + otherLiquidDeposits
listedInvestments   = sgStocks + overseasStocks + etfs + reits + bonds
                    + unitTrusts + otherMarketableSecurities   (current market value)
accessibleInvestableAssets = liquidAssets + listedInvestments
```

Each sum is `null` when none of its components was provided (a provided 0
counts). Owner-occupied equity is excluded from accessible capital by
default; investment property equity is shown separately.

## 2. CPF

```
cpfTotal = oa + sa + ra + ma        (null when none provided)
```

CPF is shown separately and is **never** part of accessible capital, so it
is never treated as withdrawable early-retirement capital. CPF LIFE is a
future recurring income stream: `lifeAnnualPayout = lifeMonthlyPayout × 12`,
counted only from `lifeCommencementAge`, and only in the projected-freedom-age
simulation (see §9). Balances and the payout are never counted twice.

## 3. Property

Per property:

```
propertyEquity   = marketValue − mortgageOutstanding
                   (when the mortgage is missing, equity = marketValue;
                    when the market value is missing, equity is null —
                    even if a mortgage was entered)
annualNetRental  = (monthlyGrossRent − monthlyOperatingExpenses) × 12
netSaleProceeds  = salePrice − mortgageOutstanding − transactionCosts
```

Operating expenses = expenses + maintenance + property tax + other
operating costs. Mortgage payments (principal **and** interest) are **not**
deducted from rental income: the mortgage is already reflected in
property equity, so deducting principal again would double-count. They
are **not** automatically added to monthly debt payments either — the
engine never derives `monthlyDebtPayments` from a property's
`monthlyMortgagePayment`, so the mortgage shows in the debt-obligation
ratio only when the same amount is re-entered as `monthlyDebtPayments`.
`netSaleProceeds` is modelled only in the projected freedom age, at the
planned sale age (see §9).

## 4. Sustainable passive income

```
sustainablePassiveIncome = bankInterest + bondInterest
    + sustainableDividends + sustainableReitDistributions
    + netRentalIncome + otherRecurringPassiveIncome
```

Return of capital is tracked separately (`returnOfCapital`) and **excluded**.
Gross distributions (`grossDistributions`) are tracked separately and never
added. All user-entered income figures are self-reported — the result
labels them `selfReported: true`, never "verified".

## 5. Freedom Number

```
freedomNumber = annualRetirementExpenses / withdrawalRate
```

Withdrawal rate chosen from 2.5% / 3% / 3.5% / 4%, default 4%. The rate is
returned alongside the result with `withdrawalRateIsAssumption: true`.
Passive income is deliberately **not** netted out of the Freedom Number:
it is recognised in the passive-income and flexibility dimensions instead,
so each dimension stays independently readable.

## 6. Net worth

```
totalNetWorth = accessibleInvestableAssets + cpfAssets + propertyEquity
              + otherAssets − otherLiabilities
```

All five components are returned separately. Missing components count as 0
in the total, and the result reports `complete: false` with
`missingComponents` listed — the total is then a lower bound, not a
pretence of completeness. Mortgage liabilities are never double-counted:
property equity is already net of each mortgage, and the mortgage is not
also subtracted as a separate liability.

## 7. The five Freedom Score dimensions (weights 35 / 25 / 20 / 10 / 10)

Each dimension's maximum contribution to the total is its weight × 100
points: Financial Progress 35, Passive Income 25, Resilience 20,
Accumulation 10, Flexibility 10.

```
financialProgress = MIN(accessibleInvestableAssets / freedomNumber × 100, 100)
passiveIncome     = MIN(lifestyleCoverage × 100, 100)
                    lifestyleCoverage  = sustainablePassiveIncome / annualRetirementExpenses
                    essentialCoverage  = sustainablePassiveIncome / annualEssentialExpenses (also returned)
resilience        = MIN(emergencyFundMonths / 12 × 100, 100)
                    emergencyFundMonths = liquidAssets / (annualEssentialExpenses / 12)
                    — liquid assets only, never stocks or CPF.
accumulation      = MIN(MAX(savingsRate, 0) / 0.50 × 100, 100)
                    savingsRate = (annualIncomeAfterTax − annualCurrentExpenses)
                                  / annualIncomeAfterTax
flexibility       = MIN(MAX((sustainablePassiveIncome + selectedScenarioIncome)
                        / annualRetirementExpenses, 0) × 100, 100)
```

- **Zero passive income** with expenses provided scores 0 and is complete
  (zero is data, not missing). Missing expense inputs → provisional.
- **Zero annual income**: the accumulation dimension is `not-applicable`
  with reason "financially independent / retired" — never auto-zeroed,
  and its 10% weight is never redistributed (see §0).
- **Debt-obligation indicator** (returned with resilience):
  `monthlyDebtPayments / monthlyRecurringHouseholdIncome`, where
  `monthlyRecurringHouseholdIncome = (annualIncomeAfterTax +
  sustainablePassiveIncome) / 12`. Null with a reason when inputs are
  missing or income is zero.
- Flexibility is a coverage ratio, **never** described as a probability of
  success. All five scenarios (full-time, part-time, self-employment,
  career break, complete retirement) are returned, each with its own
  expected recurring income:
  `scenarioCashFlow = scenarioRecurringIncome + sustainablePassiveIncome
  − annualRetirementExpenses`, plus `essentialCovered` and
  `lifestyleCovered` flags (whether passive + scenario income covers
  essential / retirement expenses).

```
overall = ROUND( Σ dimensionScore × weight )   // missing dimensions contribute 0
```

**Definitive vs provisional.** `score.definitive` is true only when every
required dimension is complete. Financial Progress, Passive Income and
Resilience are always required. Accumulation is required when annual
income is provided and above zero; when income is exactly zero it is
NOT APPLICABLE and does not block a definitive score (its 10% weight is
still not redistributed, so such a score caps at 90); when income is
missing, accumulation is required-but-missing and blocks. Flexibility is
required only when scenario income for the selected scenario was
provided, otherwise it is supplementary and does not block a definitive
score. `score.provisional` is exactly the negation of
`score.definitive` (2026-12-12 flagged-items pass): a score is never
both provisional and definitive, even while a supplementary dimension
is still incomplete or not applicable — those are listed separately. The UI must never present a partial
weighted score as final, and must show which dimensions are complete /
incomplete / not applicable and what is missing for a definitive score.

## 8. Score bands

| Score | Band |
|---|---|
| 0–19 | Early Financial Journey |
| 20–39 | Building Financial Foundations |
| 40–59 | Growing Financial Freedom |
| 60–79 | Approaching Financial Independence |
| 80–99 | Financially Strong |
| 100 | Financial Independence Indicators Achieved |

Wording is deliberately cautious: a score of 100 is "indicators achieved",
never "you can safely retire". A score describes a position under the
user's own assumptions, not a guarantee.

## 9. Projected Freedom Age (method — a documented choice)

The spec left the projection method open. Chosen method: year-by-year
simulation in today's dollars, from the current age to the longevity age
minus one (capped at 100) — the longevity age itself is never tested:

```
portfolio(age+1) = portfolio(age) × (1 + realReturn) + netInvestment(age)
portfolio(currentAge) = accessibleInvestableAssets
netInvestment(age) = annualIncomeAfterTax + sustainablePassiveIncome
    + CPF LIFE annual payout (only from its commencement age)
    − annualCurrentExpenses (falling back to annualRetirementExpenses)
```

Planned property sales add `netSaleProceeds` at the planned age, and that
property's net rental stops from that age (the property is sold). The
first age at which `portfolio ≥ freedomNumber` is the projected age;
already covered today → the current age. The Freedom Number here is the
fixed multiple from §5 — it does not shrink with age (unlike the v1
present-value number).

**Monthly surplus vs monthly investment contribution.** The surplus is
`monthlySurplus = (annualIncomeAfterTax − annualCurrentExpenses) / 12`
— what the user *could* invest. The contribution
(`monthlyInvestmentContribution`, optional, `number | null`) is what the
user actually invests each month. When a contribution is provided, the
simulation invests exactly that amount each year (plus CPF LIFE from
its commencement age); the surplus is never substituted. When no
contribution is provided, the simulation falls back to the derived
annual net investment (income + passive − current expenses). A missing
contribution is not a zero contribution: a provided zero means investing
nothing, and the gap never closes on new money alone. The engine
compares the two as `contributionMismatch` with statuses `match`,
`investing-more-than-surplus` (the extra may come from savings, passive
income or other sources not entered here), `part-of-surplus-not-invested`,
`not-comparable` (income or expenses missing) and `not-provided`, each
with a monthly difference and a plain explanation; the UI shows the
explanation inline where the contribution is entered. The savings rate
is `(annualIncomeAfterTax − annualCurrentExpenses) / annualIncomeAfterTax`
— shown on its own in the results, never as the FI status (see §11).

When the inputs cannot support a credible projection the result is
`status: "not-projected"`, `age: null`, with a reason — never an invented
number. That happens when: retirement expenses are missing (no Freedom
Number), no accessible capital was provided, no real-return assumption
was provided, the annual amount invested is not positive and no sale
proceeds are planned, or the plan never reaches the number by the
longevity age minus one. When starting capital is missing, the reason is
the exact message: `Unable to calculate projected Freedom Age — please
provide current accessible investable assets`. The assumptions used are returned
alongside the result (`projectedFreedomAge.assumptions`) so the UI can
show them.

Note: the projection needs `realReturnBeforeFreedom` (a real, i.e.
inflation-adjusted, annual return). If the UI collects nominal return and
inflation instead, it must convert before calling the engine.

## 10. Validation

`validateFreedomScoreV2Inputs(inputs)` returns a list of problems (empty =
valid); `calculateFreedomScoreV2` throws `FreedomScoreV2ValidationError`
(with an `.errors` array) on invalid input. Rejected: negative money
values, non-finite numbers, non-positive or out-of-range ages
(current 18–100, target after current and ≤ 100, longevity after target
and ≤ 100), withdrawal rates outside 2.5/3/3.5/4%, real returns outside
−10%…25%, CPF LIFE commencement outside 55–100, sale ages not after the
current age, unknown scenario ids. Missing optional fields (`null`) are
not validation errors.

## 11. Current Freedom Status (FI status) — from assets only

```
freedomRatio = accessibleInvestableAssets / freedomNumber
```

| Freedom Ratio | Status |
|---|---|
| ≥ 1 | Financial Independence Achieved |
| ≥ 0.5 and < 1 | Approaching Financial Independence |
| < 0.5 (including an explicit zero asset balance) | Building Towards Financial Independence |
| assets or retirement expenses missing | Insufficient Information |

The Approaching threshold is `FI_APPROACHING_THRESHOLD = 0.5`: half the
Freedom Number is a meaningful, commonly used milestone — the user has
funded half of retirement spending from assets — while the remaining gap
is still material. The status is assessed from accessible assets against
the Freedom Number **only** — never from the savings rate, the surplus,
or how fast the user accumulates. A high savings rate or a large surplus
alone never classifies anyone as independent, and missing assets never
classify anyone as unprepared: missing is never treated as zero, so a
missing balance can never produce Building. Each status carries a
`reason` explaining why it was assigned; Achieved is always worded as
subject to the assumptions entered, never as a guarantee. The Freedom
Gap is `freedomNumber − accessibleInvestableAssets`; when assets are
missing it is not calculable — never shown as the full Freedom Number.

When income and expenses are provided but no accessible assets were,
the engine also returns `flow.assetsMissingMessage`: the surplus shows
the ability to accumulate assets, the annual surplus figure, and a
prompt to provide cash and investments before any FI assessment. The UI
shows that message on the results page.

## 12. UI notes (Phase 3 — wizard, results, methodology page)

- **Real return.** The wizard collects a nominal return and an
  inflation assumption (the pair users recognise) and converts before
  calling the engine: `realReturn = (1 + nominal) / (1 + inflation) − 1`.
  The converted real return is shown live on Step 6 and on the results
  page, and the conversion is documented on
  `/freedom-score-methodology`.
- **Rental income** comes from the property step only (net rental =
  gross rent − operating expenses). There is no separate rental field
  on the income step, so rent is never double-counted.
- **Current spending** keeps the v1 illustrative starting value
  (S$8,000 a month, editable) so the spending step shows a figure to
  react to. All other money fields start empty (not provided).
  Retirement and essential spending start empty, with a "Use current
  spending" quick-fill.
- **Spouse recurring income** (Step 2) is household context only; it
  does not enter the score. Step 6's "Fill in typical values" offers
  it as the starting value for the career-break and complete-retirement
  scenario incomes (empty fields only).
- **Scenario defaults.** "Fill in typical values" fills empty scenario
  fields only: full-time and self-employment from annual income,
  part-time at half of it, career break and complete retirement from
  spouse income (or S$0). Every figure stays editable.
- **Missing-input labels.** The engine's missing-input strings are
  shown to the user through a human-readable mapping in
  `components/FreedomCalculator.tsx` (`humanizeMissing`); the raw
  engine strings are never shown on screen.
- **Monthly investment contribution.** Step 3 collects what the user
  actually invests each month, as a separate figure from the monthly
  surplus (income less spending), with a live surplus figure and the
  engine's mismatch explanation shown inline when the two differ. A
  contribution above the surplus is not blocked — the engine treats
  investing more than the surplus as a valid, explainable state — but
  it is always surfaced, never silently accepted. Only a negative
  figure is rejected (the field clamps to zero). The contribution is
  passed to the engine as `monthlyInvestmentContribution`; when left
  blank the projection uses the derived surplus instead.
- **Results page — the nine items.** Shown separately, each as its own
  clearly labelled item: (1) Current Freedom Status (label + reason,
  from assets only), (2) Freedom Score (labelled provisional when not
  definitive — a partial weighted score is never presented as final),
  (3) Assessment Completeness (per-dimension complete / incomplete /
  not applicable, and what is missing for a definitive score),
  (4) Freedom Number, (5) Current Accessible Investable Assets,
  (6) Freedom Gap (not calculable when assets are missing — never the
  full Freedom Number), (7) Sustainable Passive Income Coverage,
  (8) Savings Rate (surplus ÷ income, shown separately from FI
  status), (9) Projected Freedom Age (or the exact "Unable to
  calculate projected Freedom Age — please provide current accessible
  investable assets" message when starting capital is missing). For
  every incomplete metric the page shows what information is missing
  and the action to provide it. When assets are missing but
  surplus/expenses are entered, the engine's `assetsMissingMessage`
  is shown.
- **Homepage hero.** The hero only asks three questions, so it never
  asks about assets: its score is always provisional (labelled
  provisional, not comparable, not final), its FI status is always
  Insufficient Information, and its projected Freedom Age is always
  uncalculable — the card shows the exact "Unable to calculate"
  message and never a projected age number. The hero explainer says
  this plainly and links to the full calculator.
- **Example figures.** Step 1's "Fill in example figures" (and
  `?demo=scenario-c`) loads the engine's Scenario C inputs, which
  score 94 (Financially Strong) with a projected Freedom Age of 51.
  They are labelled as example figures everywhere they appear.
  `?demo=scenario-a` loads the calc-fix Scenario A inputs instead
  (S$28,000 a month income, S$14,000 a month spending, no assets
  provided) — for the headless checks.
- **Analytics.** Event names are unchanged from v1
  (`freedom_calculator_start`, `step_completed`,
  `freedom_score_generated`); `calculator_version` is now "2.0" so v2
  completions are distinguishable from the v1 methodology in GA4. No
  exact financial amounts are sent — only the bucketed params the
  existing `trackFreedomCalculatorCompleted` already sends. A missing
  Freedom Number never counts as a completion (the success-only gate
  drops it).
- **Blueprint carry-forward.** The v2 wizard maps onto the v1 payload
  shape with documented lossy steps (listed in the component): the
  7-way listed-investment split is summed back into one lump, CPF
  OA/SA/RA/MA are summed into the lump, property values map by type,
  mortgages are summed, and monthly debt payments do not carry.
  `freeResults.freedomNumber` is 0 when the Freedom Number was not
  calculable; the Blueprint only displays the score and projected age
  from it.

## 13. Limitations (what the engine does not do)

- It does not model tax, changing income streams over time (other than
  CPF LIFE commencement and planned property sales), estate planning, or
  market volatility — the projection is a single deterministic path at
  the user's assumed real return.
- The Freedom Number is the simple expenses ÷ withdrawal-rate multiple;
  it does not shrink as the freedom age rises and does not net off
  passive income (see §5).
- The projection's annual net investment is held constant in real terms
  (it does not grow with salary) and is floored by the portfolio at 0.
- All income figures are self-reported; the engine cannot verify them.
- The overall score with missing dimensions is a partial (floor) score,
  not a like-for-like comparison with a complete score — the UI must
  show the provisional flag and the missing inputs.
