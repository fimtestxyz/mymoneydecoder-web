# Risk Review — Round 2 — "Is S$1 Million Enough for Early Retirement in Singapore?"

- **Article slug:** `is-one-million-enough-early-retirement-singapore`
- **Pillar / style:** `fire-and-freedom` / explainer
- **Files reviewed:** `article-draft.mdx`, `research-brief.md`, `psychology-note.md`, `chart-spec.md`, `hero-brief.md`, plus round-1 `risk-review.md` and `acceptance-report.md` (to verify the repairs)
- **Rules applied:** hard rules in `Spec.md` (non-negotiable), `acceptance-test.md` §B–D as they fall in the Risk Reviewer's mandate, `roles.md` role card 6
- **Verdict:** **PASS.** No findings, no blockers.

## Round-1 findings — verified repaired

Round 1 risk review failed the draft (retryable) with 3 findings; acceptance round 1 sustained 2 of them and overturned the third. Both sustained findings are fixed in the current draft:

### Repair 1 — Chart note parenthetical removed (round-1 Finding 1) — FIXED
- Current draft `BarChart` `note` prop: "First-year amounts before inflation adjustment. Retiree figure: non-employed households aged 65 and over, HES 2023. Values in S$ per month."
- The internal remark `(Illustrator: unit renders as a suffix, so it is blank here.)` is gone — grep for `Illustrator:` returns 0 hits in both `article-draft.mdx` and `chart-spec.md`.
- The chart spec's quoted note now matches the draft verbatim. The note reads as reader-facing text.
- `unit=""` is retained on the component (correct workaround for the known BarChart "%"-default defect).

### Repair 2 — Closing paragraph rephrased to the psychology note's question form (round-1 Finding 2) — FIXED
- Current closing sentence: "One approach is to start from the other end: what would a month in your life actually cost, compared with the S$2,500–S$3,333 a month S$1 million pays — and which parts of that cost matter most to you?"
- The three imperatives ("work out… compare… see…") are gone (grep: 0 hits for "work out what" / "compare it with"). The sentence is now the exploratory question the psychology note (§2, reframe 1) prescribed, with no directive phrasing about money.

### Round-1 Finding 3 (`ogImage: ""`) — NOT sustained, concurring with acceptance round 1
- Acceptance round 1 re-checked this against the site's own code and strategy: `lib/seo.ts` `articleOgImage()` falls back to the dynamic `/api/og` route (1200×630) when `ogImage` is empty, `SEO-GEO-STRATEGY.md` states the OG rule as "dynamic `/api/og` route when no static image", and all 7 published articles carry `ogImage: ""`. The empty value is the site's established convention, not a defect. Not a finding in this round either.

## Checks re-run on the repaired draft

### Hard rules (Spec.md) — all pass
- No "AI-powered" or "personalised advice" language anywhere in the draft (grep clean).
- No specific product recommendations and no target returns. Withdrawal rates (3%, 3.5%, 4%) are presented as research findings (Bengen 1994; Trinity 1998; Morningstar), guarded by "not a guarantee" / "a research finding, not a promise".
- No "you should" / "you must" directives in the draft's own voice (grep: 0 hits each). The single "you need to" hit is inside the title of a linked sibling article, "How Much Wealth Do You Need to Retire Comfortably in Singapore?" — a link label, not a directive.
- No tax or legal advice. No accounts, login, paywall or tracking language. (The only "account" hit is "Retirement Account", the CPF term.)
- `disclaimer: true` in frontmatter; the disclaimer component + `/editorial-policy` link render automatically on article pages per the site design.
- No stock photography / AI-face language; hero brief specifies a real photo of Yumi or the labelled placeholder frame, never a stock photo or generated face.

### Figures — every figure re-traced to the brief (no changes made by the repair to any figure)
All figures below were checked value-for-value against the numbered facts in `research-brief.md`. Every one matches (same table as round 1; the repair touched no figure):

| Draft figure | Brief source |
|---|---|
| 4% → S$40,000/yr, ~S$3,333/mo; 3.5% → S$35,000 / ~S$2,917; 3% → S$30,000 / S$2,500 | F3 (arithmetic from F1/F2/F5) |
| Bengen 1994, 30-year, US data from 1926, worst case ~4.15% | F1 |
| Trinity study 1998, US data 1925–1995 | F2 |
| 25× / 33×: S$40,000 needs S$1m at 4%, ~S$1.33m at 3% | F4 |
| Morningstar 3.7% (2025) / 3.9% (2026), 90% probability, 30 years | F5 |
| 40-year rate ~3.1% → ~S$2,583/mo, labelled "press reporting, not verified against Morningstar's own publication" | F6 + U2 (label applied as the brief requires) |
| Life expectancy 83.9 (81.8 men, 86.0 women); age 65 → 86.6 | F7 |
| Average household spending S$5,931/mo; S$1,986 per member | F8 |
| Retiree households S$1,383.60 per member/mo; by flat type S$892.70 / S$1,058.30 / S$1,159.10 / S$1,464 / S$2,840.30 / S$2,444.20 | F9 |
| Housing 29.8%, food 20.0%, transport 13.4% = 63.2%; home ownership 87.9% | F10 |
| CPF Retirement Sums 2026: S$110,200 / S$220,400 / S$440,800; CPF LIFE payouts ~S$950 / S$1,780 / S$3,440; defer to 70, up to +7%/yr | F12, F13, F14 |
| Sequence-of-returns example: US$773,000 → US$934,000; 72.3% vs 91.8% modelled | F19 |
| CPI inflation 0.9% (2025), 2.4% (2024), 6.1% (2022), 4.8% (2023) | F16 |
| Basic Healthcare Sum S$79,000 (2026, below 65); MediShield Life premiums S$637 / S$903 / S$1,131; max claim S$200,000/yr; healthcare 11% vs 6.7% of spending | F17 |
| "No Singapore-market equivalent study was found" — U1 stated plainly | U1 |

- No UNVERIFIED item appears as fact: no Singapore safe-withdrawal rate claimed (U1), no CPF sums projected beyond the 2027 cohort (U3), no long-run inflation planning rate asserted (U4), no Bengen 4.7% revision used (U5/F20), no claim about how many Singaporeans hold S$1m (U6), no Integrated Shield Plan / rider premiums quoted (U7). DBS nest-egg figures (F11) are not used — an omission, not an error.
- The 4% rule is never presented as a guarantee; the verdict stays conditional on spending, household size, housing and health, as the brief requires.
- The sentence "A household spending around S$2,840 a month per person … needs considerably more than S$1 million at a 3–3.5% rate" traces to the brief's own stated editorial line ("not enough on its own for a condo lifestyle at S$2,840 a month per person plus a long horizon", Opinion section) — checked, not a finding.

### Chart — pass
- `BarChart` data `{"series":["S$ per month"],"groups":[{"label":"3% withdrawal","values":[2500]},{"label":"3.5% withdrawal","values":[2917]},{"label":"4% withdrawal","values":[3333]},{"label":"Retiree spending, per person","values":[1384]}]}` parses as JSON and matches the draft, the chart spec and the brief (F3, F9; S$1,383.60 rounded to S$1,384) exactly.
- Data is a JSON **string** prop, `unit=""` (correct workaround for the known BarChart "%" default defect, per chart-spec.md).
- Caption matches the spec. No "illustrative" flag needed — all values are sourced or arithmetic from sourced figures.

### Tone (against psychology-note.md) — pass
- The psychology note's reframes are adopted: no "modest"/"frugal" lifestyle labels (grep: 0), no "condo lifestyle" identity framing (grep: 0) — the takeaway states spending as figures (S$2,500–S$2,917/mo; S$2,840/mo per person).
- The "S$3,333 is not a salary" misunderstanding is guarded in the text; the sequence-of-returns example carries the rebound (US$934,000) and the word "modelled"; CPF LIFE is stated as helping "after 65 and not at all before it"; the home is kept as "removes a spending line; it does not add monthly income".
- The closing question now uses the psychology note's reframed form (see Repair 2 above).
- Mechanical checks (for the record): description 155 chars (≤160), body word count 1,354 by `split()` (explainer range 900–1,400; the repair was net-negative by 13 words vs round 1's 1,367), exactly one H1.

## Observations (not findings — no action required for this gate)
- The Morningstar 3.7%/3.9% rates are stated without the brief's "for a balanced portfolio" qualifier (F5). The values and the 90%/30-year conditions match the source, so this is a refinement the acceptance read-through may weigh, not a figure disagreement or rule break.
- The hero photo remains an open publishing item (labelled placeholder until a real photo of Yumi is supplied), as acceptance round 1 already flagged; it does not block acceptance of the draft.

## Findings
None.

## Blockers
None.

## Recommendation
Pass to acceptance (round 2). Both sustained round-1 findings are repaired and verified; no new issue was introduced by the repair.
