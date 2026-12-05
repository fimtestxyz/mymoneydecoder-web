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
optional input. A dimension that cannot be calculated is marked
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
annualNetRental  = (monthlyGrossRent − monthlyOperatingExpenses) × 12
netSaleProceeds  = salePrice − mortgageOutstanding − transactionCosts
```

Operating expenses = expenses + maintenance + property tax + other
operating costs. Mortgage payments (principal **and** interest) are **not**
deducted from rental income: the mortgage is already reflected in
property equity and in monthly debt payments, so deducting principal again
would double-count. `netSaleProceeds` is modelled only in the projected
freedom age, at the planned sale age (see §9).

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
(capped at 100):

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

When the inputs cannot support a credible projection the result is
`status: "not-projected"`, `age: null`, with a reason — never an invented
number. That happens when: retirement expenses are missing (no Freedom
Number), no accessible capital was provided, no real-return assumption
was provided, or the plan never reaches the number (no positive net
investment and no sale proceeds). The assumptions used are returned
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

## 11. Limitations (what the engine does not do)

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
