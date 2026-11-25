# Acceptance Report — "When You Have Enough Money, What Are You Actually Optimising For?"

- **Role:** Acceptance Test (role card 7), the last gate — verification round 2 of 3
- **Draft reviewed:** `article-draft.mdx` (opinion style, pillar `wealth-optimisation`, slug `when-you-have-enough-money-what-are-you-optimising-for`), revised after round 1
- **Inputs read:** `research-brief.md`, `script-draft.md`, `psychology-note.md`, `hero-brief.md`, `risk-review.md`, `Spec.md`, `SEO-GEO-STRATEGY.md`, `agent-workflow/README.md`, `roles.md`, `styles.json`, `acceptance-test.md`, plus the round-1 `acceptance-report.md` for the repair check
- **Note on `chart-spec.md`:** the file does not exist. The Illustrator documented why in `hero-brief.md`: no chart is needed — the draft's numbers are already in the CPF table and in prose, and the opinion style allows at most one optional chart. No `BarChart` in the draft, no chart data to verify; this is not a failure.
- **Verdict: PASSED** — all checks in sections A–F pass. All three round-1 findings are fixed (see §G). The risk review for this round says `passed=true` with 0 findings and 0 blockers; this gate agrees with its verdict and folds it in.

## A. Frontmatter & structure — PASS

- Frontmatter parses (YAML): title, description, slug, pillar, tags, publishedAt, updatedAt, author `yumi`, heroImage, ogImage, disclaimer `true` — all present.
- Description is 132 characters (≤160).
- Slug `when-you-have-enough-money-what-are-you-optimising-for` is lowercase, hyphenated, and unique — no existing article in `content/articles/` uses it (checked against all seven).
- Pillar `wealth-optimisation` is one of the six in `content/site.ts`.
- Dates `2026-11-25` / `2026-11-25` are real (today's date).
- Word count: **1,062 words** by `wc -w` on the body (frontmatter excluded) — inside the opinion range of 700–1,100. (A whitespace-token split gives 1,088, also inside.)
- Structure followed in order: stance in the first paragraph → why I hold it, with the facts that support it → the honest counter-argument → what I would watch next → Related reading.
- `ogImage` is empty (`""`) — this matches all seven existing published articles, and the dynamic `/api/og` route is the documented fallback per SEO-GEO-STRATEGY.md. Not a failure.
- Not the `script` style — the script-output check does not apply.

## B. Content rules (hard rules from Spec.md) — PASS

Mechanical grep over the draft (case-insensitive):

| Gate | Result |
|---|---|
| "AI-powered" | 0 hits |
| "personalised" / "personalized" | 0 hits |
| "you should" | 0 hits |
| "you must" | 0 hits |
| "you need to" | 1 hit — see false-positive note below |
| "noindex" / "nofollow" | 0 hits |
| login / paywall / "sign up" / subscribe | 0 hits |

- No specific product recommendations; no target returns (the 4% rule from brief F17 is correctly left out); no tax or legal advice (CPF sums/payouts stated as facts from the CPF Board; brief F9 SRS material correctly not used as advice).
- Disclaimer present (`disclaimer: true` in frontmatter; the disclaimer component renders automatically on article pages).
- Hero brief specifies the labelled placeholder frame until a real photo of Yumi is supplied — no stock photography, no AI-generated face.

**False positives (not failures):**
- The single "you need to" hit is inside a Related reading link title — `[How Much Wealth Do You Need to Retire Comfortably in Singapore?](/articles/how-much-wealth-retire-singapore)` — the existing published article's title, not a directive authored by this draft. The link text must stay accurate.
- The word "tracked" appears once only as the verb in "tracked 268 Harvard sophomores" (Harvard Study description), not as site tracking language.

## C. Facts & sources — PASS

Verified figure-by-figure against the research brief (agreeing with the risk review's table); every value matches:

- CPF sums BRS S$110,200 / FRS S$220,400 / ERS S$440,800 and estimated CPF LIFE payouts S$950 / S$1,780 / S$3,440 (male, Standard Plan, 4% assumption) — exact vs brief F1, caveats stated.
- FRS→ERS arithmetic: extra S$220,400, payout lift S$1,660/month — exact vs brief F2, presented as arithmetic.
- Median household market income S$12,446/month in 2025; S$4,160 per member; preliminary; broader 2025 definition — exact vs F4/F5.
- CPF sums rise ~3.5% a year **from 2023 to 2027** — exact vs F3, window now stated (round-1 Finding 1 fixed).
- Killingsworth et al. 2023: 33,391 US adults; flattening above ~US$100,000 only for the least happy 20%; happier majority kept rising with log income up to the US$500,000 sample limit — exact vs F12, both halves stated in the same paragraph.
- Hedonic treadmill (Brickman & Campbell 1971) with Diener et al. (2006) revision — exact vs F16.
- Whillans et al. 2017: 6,271 people, four countries, incl. 818 millionaires; time-saving purchase happier than material one — exact vs F14.
- Harvard Study: since 1938; 268 Harvard sophomores; 456 inner-city Boston men; Waldinger quote exact — vs F13.
- Dunn et al. 2008: as little as US$5 on someone else, measurable happiness lift that day — exact vs F15. The draft links the correct PubMed URL (`https://pubmed.ncbi.nlm.nih.gov/18356530/`); the brief's F15 URL is malformed (`pubmed.ncbi.nlm.nih.gov:443/...`).
- Life expectancy 83.9 years in 2025 **(preliminary)** — exact vs F6, label now present (round-1 Finding 3 fixed). Healthy life expectancy 73.6 in 2021 against 83.2 overall; MOH gap 11.2 years in 2023, now distinguished as "on the Ministry of Health's measure" (round-1 Finding 2 fixed) — vs F7.
- Retirement age 63 → 64 on 1 July 2026; rises to 65 from 1 January 2029 — exact vs F8.
- No UNVERIFIED item appears as fact: no single "freedom number", no Singapore working-hours claim, no invented quotes, no 4% rule as a safe rate.
- Psychology note's biases are exactly the ones the evidence supports — anchoring, present bias, status quo bias, mental accounting, loss aversion — each with a one-line definition in the draft; overconfidence and herding correctly not claimed.

**Link resolution (checked mechanically in this round):**

- Internal links (6): `/wealth-optimisation` (pillar hub exists in `content/site.ts`), `/articles/diversified-portfolio-long-term-wealth`, `/articles/multi-asset-portfolio-construction`, `/articles/fat-fire-vs-lean-fire`, `/articles/how-much-wealth-retire-singapore` (×2) — all four sibling files exist in `content/articles/`. All resolve.
- External links (10): 9 returned HTTP 200/203 by curl with a browser User-Agent (CPF, SingStat PDF, Illinois Diener PDF, PMC, Harvard Gazette, PubMed, SingStat life tables, MOH, MOM). PNAS returned no response to curl (bot-gating), but a web search confirms the exact draft URL (`https://www.pnas.org/doi/full/10.1073/pnas.2208661120?cookieSet=1`) is the live PNAS page for Killingsworth, Kahneman & Mellers (2023), "Income and emotional well-being: A conflict resolved", March 1, 2023, 120 (10) e2208661120. All 10 named sources are linked and resolve.

## D. Visuals — PASS (nothing to check)

- No `BarChart` in the draft and no `chart-spec.md` — the CPF table carries the numbers and nothing in the draft contradicts the brief. No JSON-string prop to parse.
- The CPF table's values match the draft's prose and the brief exactly (F1/F2).
- Hero placeholder frame carries only the article title and the "Photo of Yumi — to be supplied" label, both stated in the article — no text inside an image that the article does not also state in words.

## E. SEO / GEO — PASS

- Title unique (no existing article shares it); description unique (checked against all seven existing articles); both written for a human scanning results.
- Opens with a 4-sentence stance/direct answer in the first paragraph (opinion structure: stance first; within the 2–4 sentence direct-answer rule).
- Related reading links to the pillar hub + 4 sibling articles; every link resolves (see §C).
- Exactly one H1: the body contains no `#` heading — the H1 is the frontmatter title rendered by the article layout, consistent with all seven existing published articles (none of which has an H1 in the body).
- Dates (published/updated) are real and in the frontmatter; the layout renders them on the page per the site convention.

## F. Read-through — PASS

- Read aloud: no sentence a reader would trip over; jargon is defined in one line each (anchoring, present bias, status quo bias, mental accounting, loss aversion, hedonic treadmill).
- Tone is empathetic and exploratory; all seven psychology-note reframes remain applied (verified by the risk review); nothing shames or pressures the reader; the privilege acknowledgement and four-limb counter-argument are present in full.
- Takeaway clear in one sentence: "My view: once enough is covered, time is the thing I would rather optimise for."

## G. Round-1 repair check — all three findings fixed

- **Finding 1 (fixed):** "the figures move: the sums rise by about 3.5% a year from 2023 to 2027 (same CPF Board page)." — the 2023–2027 window from brief F3 is now stated. Verified verbatim.
- **Finding 2 (fixed):** "…roughly a decade in less than full health; on the Ministry of Health's measure, the gap was 11.2 years in 2023." — the WHO 2021 and MOH 2023 measures are now distinguished. Verified verbatim.
- **Finding 3 (fixed):** "Life expectancy here was 83.9 years in 2025 (preliminary)…" — the brief's "(preliminary)" label from F6 is now present. Verified verbatim.
- The repair added ~6 words (1,056 → 1,062 by `wc -w`); the piece remains inside the 700–1,100 opinion range with 38 words of headroom. No new issue introduced.

## Failed checks

None.

## Feedback

None — no fixes needed. The draft is accepted.

## Blockers

None.
