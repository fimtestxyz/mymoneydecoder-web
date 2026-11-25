# Acceptance Report — Round 2 — "Is S$1 Million Enough for Early Retirement in Singapore?"

- **Article slug:** `is-one-million-enough-early-retirement-singapore`
- **Pillar / style:** `fire-and-freedom` / explainer
- **Files tested:** `article-draft.mdx`, `research-brief.md`, `script-draft.md`, `psychology-note.md`, `chart-spec.md`, `hero-brief.md`, `risk-review.md`
- **Rules applied:** `acceptance-test.md` §§A–F; hard rules in `Spec.md` (non-negotiable); `SEO-GEO-STRATEGY.md`; `styles.json` (explainer)
- **Risk review folded in:** round 2 risk review verdict was **PASS — 0 findings, 0 blockers**. This gate independently re-ran every check and concurs.
- **Verdict: PASS.** No findings, no blockers. The draft is accepted.

## Mechanical verification performed

- Frontmatter parsed; description length counted (155 chars); body word count counted (1,354 words, `body.split()`); H1s counted (1); BarChart `data` string parsed as JSON; every link in the draft extracted and checked.
- External links: 7 of 8 returned HTTP 200 via direct fetch (Wikipedia 4% rule, Kiplinger ×2, Money.com, SingStat life tables, CPF retirement sum, CNA CPI, CPF healthcare). DollarsAndSense returned 403 to the scripted fetcher (bot-block) but the page was fetched live in the browser and its figures — S$1,383.60 average and the full flat-type table (S$892.70 / S$1,058.30 / S$1,159.10 / S$1,464 / S$2,840.30 / S$2,444.20) — match the draft exactly.
- Internal links: `/fire-and-freedom` is a real pillar hub (`app/(marketing)/fire-and-freedom/page.tsx`, listed in `content/site.ts`); `/articles/fat-fire-vs-lean-fire` and `/articles/how-much-wealth-retire-singapore` both exist in `content/articles/`.
- Grep gates on the draft: `AI-powered` 0, `personalised`/`personalized` 0, `you should` 0, `you must` 0, `noindex`/`nofollow` 0, `Illustrator:` 0, `work out what` 0, `compare it with` 0, `modest` 0, `frugal` 0, `condo lifestyle` 0. The only `you need to` hit is the capitalised title of the linked sibling article ("How Much Wealth Do You Need to Retire Comfortably in Singapore?") — a link label, not a directive in the draft's voice.
- Slug uniqueness: no existing article in `content/articles/` uses `is-one-million-enough-early-retirement-singapore`; title is unique against all 7 published titles; description is unique against all 7 published descriptions.

## Round-1 findings — verified repaired

### Repair 1 — Chart note parenthetical removed (round-1 Finding 1) — FIXED
- Current draft `BarChart` `note` prop: "First-year amounts before inflation adjustment. Retiree figure: non-employed households aged 65 and over, HES 2023. Values in S$ per month."
- The internal remark `(Illustrator: unit renders as a suffix, so it is blank here.)` is gone — grep for `Illustrator:` returns 0 hits in both `article-draft.mdx` and `chart-spec.md`.
- The chart spec's quoted note now matches the draft verbatim. The note reads as reader-facing text. `unit=""` is retained (correct workaround for the known BarChart "%"-default defect).

### Repair 2 — Closing paragraph rephrased to the psychology note's question form (round-1 Finding 2) — FIXED
- Current closing sentence: "One approach is to start from the other end: what would a month in your life actually cost, compared with the S$2,500–S$3,333 a month S$1 million pays — and which parts of that cost matter most to you?"
- The three imperatives ("work out… compare… see…") are gone (grep: 0 hits for "work out what" / "compare it with"). The sentence is now the exploratory question the psychology note (§2, reframe 1) prescribed, with no directive phrasing about money.
- Word count is 1,354 (round 1: 1,367) — the repair was net-negative by 13 words, still inside the 900–1,400 explainer range.

### Round-1 Finding 3 (`ogImage: ""`) — NOT sustained (concurring with acceptance round 1 and risk review round 2)
- `lib/seo.ts` `articleOgImage()` falls back to the dynamic `/api/og` route (1200×630) when `ogImage` is empty; `SEO-GEO-STRATEGY.md` states the OG rule as "dynamic `/api/og` route when no static image"; all 7 published articles carry `ogImage: ""`. The empty value is the site's established convention, not a defect.

## A. Frontmatter & structure — PASS

- [x] Frontmatter parses: title, description (155 chars, ≤160), slug, pillar `fire-and-freedom` (one of the six in `content/site.ts`), tags (5), publishedAt `2026-11-25`, updatedAt `2026-11-25`, author `yumi`, heroImage, ogImage, disclaimer `true` — all present.
- [x] Slug is lowercase, hyphenated, unique.
- [x] Word count 1,354 — inside the explainer range 900–1,400.
- [x] Structure follows the explainer order in `styles.json`: 2–4 sentence direct-answer opening → facts as tables/lists with named sources → "What it means" in plain language → Related reading (pillar + 2 siblings).
- [x] Not the `script` style; no `script.md` output required.

**Open item (not a failed check):** `heroImage` points to `/images/articles/one-million-early-retirement.jpg`, a file that does not exist yet — the state the hero brief prescribes (labelled placeholder frame until a real photo of Yumi is supplied). Flagged for the publishing step; it does not block acceptance of the draft.

## B. Content rules (hard rules) — PASS

- [x] No "AI-powered" or "personalised advice" language anywhere (grep clean).
- [x] No specific product recommendations, no target returns. Withdrawal rates (3%, 3.5%, 4%) are presented as research findings (Bengen 1994; Trinity 1998; Morningstar), guarded by "not a guarantee" / "a research finding, not a promise".
- [x] No "you should" directives, no "you must" / "you need to" instructions about money in the draft's own voice (see grep gates above).
- [x] No tax or legal advice.
- [x] Disclaimer present (`disclaimer: true`); the disclaimer component renders automatically on article pages and links to `/editorial-policy`.
- [x] No accounts, login, paywall or tracking language. The only "account" hit is "Retirement Account", the CPF term.
- [x] No stock photography, no AI-generated faces. The hero brief specifies a real photo of Yumi or the labelled placeholder — never a stock photo or generated face.

## C. Facts & sources — PASS

- [x] Every figure in the draft appears in the research brief with the same value and a named source. Re-traced value-for-value against the brief's numbered facts: withdrawal table (F3), Bengen 1994 / worst case ~4.15% (F1), Trinity 1998, US data 1925–1995 (F2), 25×/33× (F4), Morningstar 3.7% (2025) / 3.9% (2026), 90%, 30 years (F5), 40-year ~3.1% → ~S$2,583/mo (F6), life expectancy 83.9 (81.8 men, 86.0 women), age 65 → 86.6 (F7), household spending S$5,931 / S$1,986 per member (F8), retiree S$1,383.60 and all six flat-type figures (F9), housing 29.8% / food 20.0% / transport 13.4% = 63.2%, ownership 87.9% (F10), CPF sums S$110,200 / S$220,400 / S$440,800 and payouts ~S$950 / S$1,780 / S$3,440, defer to 70, up to +7%/yr (F12–F14), sequence example US$773,000 → US$934,000, 72.3% vs 91.8% modelled (F19), CPI 0.9% (2025), 2.4% (2024), 6.1% (2022), 4.8% (2023) (F16), BHS S$79,000 (2026), MediShield Life premiums S$637 / S$903 / S$1,131, max claim S$200,000/yr, healthcare 11% vs 6.7% (F17). The repair touched no figure.
- [x] Every named source is linked and the link resolves (see mechanical verification above; 8 distinct external URLs, all live).
- [x] Dates are correct for the figures they describe: HES 2023 figures labelled 2023; life tables labelled "published 3 June 2026; 2025 figures preliminary"; CPI labelled by year; CPF sums labelled "members turning 55 in 2026". No stale figure presented as current; the 2025 inflation low (0.9%) is explicitly called "one year's reading, not a planning assumption".
- [x] No invented statistics, quotes or dates. No UNVERIFIED item appears as fact: no Singapore safe-withdrawal rate claimed (U1 — stated plainly), no CPF sums projected beyond the 2027 cohort (U3), no long-run inflation planning rate asserted (U4), no Bengen 4.7% revision used (U5/F20), no claim about how many Singaporeans hold S$1m (U6), no Integrated Shield Plan / rider premiums quoted (U7). The 40-year 3.1% rate is labelled "press reporting, not verified against Morningstar's own publication", as the brief requires (F6/U2).
- [x] The psychology note's biases are the ones the evidence supports, each defined in one line: anchoring, loss aversion, present bias, mental accounting, overconfidence, status quo bias. Herding is explicitly *not* named, with the reason given. The draft adopts the note's guards: the S$3,333-is-not-a-salary sentence, the sequence example's rebound (US$934,000) and the word "modelled", "CPF LIFE helps after 65 and not at all before it", and the home as "removes a spending line; it does not add monthly income".

## D. Visuals — PASS

- [x] Every chart's data matches the draft's numbers and the brief exactly: 2500 / 2917 / 3333 / 1384 (F3, F9; S$1,383.60 rounded to S$1,384). One chart only — within the explainer maximum of one.
- [x] BarChart data is a JSON **string** prop and parses as JSON (verified by parsing the extracted string). `unit=""` is the correct workaround for the known BarChart "%"-default defect (per chart-spec.md).
- [x] Every chart has a caption and a reader-facing note; no "illustrative" flag is needed — all four values are sourced or arithmetic from sourced figures. The chart spec's quoted caption and note match the draft verbatim.
- [x] No text inside an image that the article does not also state in words (charts excepted — values are in the SVG and caption). The hero brief specifies no text in the hero image.

## E. SEO / GEO — PASS

- [x] Title unique, description unique, both written for a human scanning results.
- [x] Article opens with a 3-sentence direct answer (conditional, with the conditions named).
- [x] Related reading links to the pillar hub + 2 sibling articles, and every link resolves to a real page (verified above).
- [x] Exactly one H1, matching the title's intent.
- [x] Dates (published/updated 2026-11-25) are real and present in the draft (frontmatter; rendered on the page by the article template).

## F. Read-through — PASS

- [x] Read aloud: no sentence a reader would trip over; jargon is defined in one line where it appears ("investable assets", the 4% rule, sequence of returns, CPF LIFE).
- [x] Tone empathetic and exploratory; nothing shames or pressures the reader. The closing is now the psychology note's reframed question (see Repair 2); no "modest"/"frugal" labels, no "condo lifestyle" identity framing — the takeaway states spending as figures.
- [x] The takeaway is clear in one sentence: "The gap between those two numbers — not the S$1 million itself — is the question early retirement asks."

## Observations (not findings — no action required for this gate)

- The Morningstar 3.7%/3.9% rates are stated without the brief's "for a balanced portfolio" qualifier (F5). The values and the 90%/30-year conditions match the source, so this is a refinement for a future edit, not a figure disagreement or rule break.
- The hero photo remains an open publishing item (labelled placeholder until a real photo of Yumi is supplied), as acceptance round 1 already flagged; it does not block acceptance of the draft.

## Findings

None.

## Blockers

None.

## Recommendation

**Accept the draft.** Both round-1 findings are repaired and verified; no new issue was introduced by the repair; risk review round 2 concurs (passed, 0 findings, 0 blockers). The draft may be collected into `agent-workflow/drafts/is-one-million-enough-early-retirement-singapore/` — publishing remains a separate human decision.
