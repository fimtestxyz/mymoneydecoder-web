# Chart Spec — "Keep Working After Financial Independence? Why I Would — and What Changed"

- **Article slug:** `continue-working-after-financial-independence`
- **Pillar:** life-and-money
- **Style:** opinion (one chart maximum — this is the one chart)
- **Charts specified:** 1

## Why this chart earns its place

The draft's central Singapore-specific, concrete claim is that continuing to work can make deferring CPF LIFE affordable — and deferral lifts the monthly payout for life. The two figures (about S$1,780 a month from 65 vs about S$2,380 a month from 70, on the same Full Retirement Sum of S$220,400) are stated twice in the draft and in the "What I would watch next" section. A single two-bar comparison makes that trade-off visible at a glance. No other chart is needed: the 25x / S$1.5m vs S$3m figures and the 4% vs 3.7% figures are labelled illustrations / arithmetic in the draft, and charting them would duplicate the text without adding a decision.

## Chart 1 — CPF LIFE: what deferring the payout buys

- **Type:** `BarChart` (site component `components/BarChart.tsx`, pure SVG)
- **Placement:** in the "Why I hold this view" section, immediately after the paragraph on CPF LIFE deferral and before the paragraph beginning "The second is optionality."
- **Data — copied exactly from the draft and the research brief (Fact 7, CPF Board):**
  - Retirement sum: Full Retirement Sum (FRS), S$220,400, for members turning 55 in 2026
  - Plan: CPF LIFE Standard Plan, male member (CPF Board estimates)
  - Payout from age 65: about S$1,780 a month
  - Payout from age 70: about S$2,380 a month
  - Difference stated in the draft: roughly S$600 more a month, for life
  - Deferral uplift: up to 7% per year deferred, to about 35% by age 70 (CPF Board)

### BarChart JSON string prop (copy verbatim into the MDX)

The `data` prop must be a JSON **string** (next-mdx-remote v6 drops JSX expression props). Values are plain numbers, in S$ per month — no `%` suffix.

```mdx
<BarChart
  caption="CPF LIFE Standard Plan — monthly payout on the Full Retirement Sum (S$220,400)"
  data='{"series":["Monthly payout (S$ per month)"],"groups":[{"label":"From age 65","values":[1780]},{"label":"From age 70","values":[2380]}]}'
  unit=""
  note="CPF Board estimates for a male member on the Standard Plan, for members turning 55 in 2026. Payouts can start any time from 65 to 70; each year of deferral adds up to 7%, to about 35% by 70. Deferring means five years without that payout, so it only works if the gap years are covered — this is not a default. Standard Plan payouts are steady and, in the CPF Board's own words, “do not protect you from inflation”. Source: CPF Board — What is the CPF retirement sum? and Should you defer your CPF LIFE payouts?"
/>
```

### Implementation note — read before publishing (known BarChart defect)

`components/BarChart.tsx` defaults `unit` to `"%"` and has **no `prefix` prop** (see the live-site defect on the emergency-fund article, where a dollar chart rendered as "9699%"). This spec therefore sets `unit=""` explicitly and puts the currency in the series label and caption, so the bars render as plain `1780` / `2380` with "S$ per month" in the legend — never `1780%`. Do **not** omit `unit=""`. The cleaner long-term fix (a `prefix="$"` prop on BarChart, used as `prefix="$" unit=""`) is out of scope for this pipeline run; if it lands first, this chart may use it instead, with the same values.

### Caption (as rendered)

> CPF LIFE Standard Plan — monthly payout on the Full Retirement Sum (S$220,400)

### Note (as rendered under the chart)

> CPF Board estimates for a male member on the Standard Plan, for members turning 55 in 2026. Payouts can start any time from 65 to 70; each year of deferral adds up to 7%, to about 35% by 70. Deferring means five years without that payout, so it only works if the gap years are covered — this is not a default. Standard Plan payouts are steady and, in the CPF Board's own words, "do not protect you from inflation". Source: CPF Board — What is the CPF retirement sum? and Should you defer your CPF LIFE payouts?

### "Illustrative" labelling

These numbers are **not** labelled "illustrative": they are CPF Board estimates, named and sourced in the draft, the brief and the note above. The draft's illustrative figures (25x rule: S$60,000 → ~S$1.5m, S$120,000 → ~S$3m; 3.7% vs 4% → ~S$1.62m vs S$1.5m) are **not** charted, so no "illustrative" note is required for this chart. The word "about" is kept in the caption context because the CPF Board figures are estimates ("about S$1,780" / "about S$2,380" in the draft).

## Verification against draft and brief

| Value | Draft | Brief (Fact 7) | Chart |
| --- | --- | --- | --- |
| FRS amount | S$220,400 | S$220,400 | Caption |
| Payout from 65 | about S$1,780 / month | about S$1,780 / month | 1780 |
| Payout from 70 | about S$2,380 / month | about S$2,380 / month | 2380 |
| Difference | roughly S$600 more / month, for life | — (arithmetic from the two figures) | Implied by the two bars; not a third bar |
| Deferral uplift | up to 7% / year, about 35% by 70 | up to 7% / year, about 35% by 70 | Note |

No other figure from the draft is charted. No invented statistic, no UNVERIFIED brief item (Bengen 4.7%, Morningstar 3.9%, any Singapore safe-withdrawal rate, healthcare costs, prevalence of "one more year") appears in this chart.

## Charts deliberately not made

- **25x rule (S$1.5m vs S$3m):** an arithmetic illustration, already clear in one sentence; a chart would present an illustration as if it were data.
- **4% vs 3.7% safe withdrawal rate:** two US research estimates from different years and methods (Bengen 1994 backtest vs Morningstar 2024 forward-looking, 90% success); charting them side by side would imply a like-for-like comparison the draft does not make.
- **CPF LIFE BRS / FRS / ERS table (S$950 / S$1,780 / S$3,440):** already a table in the draft; duplicating it as a chart adds nothing, and the opinion style allows one chart only.
