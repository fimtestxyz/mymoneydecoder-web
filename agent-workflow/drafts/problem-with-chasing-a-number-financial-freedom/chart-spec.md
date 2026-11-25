# Chart Spec — "The Problem With Chasing a Number for Financial Freedom"

- Article slug: `problem-with-chasing-a-number-financial-freedom`
- Pillar: `fire-and-freedom`
- Style: `opinion` (one chart maximum; this draft needs exactly one)
- Charts specified: 1

## Chart 1 — The same S$60,000 a year, five numbers

### Purpose
Show the draft's central arithmetic point in one glance: the same annual
spending produces a very different "number" once the horizon lengthens,
because the starting withdrawal rate falls. This is the visual evidence
for the section "The number hides the horizon". It must not be read as a
new target — the draft explicitly warns that S$2.07 million is not the
new correct number.

### Caption (exact, as in the draft)
> The same S$60,000 a year, five numbers

### Note (exact, as in the draft)
> Illustrative arithmetic — not market data. Values in S$ thousands.

### Data — exact BarChart JSON string prop from the draft (copy verbatim)
The draft uses a JSON **string** prop (next-mdx-remote v6 drops JSX
expression props). The data below must match the draft character for
character; do not re-round or re-derive it.

```json
{"series":["Portfolio (S$ thousands)"],"groups":[{"label":"4.0% · 30 yrs","values":[1500]},{"label":"3.9% · 30 yrs","values":[1538]},{"label":"3.5% · 35 yrs","values":[1714]},{"label":"3.3% · 40 yrs","values":[1818]},{"label":"2.9% · 50 yrs","values":[2069]}]}
```

Draft usage (for the builder):

```jsx
<BarChart
  caption="The same S$60,000 a year, five numbers"
  data='{"series":["Portfolio (S$ thousands)"],"groups":[{"label":"4.0% · 30 yrs","values":[1500]},{"label":"3.9% · 30 yrs","values":[1538]},{"label":"3.5% · 35 yrs","values":[1714]},{"label":"3.3% · 40 yrs","values":[1818]},{"label":"2.9% · 50 yrs","values":[2069]}]}'
  unit=""
  note="Illustrative arithmetic — not market data. Values in S$ thousands."
/>
```

### Data table — same values in full dollars

| Starting withdrawal rate | Horizon | Portfolio needed for S$60,000/year |
|---|---:|---:|
| 4.0% (Bengen, 30 years) | 30 yrs | S$1,500,000 |
| 3.9% (Morningstar 2025 base case) | 30 yrs | S$1,538,000 |
| 3.5% (Morningstar) | 35 yrs | S$1,714,000 |
| 3.3% (Morningstar) | 40 yrs | S$1,818,000 |
| 2.9% (Morningstar) | 50 yrs | S$2,069,000 |

Values are rounded to the nearest S$1,000, matching the research brief's
chart suggestion exactly.

### How the values were derived (arithmetic, not sourced data)
S$60,000 ÷ withdrawal rate, labelled as arithmetic in both the brief and
the draft:

- 60,000 ÷ 0.040 = 1,500,000
- 60,000 ÷ 0.039 = 1,538,461 → 1,538 (thousands)
- 60,000 ÷ 0.035 = 1,714,286 → 1,714 (thousands)
- 60,000 ÷ 0.033 = 1,818,182 → 1,818 (thousands)
- 60,000 ÷ 0.029 = 2,068,966 → 2,069 (thousands)

Cross-check against the draft text: "S$60,000 a year needs about
S$1.50 million at 4% (30 years) but about S$2.07 million at 2.9%
(50 years)" — matches.

### Sources for the rates (named in the draft and brief)
- 4.0%: William Bengen, "Determining Withdrawal Rates Using Historical
  Data", *Journal of Financial Planning*, October 1994 — highest rate
  surviving every historical period was about 4.15%, rounded down to 4%
  (US data from 1926, 50/50 stock-and-bond portfolio, 30-year horizon,
  no fees, tax-deferred accounts).
- 3.9% / 3.5% / 3.3% / 2.9%: Morningstar, *State of Retirement Income:
  2025* — base-case starting rate 3.9% for 30 years (90% success),
  3.5% for 35 years, 3.3% for 40 years, 2.9% for 50 years.
- No Singapore-specific safe withdrawal rate exists in the research;
  none is shown or implied here.

### Rendering notes
- Type: single-series bar chart (`BarChart`), five groups, values
  ascending left to right. One series only: "Portfolio (S$ thousands)".
- Unit: `unit=""` — the chart must NOT render the BarChart default "%"
  suffix. Dollar values only. (Known site defect: a dollar chart once
  rendered as "9699%" because the default unit was "%"; this chart must
  be checked live for the same defect before acceptance.)
- Axis/labels: values are in S$ thousands, as the series name and note
  state. If the component renders full dollar amounts instead, use the
  full-dollar table above (S$1,500,000 … S$2,069,000) with a "$" prefix
  and no "%" — never mix the two scales.
- Brand tokens only; no hard-coded hex in the component.
- The "illustrative" note must render with the chart, not be dropped.
- No text inside the chart image beyond the values, group labels and
  caption already stated in the article.

## Charts deliberately NOT specified
- No second chart. The opinion style allows at most one, and the draft
  contains only this one `BarChart`. The other figures in the draft
  (CPF LIFE FRS S$220,400 / about S$1,780 a month; average household
  expenditure S$5,931 a month in 2023; Pfau's international rates;
  flexible spending up to 5.7% vs 3.9% fixed) are presented as prose
  with named sources and do not earn a second chart.
