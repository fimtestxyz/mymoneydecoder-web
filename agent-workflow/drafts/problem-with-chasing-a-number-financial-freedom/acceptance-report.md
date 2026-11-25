# Acceptance Report — Round 3 of 3 (final gate)

- **Article:** "The Problem With Chasing a Number for Financial Freedom"
- **Slug:** `problem-with-chasing-a-number-financial-freedom`
- **Style:** opinion (700–1,100 words) · Pillar: `fire-and-freedom`
- **Files tested:** `article-draft.mdx`, `research-brief.md`, `script-draft.md`,
  `psychology-note.md`, `chart-spec.md`, `hero-brief.md`, `risk-review.md`
- **Rules applied:** `Spec.md` hard rules (non-negotiable), `SEO-GEO-STRATEGY.md`,
  `agent-workflow/acceptance-test.md` §§A–F, `agent-workflow/styles.json` (opinion)
- **Date tested:** 2026-11-25
- **Verdict:** **PASSED** — all checks A–F pass. 0 failed checks, 0 blockers.

## Risk review folded in

Round-3 risk review verdict: **passed=true, 0 findings, 0 blockers.** Its
round-2 finding (an imperative instruction in the counter-argument) is
verified fixed in this draft: the sentence now reads "I admit that freely:
one way to hold it is lightly — re-checked now and then, and paired with a
spending plan that can bend." — the psychology note's reframe 5, offered as
an option, not a directive. This acceptance run re-verified figures, greps,
chart arithmetic and every link mechanically from scratch; nothing was
carried over from earlier rounds. This gate agrees with the risk review in
full.

## A. Frontmatter & structure — PASS

- Frontmatter parses (YAML): title, description, slug, pillar, tags,
  publishedAt, updatedAt, author `yumi`, heroImage, ogImage, disclaimer
  `true`. All present.
- Description: **155 characters** (≤160). ✓
- Slug `problem-with-chasing-a-number-financial-freedom`: lowercase,
  hyphenated; no existing article in `content/articles/` uses it (7
  existing articles checked). ✓
- Pillar `fire-and-freedom` is one of the six `PillarSlug` values in
  `content/site.ts` (wealth-foundations, wealth-intelligence,
  fire-and-freedom, wealth-optimisation, wealth-preservation,
  life-and-money). ✓
- Body word count: **1,058 words** (prose-only whitespace-split count;
  frontmatter, link URLs and the BarChart JSON block excluded) — inside
  the opinion range 700–1,100. (Note: the repair brief assumed the
  rewording "adds no words", but the reworded sentence grows from 16 to
  21 tokens, so the count is 1,058, not 1,053. Still inside range; verdict
  unaffected.) ✓
- Structure follows the opinion style in order: stance in the first
  paragraph → why I hold it, with the facts that support it → the honest
  counter-argument → what I would watch next → Related reading. ✓
- Not the `script` style; no `script.md` output applies. ✓

## B. Content rules (hard rules from Spec.md) — PASS

- Grep gates clean: zero hits for `AI-powered`, `personalised`,
  `personalized`, `you should`, `you must`, `login`, `paywall`,
  `subscrib`, `tax advice`, `AI-generated`.
- The single `you need to` hit is the Related-reading link title "How
  Much Wealth Do You Need to Retire Comfortably in Singapore?" — a
  sibling-article title, not a directive in the body.
- The only `must` hits are non-directive ("change what the portfolio
  must cover" — about the portfolio, not an instruction to the reader).
- No specific product recommendations; no target returns. Withdrawal
  rates (4%, 3.9%, 3.5%, 3.3%, 2.9%) are discussed as published research
  findings with named sources, and the draft guards against a new target:
  "S$2.07 million is not the new correct number" and "arithmetic, not
  market data, and not a new target".
- No tax or legal advice. "Tax-deferred accounts" is a factual
  description of the Bengen study's assumptions (brief F1), not advice.
- Disclaimer present: `disclaimer: true` in frontmatter; the
  `/editorial-policy` link renders via the article template per Spec.md. ✓
- No accounts, login, paywall or tracking language; zero `utm_` / `cid=`
  parameters in source links (the CPF links are the clean canonical URLs).
- No stock photography, no AI-generated faces: no image is embedded in
  the draft; `heroImage` is a path and the hero brief specifies a real
  photo of Yumi or the site's labelled branded placeholder frame — never
  a stock photo or an AI face. The `ArticleHeroImage` component renders
  the branded placeholder while the file is absent.

## C. Facts & sources — PASS

Every figure in the draft traces to the brief with the same value and
date:

| Draft figure | Brief fact | Match |
|---|---|---|
| Bengen, Oct 1994, *Journal of Financial Planning*, US data from 1926, 50/50 portfolio, 30-year horizon, highest surviving rate ~4.15% rounded to 4%, no fees, tax-deferred | F1 | ✓ |
| Pfau, 17 developed markets 1900–2008; only US, Canada, Sweden, Denmark sustained 4%+; Japan 0.47% | F6 | ✓ |
| Morningstar 2025 base case 3.9% for 30 years (90% success); 3.5% / 35 yrs, 3.3% / 40 yrs, 2.9% / 50 yrs | F3, F4 | ✓ |
| Resident aged 65 in 2025 can expect to live to 86.6; about half live longer | F11 | ✓ |
| Retiring at 40 could mean 45 years or more | Derived arithmetic (F11) | ✓ |
| S$60,000/yr → ~S$1.50m at 4%; ~S$2.07m at 2.9%; S$48,000/yr → ~S$1.20m | Derived arithmetic, labelled "arithmetic, not market data" | ✓ |
| Average monthly household expenditure S$5,931 in 2023; housing, food, transport 63.2% | F16, labelled "For context — not a personal budget" | ✓ |
| Real returns over the first decade matter most; a bad first decade breaks a fixed-spending plan | F8 | ✓ |
| Flexible spending: start at up to 5.7% vs 3.9% fixed | F5 | ✓ |
| CPF FRS S$220,400 (turning 55 in 2026); ~S$1,780/month from 65 (male member, 4% interest); ~S$21,360/year | F12, with the qualifier intact | ✓ |
| Payouts can start 65–70, rising up to 7% per year deferred | F14 | ✓ |
| FIRE roots: *Your Money or Your Life* (1992), *Early Retirement Extreme* (2010), Mr. Money Mustache (2011), millennials in the 2010s | F9 | ✓ |
| Morningstar 2025 base case 3.9% "sits close to 4%" | F3 | ✓ |

- Dates correct for the figures they describe: Bengen 1994, Pfau
  1900–2008, Morningstar 2025, SingStat 2024–2025, HES 2023, CPF 2026
  cohort — all stated with their dates, none presented as timeless.
- No UNVERIFIED material presented as fact. The draft states "no
  Singapore-specific safe withdrawal rate exists" — the brief's UNVERIFIED
  point stated correctly as an absence, not a rate. No claim about how
  many Singaporeans chase a FIRE number, no Bengen 4.7% revision, no
  long-run Singapore inflation claim, no healthcare-cost figure.
- Yumi's banking observation is framed as observation, not a finding:
  "In twenty years in banking, I have watched people reach their number
  and find the feeling they expected didn't arrive with it." — per the
  brief's UNVERIFIED rule and the psychology note's reframe 1.
- Every named source is linked and resolves: 11 distinct external URLs
  checked this round — 10 returned HTTP 200 via curl GET (Wikipedia 4%
  rule, Stanford/Sharpe PDF, Investment Labs, Morningstar 2025 PDF, both
  SingStat pages, Kitces, both CPF pages, Wikipedia FIRE movement). The
  remaining one, the Morningstar early-retirement article, returned 403
  to curl (bot protection) but was confirmed live via a page fetch
  (HTTP 200, real page) and its text corroborates the 3.5% / 3.3% / 2.9%
  horizon figures (F4).
- Psychology note's biases are the ones the evidence supports, each
  defined in one line: anchoring (carried in the draft — "The mind keeps
  returning to the first round number it heard — anchoring, which works
  on bankers too"), overconfidence, mental accounting, status quo bias,
  loss aversion (flagged as a risk, not a finding), present bias
  (honestly framed as why the number *helps*). Herding is explicitly not
  claimed. All six reframes from the psychology note are applied in the
  draft.

## D. Visuals — PASS

- Exactly one chart (opinion style allows at most one). Chart data
  matches the draft's numbers, the brief's chart suggestion and the
  chart-spec exactly.
- BarChart data is a JSON **string** prop and parses as JSON:
  `{"series":["Portfolio (S$ thousands)"],"groups":[{"label":"4.0% · 30 yrs","values":[1500]},{"label":"3.9% · 30 yrs","values":[1538]},{"label":"3.5% · 35 yrs","values":[1714]},{"label":"3.3% · 40 yrs","values":[1818]},{"label":"2.9% · 50 yrs","values":[2069]}]}`.
  Re-derived mechanically: 60,000 ÷ rate, rounded to the nearest S$1,000
  — 1500 / 1538 / 1714 / 1818 / 2069, all match.
- `unit=""` is set, so the known BarChart default-"%" defect cannot render
  dollar values as percentages (`components/BarChart.tsx` line 32:
  `unit = "%"` default; the draft overrides it). Caption ("The same
  S$60,000 a year, five numbers") and note ("Illustrative arithmetic —
  not market data. Values in S$ thousands.") match the chart-spec
  verbatim.
- No text inside an image that the article does not also state in words
  (charts excepted — values are in the SVG and caption, and the headline
  figures S$1.50m / S$2.07m appear in the prose).

## E. SEO / GEO — PASS

- Title unique across the 7 existing articles; description unique (no
  duplicate descriptions among existing articles). Both written for a
  human scanning results. ✓
- Opening: the opinion style opens with the stance in the first paragraph
  (3 sentences, stance stated plainly), per the brief's explicit
  instruction that the opinion draft opens with the stance, not a
  direct-answer paragraph. Stance is clear in the first paragraph. ✓
- Related reading links to the pillar hub (`/fire-and-freedom` — route
  exists at `app/(marketing)/fire-and-freedom`) plus 2 sibling articles
  (`/articles/fat-fire-vs-lean-fire` and
  `/articles/how-much-wealth-retire-singapore` — both files exist in
  `content/articles/`, titles match the draft's link text). ✓
- Exactly one H1, matching the title's intent. ✓
- Dates are real and visible in the draft: publishedAt and updatedAt
  `2026-11-25` (today), in frontmatter. ✓
- `ogImage` is empty in frontmatter: per `SEO-GEO-STRATEGY.md` the
  dynamic `/api/og` route supplies the 1200×630 image when no static
  image exists; the route exists (`app/api/og/route.tsx`, 1200×630).

## F. Read-through — PASS

- Read through in full: no sentence a reader would trip over; jargon is
  explained in one line where it appears ("A withdrawal rate is the
  share taken out each year"; "That is sequence-of-returns risk, and a
  number fixed on day one cannot know which decade it gets").
- Tone is empathetic and exploratory; nothing shames or pressures the
  reader. The counter-argument carries real weight; "What I would watch
  next" uses first-person Yumi items rather than reader instructions;
  the close is a genuine question ("if the number stopped being the
  finish line, what would your money be for?") with no answer supplied
  on the reader's behalf.
- Takeaway is clear in one sentence: "A number is a planning aid;
  freedom is a range, a plan that can bend, and a life already learning
  to be enjoyed."

## Failed checks

None.

## Blockers

None.

## Mechanical verification log

- Frontmatter parsed (YAML); description 155 chars; body word count 1,058
  (prose only, frontmatter / link URLs / BarChart JSON excluded).
- BarChart JSON string prop parsed as JSON; values `[1500, 1538, 1714,
  1818, 2069]` re-derived from 60,000 ÷ rate — all match.
- Grep gates: `AI-powered` 0, `personalised`/`personalized` 0,
  `you should` 0, `you must` 0, `login` 0, `paywall` 0, `subscrib` 0,
  `tax advice` 0, `AI-generated` 0. `you need to` 1 hit — sibling-article
  title only. `one way to hold it is lightly` 1 hit — the fixed sentence.
- External links: 11 distinct URLs; 10 × HTTP 200 (curl GET), 1 × 403
  to curl (Morningstar article page) confirmed live via page fetch,
  figures corroborated in the fetched text.
- Internal links: `/fire-and-freedom`, `/articles/fat-fire-vs-lean-fire`,
  `/articles/how-much-wealth-retire-singapore` — all resolve to real
  pages in the repo.
- Slug uniqueness: grep across `content/articles/` — no existing article
  uses `problem-with-chasing-a-number-financial-freedom`.

## Pre-deploy notes (not failures — outside this gate's scope)

- The chart-spec asks for a live check that the BarChart renders dollar
  values without the "%" suffix; the draft sets `unit=""`, which is the
  code-level fix, but a live render should be confirmed at deploy time
  (the known defect was a render-time issue).
- `ogImage` is empty, so the dynamic `/api/og` route must return a real
  1200×630 PNG for this slug before deploy, per the site's verification
  checklist.
- The hero image file `/images/articles/chasing-a-number.jpg` does not
  yet exist; the `ArticleHeroImage` component renders the branded
  placeholder until Yumi supplies a real photo — as prescribed.
