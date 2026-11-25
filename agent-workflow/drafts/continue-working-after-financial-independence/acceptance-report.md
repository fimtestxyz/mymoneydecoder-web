# Acceptance Report — Round 3 of 3 (Last Gate)

- **Article:** "Keep Working After Financial Independence? Why I Would — and What Changed"
- **Slug:** `continue-working-after-financial-independence`
- **Style:** opinion (700–1,100 words) · **Pillar:** life-and-money
- **Files checked:** `article-draft.mdx`, `research-brief.md`, `script-draft.md`, `psychology-note.md`, `chart-spec.md`, `hero-brief.md`, `risk-review.md`, `repair-note.md`
- **Rules applied:** `Spec.md` hard rules, `SEO-GEO-STRATEGY.md`, `agent-workflow/roles.md` (role card 7), `agent-workflow/styles.json` (opinion), `agent-workflow/acceptance-test.md` (§A–F)
- **Risk review (round 3) folded in:** `risk-review.md` verdict **PASSED — 0 findings, 0 blockers**. This gate independently re-verified its claims mechanically rather than taking them on trust (see evidence below).
- **Verdict: PASS — draft accepted.**

## A. Frontmatter & structure — PASS

| Check | Evidence | Result |
|---|---|---|
| Frontmatter parses, all contract fields present | Parsed with regex + manual read: title, description, slug, pillar `life-and-money`, tags (5), publishedAt `2026-11-25`, updatedAt `2026-11-25`, author `yumi`, heroImage `/images/articles/continue-working-after-fi.jpg`, ogImage `""`, disclaimer `true` | PASS |
| Description ≤160 chars | 159 chars, measured mechanically | PASS |
| Pillar is one of the six in `content/site.ts` | `life-and-money` is a declared pillar slug (site.ts line 18; hub href `/life-and-money`, route `app/(marketing)/life-and-money` exists) | PASS |
| Slug lowercase, hyphenated, unique | `continue-working-after-financial-independence`; no file of that name in `content/articles/` (7 existing articles, none matching) | PASS |
| Word count inside style range (700–1,100) | Prose (BarChart block removed, link text kept, URLs stripped): **982 words**. Rendered words as the reader sees them (prose + chart caption 13 + chart note 98): **1,093 words**. Both inside range. Naive raw whitespace count is 1,105, but that counts BarChart JSON tokens, JSX syntax and long source URLs as words — a counting artefact, not article text (same treatment as rounds 1–2; the +9-word Morningstar scope fix from round 2 is what pushed the naive count over) | PASS |
| Follows the opinion structure, in order | 1. Stance in first paragraph ("I would keep working…") → 2. "Why I hold this view" with supporting facts → 3. "The honest counter-argument" → 4. "What I would watch next" → 5. Related reading | PASS |
| Script style N/A | Style is opinion, not script; no `script.md` expected | PASS |

## B. Content rules (Spec.md hard rules) — PASS

Grep gates run mechanically against `article-draft.mdx` (case-insensitive, 0 hits each): `AI-powered`, `personalised advice`, `personalized advice`, `you should`, `you must`, `you need to`, `you have to`, `noindex`, `nofollow`.

- No "AI-powered" / "personalised advice" language. PASS.
- No specific product recommendations, no target returns. The 25x figures are labelled "These are illustrations, not targets." CPF LIFE and SRS are government schemes described factually, not recommended products. The 4% / 3.7% figures are withdrawal-rate research findings, not promised returns. PASS.
- No "you should" directives, no tax or legal advice. The SRS paragraph stays descriptive and carries the guardrail verbatim: "That is how the scheme works, not a reason to keep working, and not tax advice." PASS.
- No "you must" / "you need to" instructions about money. The only second-person sentences are a CPF Board quotation ("do not protect you from inflation"), a descriptive sentence ("'Optimising' can become a habit…"), and the closing question ("If you reached your number tomorrow — what would your work be for?") — none a directive. PASS.
- Disclaimer present: `disclaimer: true` in frontmatter; the disclaimer component and `/editorial-policy` link render from the article template (per Spec.md / SEO-GEO-STRATEGY.md). PASS.
- No accounts, login, paywall or tracking language. PASS.
- No stock photography, no AI-generated faces: `hero-brief.md` specifies a real photo of Yumi when supplied, otherwise the labelled placeholder frame ("Photo of Yumi — to be supplied") at the frontmatter path — no stock photo, no generated face, no text baked into an image. PASS (see publishing note in Observations: the placeholder/real photo file itself does not exist in the repo yet).

## C. Facts & sources — PASS

Every figure in the draft was spot-checked against `research-brief.md` (values, dates, scope). All match:

- 25x rule: S$60,000 → ~S$1.5m; S$120,000 → ~S$3m (brief, arithmetic illustration). PASS.
- Bengen 1994: ~4% first-year, worst case ~4.15%, inflation-adjusted, every 30-year US period from 1926, ~50/50 US stock/bond (brief Fact 1). PASS.
- Trinity 1998: similar conclusion, before taxes and transaction costs, 30 years (brief Fact 2). PASS.
- Morningstar 3.7% in 2024, down from 4.0% in 2023, **with both round-2 scope qualifiers present**: "for a 30-year horizon, at a 90% probability of success" (brief Fact 3). Arithmetic verified: S$60,000 ÷ 3.7% ≈ S$1.62m vs S$1.5m = +8.1% ("roughly 8% more"). The Morningstar page itself was re-fetched this round and confirms 3.7%, 90% success, 30-year horizon, down from 4.0%, data as of 30 September 2024. PASS — round-2 finding confirmed fixed, no new figure added by the repair.
- Life expectancy 83.9 years in 2025 (brief Fact 4); "Reaching FI at 45 is a 40-year plan" matches the brief's own framing (83.9 − 45 ≈ 39). PASS.
- MAS Core Inflation 0.7% and CPI-All Items 0.9% for 2025; headline peaked at 6.1% in 2022 (brief Fact 5). PASS.
- Kitces sequence risk: driver is real returns over the first decade, not the first year or two (brief Fact 8). PASS.
- CPF LIFE table (members turning 55 in 2026, male, Standard Plan): BRS S$110,200 → ~S$950/mo; FRS S$220,400 → ~S$1,780/mo; ERS S$440,800 → ~S$3,440/mo (brief Fact 7). PASS.
- CPF LIFE deferral: up to 7% per year, to about 35% by 70; FRS ~S$1,780 from 65 vs ~S$2,380 from 70, "roughly S$600 more a month" (2,380 − 1,780 = 600; +33.7%, consistent with "about 35%") (brief Fact 7). PASS.
- Standard Plan "do not protect you from inflation" — CPF Board's own words (brief Fact 7). PASS.
- SRS cap S$15,300/year for Citizens/PRs; all reliefs share an overall S$80,000 cap (brief Fact 10, IRAS). PASS.
- Retirement age 64 / re-employment age 69 from 1 July 2026; 65 and 70 announced by 2030 (brief Fact 9). PASS.
- No UNVERIFIED brief item appears as fact: grep 0 hits for `4.7%`, `3.9%`, `Singapore safe withdrawal`, `one more year syndrome` (the feeling is named only as "a familiar feeling… one more year, just to be safe", with no prevalence figure, per the psychology note). No invented statistics, quotes or dates found. PASS.
- Psychology note's biases: loss aversion ("losses feeling roughly twice as painful as equivalent gains feel good"), anchoring, overconfidence ("treating a historical backtest as a promise"), present bias — each named in the draft with a one-line definition, all supported by the brief. No herding or mental accounting added, as instructed. PASS. (Observation: the note's fifth bias, status quo bias, is not named by term in the draft; the "one more year" feeling it describes is present in exploratory wording. The checklist requires the biases that appear to be supported and defined — satisfied — not that every note bias be named. Not a failed check.)

## D. Visuals — PASS

- BarChart `data` prop is a JSON **string** and parses: `{"series":["Monthly payout (S$ per month)"],"groups":[{"label":"From age 65","values":[1780]},{"label":"From age 70","values":[2380]}]}`. PASS.
- The BarChart block in the draft is **byte-identical** to the block in `chart-spec.md` (verified mechanically). Values 1780 / 2380 match the draft's CPF LIFE table and brief Fact 7 exactly. PASS.
- `unit=""` is set explicitly, per the known BarChart defect note (default `unit="%"` would render "1780%"). PASS.
- Chart has a caption (FRS S$220,400) and a note carrying the deferral trade-off ("five years without that payout… this is not a default"), the CPF Board inflation quote, and the sources. The charted figures are CPF Board estimates, not illustrations, so no "illustrative" label is required; the draft's illustrative figures (25x, 3.7% vs 4%) are correctly not charted. PASS.
- One chart only, within the opinion style's maximum of one. PASS.
- No text inside an image that the article does not also state in words (chart excepted — values are in the SVG, caption and note). PASS.

## E. SEO / GEO — PASS

- Title unique (not among the 7 published titles) and description unique (not among the 7 published descriptions), both written for a human scanning results. PASS.
- Opens with a 2–4 sentence direct answer: the first paragraph is 3 sentences and states the stance outright. PASS.
- Related reading links to the pillar hub (`/life-and-money`) + 2 sibling articles (`/articles/lifestyle-and-legacy-planning`, `/articles/fat-fire-vs-lean-fire`) — all three resolve: the hub route exists in `app/(marketing)/life-and-money`, and both sibling files exist in `content/articles/`. PASS.
- Exactly one H1, matching the title's intent: the body contains no `# ` heading; the article template (`app/(marketing)/articles/[slug]/page.tsx`, line 108) renders exactly one `<h1>` from the frontmatter title. PASS.
- Dates real and visible: `publishedAt` / `updatedAt` are both `2026-11-25` (today), real dates rendered by the template on the article page. PASS.
- `ogImage: ""` is the confirmed intended fallback, not an omission: `lib/seo.ts` `articleOgImage` returns the dynamic `/api/og` 1200×630 image when `ogImage` is empty, and all 7 published articles use `ogImage: ""` the same way. PASS.

## F. Read-through — PASS

- Read the draft end to end: no sentence a reader would trip over; jargon is defined inline on first use (FI, 25x rule, sequence-of-returns risk, CPF LIFE, SRS, Standard Plan). PASS.
- Tone is empathetic and exploratory; nothing shames or pressures the reader. The psychology note's flagged script sentences remain repaired: the close is first-person ("I would keep working, work I choose, for as long as it still feels chosen. For someone else, the honest answer might be different."); "something is off" became the verbatim reframe ("that is worth noticing…"); the "chosen" test carries the qualifier "Chosen is a direction, not a daily feeling — the question is the pattern over time, not a single bad week." The counter-argument is given full weight ("Valuing time now is a legitimate preference, not a flaw") and the piece ends on the question, not an instruction. PASS.
- Takeaway clear in one sentence: "I would keep working, work I choose, for as long as it still feels chosen." PASS.

## Link verification (mechanical, this round)

External links in the draft (9) — HTTP HEAD via curl unless noted:

| Link | Status |
|---|---|
| Bindler — FIRE calculator / 4% rule | 200 |
| Morningstar — Safe Retirement Spending Rate 2025 | 403 via curl (bot-block), **confirmed live via page fetch**: page text retrieved, confirms 3.7% / 90% / 30-year / down from 4.0% |
| DOS Complete Life Tables 2024–2025 (SGPC PDF) | 200 |
| MAS/MTI Consumer Price Developments Dec 2025 (PDF) | 200 |
| Endowus — inflation and retirement savings | 200 |
| Kitces — sequence of return risk | 200 |
| CPF Board — retirement sum | 200 |
| CPF Board — complete guide to retirement planning | 200 |
| IRAS — SRS contributions | 200 |

Internal links (3): `/life-and-money`, `/articles/lifestyle-and-legacy-planning`, `/articles/fat-fire-vs-lean-fire` — all resolve to real routes/files. PASS.

## Observations (not findings — no repair required)

1. **Hero image file:** `public/images/articles/` contains no file for this article yet. `hero-brief.md` specifies the labelled placeholder frame at the frontmatter path until Yumi supplies a real photo. This is a publishing-time asset step, not a draft defect; the frontmatter path is correct and consistent with the brief.
2. **Morningstar "base case" / data date:** brief Fact 3 also carries "(base case, data as of 30 September 2024)". The draft carries the two scope qualifiers the round-2 fix prescribed (horizon, probability); "base case" is a methodology label that does not change the figure's meaning for the reader. Consistent with the round-2 treatment of the life-expectancy "preliminary" qualifier (brief Fact 4 gives 83.9 years as preliminary data; the draft states the figure without "preliminary" — value, date and source match).
3. **Inline link coverage:** the Bengen sentence and the retirement-age sentence carry no inline link of their own (the Bindler link sits on the adjacent Trinity sentence and covers the 4% rule). Every figure is sourced in the brief with a named source, so this is not a "figure with no source" — at most a nicety.
4. **Word-count method:** the naive raw count (1,105) is 5 over the ceiling only because it counts BarChart JSON tokens, JSX syntax and long source URLs as words. The reader-facing count (1,093 including chart caption + note; 982 prose) is inside 700–1,100. Judged by the prose/rendered count, as in rounds 1–2.

## Failed checks

None.

## Blockers

None. No invented statistic, no hard-rule violation, no unverifiable fact. The round-2 finding (Morningstar scope qualifiers) is fixed and verified, and nothing new was introduced by the repair.

## Recommendation

**ACCEPT.** The draft may be collected into `agent-workflow/drafts/continue-working-after-financial-independence/` as an accepted draft. Publishing (moving it to `content/articles/`, supplying the hero photo/placeholder file, regenerating `llms.txt` / `llms-full.txt`) remains a separate human decision.
