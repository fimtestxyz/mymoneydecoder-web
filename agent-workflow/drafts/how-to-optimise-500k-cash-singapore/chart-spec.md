# Chart Spec — How to Optimise S$500,000 Cash in Singapore

**Inputs:** `article.mdx` (section 5), `research-brief.md` §1.7.
**Chart count:** one (the maximum for this style is one; the article carries exactly one `BarChart`).

---

## Chart 1 — Illustrative annual interest by allocation bucket

**Location:** section 5, immediately after the illustrative arithmetic table.
**Component:** `BarChart` (`components/BarChart.tsx`), data as a JSON **string** prop (next-mdx-remote v6 drops JSX expression props).

**Exact embed (copied from the draft):**

```jsx
<BarChart
  caption="Illustrative annual interest by allocation bucket"
  data='{"series":["Illustrative interest (S$ per year)"],"groups":[{"label":"Savings accounts","values":[2750]},{"label":"Fixed deposits","values":[3450]},{"label":"T-bills / SSBs","values":[2090]}]}'
  unit=""
  note="Illustrative arithmetic on the example allocation — savings at 2.75%, fixed deposits at 2.30%, T-bills at 2.09%. The cash-management and longer-term-investment buckets carry no rate in this illustration, so they do not appear here. Not a guarantee; rates verified 4 Dec 2026."
/>
```

**Data — verified against the draft and the brief, value by value:**

| Group | Value (S$ per year) | Source in the draft | Source in the brief |
| --- | --- | --- | --- |
| Savings accounts | 2,750 | §5 table: S$100,000 × 2.75% (OCBC 360 Salary + Save + Spend) | §1.7: 100,000 × 2.75% = 2,750 |
| Fixed deposits | 3,450 | §5 table: S$150,000 × 2.30% (CIMB / RHB 12-month promotion) | §1.7: 150,000 × 2.30% = 3,450 |
| T-bills / SSBs | 2,090 | §5 table: S$100,000 × 2.09% (6-month T-bill cut-off yield, 3 Dec 2026) | §1.7: 100,000 × 2.09% = 2,090 |

**Arithmetic check:** 2,750 + 3,450 + 2,090 = 8,290 — matches the draft's "S$8,290 per year" total and the brief's total.

**Why only three bars:** the cash-management bucket (S$100,000) and the longer-term-investments bucket (S$50,000) carry no rate in the illustration — no money-market fund rate was verified for this article, and investments are not cash — so they are shown as "—" in the table and do not appear in the chart. Showing them as zero would falsely imply they earn nothing. The chart's note states this.

**Rendering notes (component behaviour, checked against `components/BarChart.tsx`):**
- `unit=""` is passed deliberately. The component defaults `unit` to `"%"`, and a dollar chart with the default would render "2750%" — the known BarChart defect (see MEMORY: a `prefix` prop is the proper fix, still open). With `unit=""` the bars are labelled with plain numbers (2,750 / 3,450 / 2,090) and the series label and caption state the unit is S$ per year. No `%` suffix appears anywhere on the chart.
- The JSON string parses (verified mechanically — see `acceptance-report.md`).
- Caption and note are both present. The note carries the "illustrative" label and the "Not a guarantee" wording, as required for illustrative numbers.

**What was NOT charted (deliberate):** a maximum-advertised-rate comparison chart was considered and rejected — the rates already fill three tables in section 6, and a second chart would duplicate them while adding a visual that invites the headline-rate anchoring the article warns against. The interest-by-bucket chart is the one that earns its place: it visualises the article's own arithmetic.
