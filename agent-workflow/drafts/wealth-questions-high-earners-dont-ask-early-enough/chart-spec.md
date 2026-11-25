# Chart Spec — "The Wealth Questions High Earners Don't Ask Early Enough"

- Article slug: `wealth-questions-high-earners-dont-ask-early-enough`
- Pillar: `wealth-preservation`
- Style: `opinion` (one chart maximum, optional — one chart is specified here; see "Why one chart" below)
- Charts specified: **1**

## Why one chart

The draft's argument is that the familiar machinery has ceilings a high
earner rarely checks. The one comparison that earns a chart is the
monthly scale of that machinery: the CPF Ordinary Wage ceiling against
the estimated monthly CPF LIFE payout on the Full Retirement Sum. Both
figures are in the draft and in the research brief (Facts 1 and 3), both
are S$ per month, and together they make the draft's point visible:
the system provides a reference point, not a high earner's retirement
income.

No other figure is charted. The LPA figure (about 404,000 citizens,
roughly one in seven), the intestacy split (spouse one-half, children
share one-half), the 24% top tax rate, the $80,000 relief cap and the
US$60,000 / 40% US estate-tax figures are single values or rules that
are already clear in the draft's table and text; charting them would
add bars without adding understanding, and would risk implying a
comparison the article does not make.

## Chart 1 — The CPF ceiling and what the Full Retirement Sum pays

### Placement

In "Why I hold this view", immediately after the paragraph that
introduces the CPF Ordinary Wage ceiling and the Full Retirement Sum
(the paragraph beginning "The familiar machinery has ceilings…"),
before the paragraph on tax ceilings.

### Data (exact — copied from the draft and the brief, never invented)

| Series | Value (S$ per month) | Draft / brief source |
| --- | --- | --- |
| CPF Ordinary Wage ceiling (from 1 January 2026) | 8000 | Draft: "the CPF Ordinary Wage ceiling is $8,000 a month"; brief Fact 1 |
| Estimated CPF LIFE payout, Full Retirement Sum, from age 65 | 1780 | Draft: "paying about $1,780 a month from age 65"; brief Fact 3 (FRS $220,400 for members turning 55 in 2026) |

- Full Retirement Sum behind the payout bar: **$220,400** (members
  turning 55 in 2026). This figure is stated in the caption's note,
  not as a third bar — it is a lump sum, not a monthly amount, and
  mixing it into the same bars would mislead.
- The payout is an **estimate**: Standard Plan, male member, based on
  4% CPF interest (brief Fact 3). The word "about" in the draft is
  preserved by calling it "estimated" in the series label and the note.
- No other values, no derived percentages, no rounding beyond what the
  draft already states ("about $1,780" → 1780).

### BarChart JSX (JSON **string** prop — next-mdx-remote v6 drops JSX expression props)

```jsx
<BarChart
  caption="The CPF ceiling and what the Full Retirement Sum pays — S$ per month"
  data='{"series":["CPF Ordinary Wage ceiling (from 1 Jan 2026)","Estimated CPF LIFE payout, Full Retirement Sum, from age 65"],"groups":[{"label":"S$ per month","values":[8000,1780]}]}'
  unit=""
  note="S$ per month. The ceiling is the maximum ordinary wage on which CPF accrues, from 1 January 2026. The payout is the estimated CPF LIFE Standard Plan payout from age 65 for a member with the Full Retirement Sum of $220,400 (members turning 55 in 2026), for a male member based on 4% CPF interest. The two bars are different things — a wage ceiling and a retirement payout — shown together to show the scale the system provides, not a comparison of like with like. Sources: CPF Board, via StashAway (CPF changes in Singapore); CPF Board, “What is the CPF retirement sum?”"
/>
```

### Implementation notes for the writer

- `unit=""` is deliberate and required. `BarChart` defaults `unit` to
  `"%"`, and there is currently **no `prefix` prop** on the component
  (known defect: a dollar chart would otherwise render as e.g.
  "8000%"). Do **not** use `unit="$"` (it would render as a suffix,
  "1780$") and do not invent a `prefix` prop. With `unit=""` the bar
  labels render as plain numbers (8000, 1780) and the caption and
  note state that they are S$ per month.
- The JSON string must parse as JSON: series (2) and groups (1 group,
  2 values) as shown. Verify with the acceptance gate before delivery.
- Caption: "The CPF ceiling and what the Full Retirement Sum pays —
  S$ per month".
- Note: as in the JSX above. It is **not** marked "illustrative":
  both values are sourced figures from the brief, not illustrative
  arithmetic. The note instead carries the estimate caveat and the
  like-with-like warning, so a reader cannot mistake the chart for a
  claim that the payout should equal the ceiling.
- Sources (as named in the draft):
  - CPF Board via StashAway, "CPF Changes in Singapore" —
    https://www.stashaway.sg/r/cpf-changes-singapore
  - CPF Board, "What is the CPF retirement sum?" —
    https://www.cpf.gov.sg/member/infohub/educational-resources/what-is-the-cpf-retirement-sum?cid=ins:str:bau:alsgm:cpfoverview:cpf101:retirementsums
- No text is rendered inside the image beyond the chart's own labels
  (series names, group label, values), all of which the article also
  states in words and in the caption — per the Illustrator role card.

## Verification (chart data vs draft vs brief)

- [x] 8000 — draft "$8,000 a month" = brief Fact 1 "$8,000 a month
      from 1 January 2026". Match.
- [x] 1780 — draft "about $1,780 a month from age 65" = brief Fact 3
      "about $1,780". Match (labelled "estimated").
- [x] 220400 (FRS, in the note only) — draft "$220,400" = brief Fact 3
      "$220,400". Match.
- [x] No figure in this spec appears in neither the draft nor the
      brief. No UNVERIFIED figure from the brief is used.
