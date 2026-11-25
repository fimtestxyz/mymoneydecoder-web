# Chart Spec — "What I Learned About Wealth After 20 Years in Banking"

- Article slug: `what-i-learned-about-wealth-after-20-years-in-banking`
- Pillar: `wealth-foundations`
- Style: `opinion` (one chart maximum; this draft needs exactly one)
- Source for every value below: research brief F9, CPF Board, "How much CPF payouts can I get every month?" — https://www.cpf.gov.sg/service/article/how-much-cpf-payouts-can-i-get-every-month

## Chart 1 (the draft's only chart)

- Type: `BarChart` (single series, three groups)
- Placement: immediately after the retirement-sums table, in the "Why I hold it" section — it visualises the same three rows as that table, so the reader can compare the three payouts at a glance.
- Why this chart earns its place: the article's stance is that a system pays a visible, lifelong floor. The three payouts (S$950 / S$1,780 / S$3,440 a month) are the concrete payoff of that floor, and the jump between them is the point the surrounding prose makes — the table states it, the chart makes the scale visible.

### Exact data (copied from the draft and the brief — no value invented or altered)

```json
{"series":["Monthly payout"],"groups":[{"label":"Basic (S$110,200)","values":[950]},{"label":"Full (S$220,400)","values":[1780]},{"label":"Enhanced (S$440,800)","values":[3440]}]}
```

- Series: `Monthly payout` (one series)
- Groups and values:
  - Basic (S$110,200) — 950
  - Full (S$220,400) — 1780
  - Enhanced (S$440,800) — 3440
- Units: Singapore dollars per month (S$/month). Values are the estimated CPF LIFE monthly payouts from age 65, Standard Plan, for members turning 55 in 2026, for life.

### Caption (exact, as in the draft)

> Estimated CPF LIFE monthly payouts from age 65, Standard Plan (male member, 2026 cohort)

### Note (exact, as in the draft)

> Sourced figures, not illustrative. Estimated payouts from age 65 on the Standard Plan, for life. Source: CPF Board.

- This chart is **not** illustrative: the numbers are sourced figures (brief F9), not derived or illustrative numbers.
- Cross-checks against the draft and brief:
  - Draft table: Basic S$110,200 → ≈ S$950 a month; Full S$220,400 → ≈ S$1,780 a month; Enhanced S$440,800 → ≈ S$3,440 a month. Matches exactly.
  - Draft prose: "pays an estimated S$950 a month on the Basic sum, S$1,780 on the Full sum, and S$3,440 on the Enhanced sum, for life." Matches exactly.
  - Brief F9: BRS ≈ S$950; FRS ≈ S$1,780; ERS ≈ S$3,440. Matches exactly.

### BarChart implementation note (known site defect — do not work around by changing the data)

- The draft passes the data as a JSON **string** prop (`data='...'`), as required by next-mdx-remote v6, and passes `unit=""`.
- `unit=""` is deliberate: the site's `BarChart` currently defaults its unit to "%" and has no "$" prefix prop, so without `unit=""` the values would render as "950%" etc. With `unit=""` they render as plain numbers (950 / 1780 / 3440), with the S$ unit stated in the caption, the group labels and the note.
- If a `prefix` prop is added to `BarChart`, render the values as "$950", "$1,780", "$3,440" — the data values themselves do not change.

### Numbers in the draft that are deliberately NOT charted

- The illustrative compounding illustration (brief D1): S$1 at 4% a year for 20 years becomes about S$2.19; at 2.5%, about S$1.64. Labelled "as an illustration" in the draft; arithmetic, not a forecast. Not charted — one chart maximum for the opinion style, and the CPF LIFE chart is the one the stance needs.
- The deferral figure (brief F10): deferring CPF LIFE payouts to age 70 raises the Full sum payout to about S$2,380 a month. Stated in prose only; not added to this chart, so the chart stays exactly the three 2026-cohort Standard Plan payouts at age 65.
- The payout-rate calculation (brief D2): S$1,780 a month is S$21,360 a year — about 9.7% of the S$220,400 set aside. Derived arithmetic, stated in prose only; not charted.
- No other chart is needed. Total charts: 1.
