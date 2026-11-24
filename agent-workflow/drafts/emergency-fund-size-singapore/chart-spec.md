# Chart Spec — How Big Should an Emergency Fund Be in Singapore?

Style: explainer — one chart maximum, only when the numbers earn it.
This draft needs exactly one chart: the `BarChart` already in the draft
(section "What those months look like in dollars"). No other chart is
specified.

## Chart 1 — Illustrative emergency fund size at three spending levels

- **Type:** grouped bar chart (`BarChart`), two series per group.
- **Placement in the draft:** after the table "What those months look
  like in dollars", where the draft's `<BarChart>` sits.
- **Purpose:** turn the 3–6 month rule from the MAS Basic Financial
  Planning Guide into dollars, so the reader can see the scale of the
  range at three real 2023 spending levels before the article moves on
  to the re-entry data behind six months.

### Data — copied from the research brief (§2, derived calculations on
SingStat F9) and matching the draft exactly

Series: `["3 months", "6 months"]`

| Group (monthly spending, 2023 average, all categories) | 3 months | 6 months |
| --- | --- | --- |
| $3,233 / month — lowest 20% of households | $9,699 | $19,398 |
| $5,931 / month — average resident household | $17,793 | $35,586 |
| $9,125 / month — highest 20% of households | $27,375 | $54,750 |

**BarChart JSON string prop (verbatim, as in the draft):**

```json
{"series":["3 months","6 months"],"groups":[{"label":"$3,233 / month","values":[9699,19398]},{"label":"$5,931 / month","values":[17793,35586]},{"label":"$9,125 / month","values":[27375,54750]}]}
```

Arithmetic check (brief §2): $3,233 × 3 = $9,699; $3,233 × 6 = $19,398;
$5,931 × 3 = $17,793; $5,931 × 6 = $35,586; $9,125 × 3 = $27,375;
$9,125 × 6 = $54,750. All match the draft and the brief.

### Caption

> Illustrative emergency fund size at three spending levels

### Note

> Illustrative arithmetic on 2023 average spending, all categories —
> not essential spending only. Source: SingStat, Household Expenditure
> Survey 2023.

### What is NOT in the chart, and why

- **No 12-month series.** The draft's table lists 12-month figures
  ($38,796 / $71,172 / $109,500) in words, but the chart shows only
  3- and 6-month bars: the chart's job is the starting-point range,
  and a third series would double the bar count and bury the
  comparison the section is making. The 12-month figure belongs to
  the irregular-income case, which the article covers in prose.
- **No essential-spending figures.** The brief is explicit: the
  $3,233 / $5,931 / $9,125 levels are 2023 averages across all
  spending categories, not essential spending only, and no
  essential-spending survey figure exists. The note says so.
- **No 2026 prices.** The figures are 2023 spending (SingStat
  Household Expenditure Survey 2023). The article states this in
  prose; the note carries the 2023 date.

### Design notes

- Axis labels in dollars ($); values are already stated in the
  caption and the surrounding table, so bar labels may be omitted if
  the chart component renders cleanly without them — no number may
  appear in the chart that is not in the table above.
- Brand tokens only (Navy, Emerald, Ivory, Sage, Gold, Slate per the
  site tokens). Two series: one series in Emerald, the other in
  Gold, on Ivory, with Slate text. No hard-coded hex in components.
- The chart's values are also in the SVG and the caption, so it
  satisfies the rule that no text inside an image goes unstated in
  words.

## Chart count

**1 chart total.** No further chart is needed: the remaining figures
in the draft (re-entry rates 57.3% / 60.7% / 54.9%, retrenchments
14,490, unemployment 2.0% / 3.0%, SSB $500 minimum / $200,000 limit,
deposit insurance $100,000, Basic Healthcare Sum $79,000) are each a
single figure or a small pair, and the draft already presents them in
prose and lists — a second chart would not earn its place under the
explainer style's "one chart maximum, only when the numbers earn it".
