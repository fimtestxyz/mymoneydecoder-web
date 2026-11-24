# Risk Review — Round 2 of 3
**Article:** "How Big Should an Emergency Fund Be in Singapore?" (`emergency-fund-size-singapore`)
**Pillar:** wealth-foundations · **Style:** explainer · **Reviewer:** Risk Reviewer (role 6)
**Inputs checked:** `article-draft.mdx`, `research-brief.md`, `psychology-note.md`, `chart-spec.md`
**Verdict: PASSED — 0 findings, 0 blockers**

## 0. Round 1 findings — all resolved

Round 1 returned 3 findings, 0 blockers. Verified against the repaired draft:

- **Finding 1 (directive imperative): FIXED.** The flagged sentence ("Either way, the method is the same: start from essentials, then multiply by the number of months.") is gone. The draft now uses the psychology note's descriptive wording: "The method is to start from essentials and multiply by the number of months."
- **Finding 2 ("middle of the range" imprecise): FIXED.** The draft now reads: "Three months is the starting point in the official guide, and six months is where the re-entry data sits." — the psychology note's wording (§2b); no "middle" claim remains.
- **Finding 3 (`ogImage: ""`): NOT A DEFECT — withdrawn.** Checked against the live site: all six published articles carry `ogImage: ""`, and `lib/seo.ts` (`articleOgImage`) explicitly falls back to the dynamic `/api/og` route when `ogImage` is empty. Empty `ogImage` is the site's established convention, not a missing value. The writer correctly left it unchanged.

## 1. Hard rules (Spec.md) — all PASS

Checked mechanically (grep) and by reading:

- No "AI-powered" or "personalised advice" language anywhere in the draft or chart spec (grep-verified, including "personalized").
- No specific product recommendations: the only places money is named are the categories the MAS Guide itself names — savings accounts and Singapore Savings Bonds — described factually with sourced facts (F14–F16). No bank, account, or product is named or recommended.
- No target returns and no interest rates anywhere (brief §6 forbids unverified rates; none appear).
- No "you should" / "you must" / "you need to" / "you ought" directives anywhere (grep-verified). No tax or legal advice anywhere.
- `disclaimer: true` present in frontmatter. (Rendering the disclaimer component and the `/editorial-policy` link is a template concern, not draft content.)
- No accounts, login, paywall, or tracking language anywhere. Grep hits reviewed and dismissed: "taxes" appears only inside the MAS Guide's expense list (F3), a factual description of the guide's method, not advice; "needs to be reachable in days" is impersonal (describes the fund, not the reader); "How Much Wealth Do You Need to Retire Comfortably in Singapore?" is a sibling article's link title, not a directive.

## 2. Figures vs the brief — all PASS

Every figure in the draft was checked against the brief's sourced facts (F1–F19) and the derived arithmetic was recomputed. All match; none is invented; nothing from the brief's §6 UNVERIFIED list appears as fact.

| Draft figure | Brief source | Result |
|---|---|---|
| 3–6 months expenses; 12 months for irregular income | F1, F2 (MAS Guide) | Match |
| Guide introduced Oct 2023, refreshed as "Your Financial Basics" 17 Oct 2026, developed by MAS and MoneySense with CPF Board and industry associations | F4 | Match ("industry associations" is a fair paraphrase of ABS / AFAS / LIA) |
| Method: compile monthly expenses incl. loan repayments, credit card bills, insurance premiums, taxes; separate essentials from good-to-haves | F3 | Match |
| CPF cannot be used as emergency funds; for retirement, healthcare, home ownership | F5 | Match |
| Avg monthly household expenditure $5,931 (2023), up from $5,163 (2017/18); $7,119 incl. imputed rent | F6 | Match |
| Housing 29.8%, food 20.0%, transport 13.4% = 63.2%; $2,122 / $1,422 / $951 | F7, F8 | Match (29.8+20.0+13.4 = 63.2) |
| Spending levels $3,233 / $5,931 / $9,125 | F9 | Match |
| Table: $9,699 / $19,398 / $38,796; $17,793 / $35,586 / $71,172; $27,375 / $54,750 / $109,500 | Brief §2 derived calculations | Arithmetic recomputed: all nine products correct |
| Worked example: $3,000/month → $9,000 / $18,000, labelled "illustrative arithmetic, not a prescription" | Brief §2 | Match |
| Re-entry 57.3% (2025), 60.7% (1Q 2026), 54.9% (2Q 2026); "other 42.7%" with the administrative-records qualification | F13 | Match (100 − 57.3 = 42.7); qualification carried in the same sentence, as the psychology note requires |
| Retrenchments 14,490 (2025), up from 13,020 (2024) | F12 | Match |
| Unemployment Sep 2026: 2.0% overall, 3.0% resident (seasonally adjusted, preliminary) | F11 | Match (citizen 3.1% omitted — acceptable, not an error) |
| UOB survey 93% / 68%, labelled "a bank survey, not an official statistic" and "not a norm to match" | F19 | Match; labelled correctly |
| Basic Healthcare Sum $79,000 (below 65, 2026), fixed for life at the figure applying at 65 | F18 | Match; the conflicting $75,500 figure from brief §6 does not appear |
| SSB: principal guaranteed, govt-backed, redeemable any month, no penalty, min $500, limit $200,000; proceeds within a month | F14, F15 | Match (the $2 fee and "multiples of $500" are omitted — an omission, not an error) |
| Deposit Insurance: $100,000 per depositor per Scheme member; rose from $75,000 on 1 Apr 2024; 91% fully covered; exclusions stated | F17 | Match |
| MAS Guide suggests savings accounts + SSBs | F16 | Match |

UNVERIFIED items correctly absent: no SSB/T-bill/savings-account interest rates, no separate-account MoneySense suggestion, no "20% builds three months a year" rule, no retrenchment-benefit norm, no $75,500 BHS figure. The derived figures are labelled as illustrative arithmetic on 2023 all-category spending, not essential spending and not a 2026 figure, every time they appear.

## 3. Chart vs draft and brief — PASS

- The `BarChart` JSON string prop parses as JSON (verified mechanically).
- Data matches the draft's table and the brief §2 exactly: series `["3 months", "6 months"]`; groups $3,233 → [9699, 19398], $5,931 → [17793, 35586], $9,125 → [27375, 54750]. All six products re-verified.
- Caption ("Illustrative emergency fund size at three spending levels") and the "illustrative" note (2023 average, all categories, not essential spending only, with SingStat source) are both present.
- The 12-month figures appear only in the prose table, not the chart — consistent with the chart spec's stated reason; the values are still in the article in words, so nothing in the chart is unstated.
- One chart only, within the explainer style's "one chart maximum" rule.

## 4. Tone vs the psychology note — PASS

All six tone flags and seven reframes from the psychology note (§2–§3) are applied in the draft: the hook is the empathetic months-framing (§2a); the range is not graded (§2b); the 42.7% remainder carries its administrative-records qualification (§2c); liquidity is a timing observation, not a judgement (§2d); CPF is "a different job… separate layers, not a ranking" (§2e); the average is not presumed about the reader's essentials (§2f); the close ends on a starting point, not a verdict (§2g). No directive imperatives addressed to the reader remain; the method is described, not prescribed. No shaming, no pressure, no timetable ("The guide gives a range and a method, not a deadline — and no timetable is set here"). The 12-month figure is always attached to its condition ("12 months when income is irregular").

## 5. Findings

None.

## 6. Blockers

None. No invented statistic, no unsourced figure, no hard-rule violation, and no fact that cannot be verified.

## 7. Observations for the Acceptance Test (not risk findings — no rule broken)

- Body word count is ~1,388 words, inside the explainer range (900–1,400) but near the ceiling; acceptance to confirm the count under its own counting method.
- Description is 159 characters, within the ≤160 limit.

## Recommendation

Proceed to the acceptance test. No further repair is needed from risk review.
