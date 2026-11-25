# Acceptance Report — Why Fat FIRE Is Really About Lifestyle Design (Round 2 of 3)

- **Article slug:** `why-fat-fire-is-about-lifestyle-design`
- **Style:** opinion (700–1,100 words) · **Pillar:** fire-and-freedom
- **Inputs read:** `article-draft.mdx`, `research-brief.md`, `script-draft.md`, `psychology-note.md`, `hero-brief.md`, `risk-review.md`
- **Rules read:** `Spec.md`, `SEO-GEO-STRATEGY.md`, `agent-workflow/README.md`, `roles.md`, `styles.json`, `acceptance-test.md`
- **Note on inputs:** `chart-spec.md` is absent from the working directory in this round. The draft contains no `BarChart` component, so there is no chart to verify; the F5 arithmetic is carried only as a Markdown table, whose values were checked against brief F5.
- **Verdict: PASSED — 0 failed checks, 0 blockers.** The risk review's verdict for this round (passed=true, 0 findings, 0 blockers) is folded in and confirmed by independent verification below. Both round-1 failures are resolved.

## Round-1 follow-up (both resolved)

### Round-1 Finding 1 — RESOLVED (directive imperative)
The draft now reads, verbatim per the psychology note's prescribed recast:

> "What helped me was swapping the anchor. Instead of letting a round number — US$100,000 a year, US$2.5 million — anchor every later judgement, I start with the week, not the number — one approach is to describe the days first, and only then price them."

First-person stance plus exploratory phrasing ("one approach is…"). No directive remains. Verified by re-reading the draft and by the grep gates below.

### Round-1 Finding 2 — RESOLVED (chart specified but not present)
Fix (b) was taken: `chart-spec.md` is withdrawn and the draft contains no `BarChart`. The brief's chart note says no chart is required and the opinion style allows at most one, so a table-only presentation is compliant. The table's values match brief F5 exactly (US$100,000 → US$2,500,000 at 4%; about US$2,857,000 at 3.5%; arithmetic verified: 100,000 ÷ 0.035 = 2,857,143), and the preceding sentence labels them "arithmetic, not a target for any household", satisfying the psychology note's requirement that the caveat sit in the same sentence or the next. No BarChart JSON string prop exists to parse — nothing to check, nothing that can disagree.

## A. Frontmatter & structure — PASS
- Frontmatter parses (Python regex/YAML-ish parse); all contract fields present: title, description, slug, pillar, tags, publishedAt, updatedAt, author `yumi`, heroImage, ogImage, disclaimer `true`.
- Description is 133 characters (≤160).
- Slug is lowercase, hyphenated, unique — no existing article in `content/articles/` uses it (checked against all 7 files).
- Title is unique across existing articles (checked against all 7 titles).
- Pillar `fire-and-freedom` is one of the six in `content/site.ts` (line 15).
- Word count: **1,099 words** by plain whitespace count of the body — inside the opinion range 700–1,100, but at the ceiling (see note below).
- Structure follows the opinion style in order: stance in the first paragraph → `## Why I hold this view` → `## The honest counter-argument` → `## What I would watch next` → `## Related reading`.

## B. Content rules — PASS
- Grep gates clean: no "AI-powered", "personalised advice", "you should", "you must", "login", "paywall", "sign up", "subscribe", "noindex", "nofollow", "stock photo".
- "you need to" occurs once, only inside the linked sibling article's title ("How Much Wealth Do You Need to Retire Comfortably in Singapore?", file line 61) — a link title, not a directive in this draft's prose. Cleared.
- No product recommendations or target returns: the 4%/3.5% figures are sourced withdrawal rates presented as arithmetic, explicitly "not a target for any household".
- No tax or legal advice: "It says nothing about Singapore inflation, Singapore taxes, or a portfolio held in Singapore dollars" states a limitation of the 4% rule; it is not advice.
- Disclaimer present (`disclaimer: true`); the article page template renders the disclaimer component and links to `/editorial-policy` per Spec.
- Hero brief specifies a real photo of Yumi, or the labelled placeholder until one is supplied; no stock photo, no AI-generated face. The hero image file itself is not yet supplied — the placeholder is the correct state, not a gap.
- `ogImage` is an empty string: confirmed intentional-equivalent — per SEO-GEO-STRATEGY.md the dynamic `/api/og` route covers articles with no static image.

## C. Facts & sources — PASS
- Every figure in the draft appears in the research brief with the same value and a named source (re-verified independently against the risk review's full table): Bengen October 1994 / 30-year / US data from 1926 / ~50/50 mix (F2); Trinity 1998, ~95% of historical 30-year periods, 1926–1995, taxes/costs excluded (F3); Fat FIRE US$100,000+/yr, Lean FIRE ~US$40,000/yr or less, no formal threshold (F4); 25× → US$2,500,000, 3.5% → about US$2,857,000 (F5); life expectancy 83.9 at birth / 86.6 at 65, 2025 preliminary (F6); CPF 2026 cohort BRS S$110,200 / FRS S$220,400 / ERS S$440,800, Standard Plan payouts ~S$950 / S$1,780 / S$3,440 at 4% (F7); household expenditure S$5,931 (2023), housing 29.8% + food 20.0% + transport 13.4% = 63.2% (F12); median household market income S$12,446 (2025) (F11); MAS core inflation 0.7% in 2025 (F13). The "25×" treadmill arithmetic and the "45-year-old retiree faces a longer horizon" line are the brief's own reasoning, not new statistics.
- Every named source is linked and the link resolves: all 9 external URLs returned HTTP 200 (checked 2026-11-25 via curl): Wikipedia FIRE movement, Wikipedia 4% rule, Stock Education 4% rule, Motley Fool, SingStat Complete Life Tables 2024–2025, CPF Board retirement sums, SingStat Household Expenditure Survey 2023, SingStat Key Household Income Trends 2025 (PDF), CNA Consumer Price Developments December 2025.
- Dates are correct for the figures they describe; the 2025 life-expectancy figures are labelled preliminary where the brief says so.
- No UNVERIFIED item from the brief appears as fact: no S$ Fat FIRE threshold or S$ portfolio target; no count/popularity claim for Fat FIRE in Singapore; no happiness/satisfaction claim (the draft explicitly disclaims it: "I make no claim that a designed life guarantees a satisfying one; that was not verified, and it is not what this piece argues"); no revised "safe" withdrawal rate; Yumi's banking-years observation is labelled "a personal observation, not data about most high earners, and it carries no names, figures or quotes."
- Psychology note's biases (anchoring, present bias, status quo bias, loss aversion, mental accounting, overconfidence) are the ones the evidence supports, each defined in one line; herding is correctly not named.

## D. Visuals — PASS
- No chart exists in the draft, so there is no BarChart JSON string prop to parse and no chart data that could disagree. The F5 table matches the brief exactly (see round-1 follow-up above); the caption/caveat requirement is satisfied by the in-sentence "arithmetic, not a target for any household" labelling.
- No text inside an image that the article does not also state in words (no image text; the hero brief forbids text in the image).

## E. SEO / GEO — PASS
- Title and description unique; description written for a human scanning results.
- Article opens with a 4-sentence direct answer (the stance: Fat FIRE is lifestyle design, not a bigger number).
- Related reading links to the pillar hub `/fire-and-freedom` plus 3 sibling articles; all resolve: hub route `app/(marketing)/fire-and-freedom` exists, and all three sibling files exist in `content/articles/` (`fat-fire-vs-lean-fire.mdx`, `how-much-wealth-retire-singapore.mdx`, `lifestyle-and-legacy-planning.mdx`).
- Exactly one H1: the draft body contains no H1 (consistent with all 7 published articles); the article page template renders exactly one `<h1>` from the title.
- Dates are real and visible: publishedAt/updatedAt `2026-11-25` (today).

## F. Read-through — PASS
- Read through in full: no sentence a reader would trip over; jargon (FIRE, 4% rule, CPF LIFE, 25×) is defined in-line on first use.
- Tone is empathetic and exploratory; all six psychology-note reframes remain applied as prescribed, plus the counter-argument's softening landing ("The treadmill is a reason to describe the life first, not a reason to stop saving") and the closing question with "There is no wrong answer". No shaming or pressuring language found.
- The takeaway is clear in one sentence: start with the week, not the number.

## Notes (not failures)

- **Word count is at the ceiling: 1,099 / 1,100.** Inside the range, but any later edit that adds words would exceed it — verify the count mechanically after any change.
- **Minor observation (not a failed check):** the brief notes the 2025 household-income figures (F11) are preliminary, and the draft labels the 2025 life-expectancy figures preliminary but does not carry the same label for the S$12,446 income figure. The figure itself is correct and current, so this does not fail checklist C; a one-word "preliminary" would make it fully consistent with the brief.
- **The withdrawal leaves no file recording the "no chart" decision.** If a later stage expects a `chart-spec.md` in the accepted-draft bundle, a one-line record ("No chart — F5 arithmetic carried as a table only, per brief chart note") would close the loop. This does not affect the verdict: there is no chart whose data could disagree.
- The hero image file `/images/articles/fat-fire-lifestyle-design.jpg` does not exist yet in `public/images/articles/`; the labelled placeholder covers this until Yumi supplies a real photo.
