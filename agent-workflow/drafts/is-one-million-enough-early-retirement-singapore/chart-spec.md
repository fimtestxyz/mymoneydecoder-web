# Chart Spec — "Is S$1 Million Enough for Early Retirement in Singapore?"

Article slug: `is-one-million-enough-early-retirement-singapore`
Pillar: `fire-and-freedom` · Style: explainer (one chart maximum)

## Chart 1 (the only chart in this article)

**Placement:** immediately after the withdrawal-rate table, in the section "What S$1 million pays each month".

**Type:** vertical bar chart (site `BarChart` component).

### Exact data (copied from research-brief.md — F3 and F9 — and matching the draft's BarChart prop exactly)

```json
{
  "series": ["S$ per month"],
  "groups": [
    { "label": "3% withdrawal", "values": [2500] },
    { "label": "3.5% withdrawal", "values": [2917] },
    { "label": "4% withdrawal", "values": [3333] },
    { "label": "Retiree spending, per person", "values": [1384] }
  ]
}
```

**Traceability — every value:**
- 2500: S$1 million at 3% = S$30,000 a year / S$2,500 a month (brief F3, arithmetic from F1/F2/F5).
- 2917: S$1 million at 3.5% = S$35,000 a year / ~S$2,917 a month (brief F3).
- 3333: S$1 million at 4% = S$40,000 a year / ~S$3,333 a month (brief F3).
- 1384: retiree households (solely non-employed persons aged 65 and over) spent S$1,383.60 per household member per month, HES 2023, rounded to S$1,384 (brief F9).

### Caption (as written in the draft)

"Monthly income from S$1 million, against retiree spending"

### Note (as written in the draft)

"First-year amounts before inflation adjustment. Retiree figure: non-employed households aged 65 and over, HES 2023. Values in S$ per month."

### Illustrator note on rendering

- No "illustrative" flag applies to this chart: all four values are sourced figures or arithmetic from sourced figures (HES 2023; Bengen 1994 / Trinity 1998), not invented or illustrative numbers.
- The withdrawal figures are **first-year** amounts before inflation adjustment; the chart must not be read or labelled as a fixed monthly salary. The note above states this.
- The retiree-spending bar describes people aged 65 and over in 2023; the article text says this must not be taken as an early retiree's spending. The chart must not add any label implying otherwise.
- **Known BarChart defect:** the component defaults its `unit` to `"%"`, which would render the bars as "2500%" etc. The draft already sets `unit=""` to work around it. The rendered chart must be checked before publishing: values must appear as plain S$ amounts (e.g. "S$2,500"), never with a "%" suffix. If the fix to BarChart lands (a `prefix` prop), use `prefix="$"` and `unit=""` instead.
- Colour: brand tokens only, no hard-coded hex. The three withdrawal bars in one neutral/emerald tone, the retiree-spending benchmark bar in a contrasting tone (e.g. gold/sage) so the comparison reads at a glance. Exact token mapping is for the implementation stage; the spec here is data + caption + note only.

## Charts not made

No second chart. The explainer style allows one chart maximum, and the draft needs only this one. The CPF LIFE payout figures (F13), the spending-by-flat-type figures (F9) and the inflation figures (F16) are carried as tables/lists in the text, per the explainer structure — a chart was not earned for them and none is specified here.

## Verification

- Chart data above matches the draft's `BarChart` `data` JSON string character-for-value: 2500 / 2917 / 3333 / 1384.
- Caption and note match the draft verbatim.
- No value in this spec comes from anywhere other than the research brief (F3, F9). Nothing was invented.
