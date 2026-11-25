# Risk Review — Round 3 of 3

- **Article:** "Keep Working After Financial Independence? Why I Would — and What Changed"
- **Slug:** `continue-working-after-financial-independence`
- **Style:** opinion (700–1,100 words) · **Pillar:** life-and-money
- **Inputs read:** `article-draft.mdx`, `research-brief.md`, `psychology-note.md`, `chart-spec.md`
- **Rules applied:** `Spec.md` hard rules, `roles.md` role card 6, `acceptance-test.md` §B–§C, `styles.json` (opinion)
- **Verdict:** **PASSED — 0 findings, 0 blockers.**
- **Round 2 repair check:** the single round-2 finding is fixed in this draft. The Morningstar sentence now reads (verified verbatim): "[Morningstar's State of Retirement Income research](https://www.morningstar.com/retirement/whats-safe-retirement-spending-rate-2025) put the highest starting safe withdrawal rate at 3.7% in 2024 — for a 30-year horizon, at a 90% probability of success — down from 4.0% in 2023." Both scope qualifiers the round-2 review prescribed (30-year horizon, 90% probability of success) are present. No other sentence changed for this fix, and no new figure, claim, or link was added.

## Verdict

| Check | Result |
|---|---|
| Hard rules (Spec.md) | PASS |
| Figures vs brief | PASS — every figure matches its brief source in value, date, and scope |
| Chart data vs draft & brief | PASS |
| Tone vs psychology note | PASS |
| Disclaimer / accounts / tracking | PASS |

## Hard rules (Spec.md) — all clean, verified by grep

- No "AI-powered" / "personalised advice" language anywhere in the draft (grep clean).
- No "you should" / "you must" / "you need to" / "you have to" directives anywhere in the draft (grep clean). The only second-person sentences are a CPF Board quotation ("do not protect you from inflation"), a descriptive sentence ("'Optimising' can become a habit that never lets you enjoy what was built"), and the closing question ("If you reached your number tomorrow — what would your work be for?") — none of them a directive.
- No specific product recommendations and no target returns. The 25x figures are explicitly labelled "These are illustrations, not targets." CPF LIFE and SRS are government schemes described factually, not recommended products. The 4% / 3.7% figures are withdrawal-rate research findings, not promised returns.
- No tax or legal advice. The SRS paragraph stays descriptive ("SRS relief needs chargeable income, so stopping work closes that door and continuing to earn keeps it open") and carries the brief's guardrail: "That is how the scheme works, not a reason to keep working, and not tax advice."
- Disclaimer: `disclaimer: true` in frontmatter (description 159 chars, ≤160). The disclaimer component and `/editorial-policy` link render from the article template, per Spec.md / SEO-GEO-STRATEGY.md — no draft-body disclaimer text is required.
- No accounts, login, paywall or tracking language anywhere in the draft.

## Figures vs brief — all match (re-verified this round)

- 25x rule: S$60,000 → ~S$1.5m; S$120,000 → ~S$3m — matches brief (arithmetic illustration). ✓
- Bengen 1994: ~4% first-year, worst case ~4.15%, inflation-adjusted, survived every 30-year US period from 1926, ~50/50 US stock/bond — matches brief Fact 1. ✓
- Trinity 1998: similar conclusion, before taxes and transaction costs, 30 years — matches brief Fact 2. ✓
- Morningstar 3.7% in 2024, down from 4.0% in 2023, now with "for a 30-year horizon, at a 90% probability of success" — matches brief Fact 3 in value and scope. Arithmetic verified: S$60,000 ÷ 3.7% = S$1,621,622 ≈ S$1.62m, vs S$1.5m = +8.1% ("roughly 8% more"). ✓
- Life expectancy 83.9 years in 2025 — matches brief Fact 4. "Reaching FI at 45 is a 40-year plan" matches the brief's own framing (83.9 − 45 ≈ 39). ✓
- MAS Core Inflation 0.7% and CPI-All Items 0.9% for 2025; headline peaked at 6.1% in 2022 — matches brief Fact 5. ✓
- Kitces sequence risk: driver is real returns over the first decade, not the first year or two — matches brief Fact 8. ✓
- CPF LIFE table (members turning 55 in 2026, male, Standard Plan): BRS S$110,200 → ~S$950/mo; FRS S$220,400 → ~S$1,780/mo; ERS S$440,800 → ~S$3,440/mo — matches brief Fact 7 exactly. ✓
- CPF LIFE deferral: up to 7% per year, to about 35% by 70; FRS ~S$1,780 from 65 vs ~S$2,380 from 70, "roughly S$600 more a month" (2,380 − 1,780 = 600; 2,380 ÷ 1,780 − 1 = 33.7%, consistent with "about 35%") — matches brief Fact 7. ✓
- Standard Plan "do not protect you from inflation" — CPF Board's own words, matches brief Fact 7. ✓
- SRS cap S$15,300/year for Citizens/PRs; all reliefs share an overall S$80,000 cap (IRAS) — matches brief Fact 10. ✓
- Retirement age 64 / re-employment age 69 from 1 July 2026; 65 and 70 announced by 2030 — matches brief Fact 9. ✓
- No UNVERIFIED brief item appears as fact: no Bengen 4.7%, no Morningstar 3.9%, no Singapore safe-withdrawal rate, no healthcare-cost figure, no prevalence statistic for "one more year" (named only as "a familiar feeling… one more year, just to be safe", per the psychology note). ✓
- No invented statistics, quotes or dates found. ✓

## Chart data vs draft & brief — PASS

- `BarChart` `data` prop is a JSON **string** and parses: `{"series":["Monthly payout (S$ per month)"],"groups":[{"label":"From age 65","values":[1780]},{"label":"From age 70","values":[2380]}]}`.
- The block in the draft is byte-identical to the block in `chart-spec.md` (verified mechanically this round). Values 1780 / 2380 match the draft's CPF LIFE table and brief Fact 7 exactly; caption names the FRS (S$220,400); `unit=""` is set, per the known BarChart defect note in `chart-spec.md` (default `unit="%"` would render "1780%").
- Chart note carries the deferral trade-off ("five years without that payout… this is not a default") and the CPF Board inflation quote, matching the draft. The charted figures are CPF Board estimates, not illustrations, so no "illustrative" label is required; the draft's illustrative figures (25x, 3.7% vs 4%) are correctly not charted.
- One chart only, within the opinion style's maximum. ✓

## Tone vs psychology note — PASS

- All of the psychology note's flagged script sentences remain repaired as instructed: the close is first-person ("I would keep working, work I choose, for as long as it still feels chosen. For someone else, the honest answer might be different."); "something is off" became the verbatim reframe ("that is worth noticing. It may mean the plan needs a different kind of work — or that the expectation it should feel different is the thing to question."); "the moment it stops feeling like a choice" became "For me, the moment it stops feeling like a choice is when I ask whether something needs to change", with the explicit qualifier "Chosen is a direction, not a daily feeling — the question is the pattern over time, not a single bad week."
- No shaming, pressure or moralising found. The counter-argument is given full weight ("Valuing time now is a legitimate preference, not a flaw") and the piece ends on the script's question, not an instruction.
- Biases named match the psychology note exactly — loss aversion ("losses feeling roughly twice as painful as equivalent gains feel good"), anchoring, overconfidence ("treating a historical backtest as a promise"), present bias — with one-line definitions. No herding or mental accounting added, as instructed.
- "Continuing to work is one way to cover those years" keeps the exploratory "one way" phrasing the psychology note approved.

## Word count (context for the gate; acceptance test owns the verdict)

- Prose excluding the BarChart block: **982 words** — inside the opinion style's 700–1,100 range.
- Rendered-words estimate (link text kept, URLs/JSON/JSX syntax stripped, chart caption + note counted as the reader sees them): **1,069 words** — inside the range.
- Naive whitespace count over the raw body is 1,105, i.e. 5 over the ceiling — but that count treats the BarChart JSON tokens, JSX syntax, and long source URLs as words. It is a counting artefact of the repair (+9 words for the Morningstar scope fix), not additional article text. The acceptance gate should judge by the prose/rendered count, as in rounds 1–2.

## Observations (not findings — no repair required)

- **Morningstar "base case" / data date not restored:** brief Fact 3 also carries "(base case, data as of 30 September 2024)". The draft now carries the two scope qualifiers the round-2 fix prescribed (horizon, probability); "base case" is a Morningstar methodology label that does not change the figure's meaning for the reader. Consistent with the round-2 acceptance treatment of the "preliminary" qualifier below.
- **Life-expectancy "preliminary" qualifier dropped:** brief Fact 4 gives 83.9 years in 2025 as preliminary data; the draft states the figure without "preliminary". Value, date, and source match, so this is not a failed check — noted only as in round 2.
- **Inline link coverage:** the Bengen sentence and the retirement-age sentence carry no inline link of their own (the Bindler link sits on the adjacent Trinity sentence and covers the 4% rule; the deferral figures are named-sourced in the chart note). Every figure is sourced in the brief with a named source, so this is not a "figure with no source" — at most a nicety for the acceptance gate's link check.
- **Hero image file:** frontmatter `heroImage` (`/images/articles/continue-working-after-fi.jpg`) has no file in the repo yet; `hero-brief.md` specifies the labelled placeholder frame at that path until Yumi supplies a real photo. Not a risk-review failure.

## Findings

None.

## Blockers

None. No invented statistic, no hard-rule violation, no unverifiable fact. The round-2 finding is fixed and nothing new was introduced by the repair.
