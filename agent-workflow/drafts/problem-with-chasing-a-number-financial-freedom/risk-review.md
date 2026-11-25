# Risk Review — Round 3 (of 3)

- **Article:** "The Problem With Chasing a Number for Financial Freedom"
- **Slug:** `problem-with-chasing-a-number-financial-freedom`
- **Style:** opinion (700–1,100 words) · Pillar: `fire-and-freedom`
- **Files reviewed:** `article-draft.mdx`, `research-brief.md`, `psychology-note.md`, `chart-spec.md` (plus `hero-brief.md` for the image-provenance note)
- **Rules applied:** hard rules in `Spec.md` (non-negotiable), `SEO-GEO-STRATEGY.md` grep gates, `roles.md` role card 6, `acceptance-test.md` §§B–C where they overlap this gate.
- **Verdict:** **PASSED** — 0 findings, 0 blockers.

## Verdict summary

This is verification round 3 of 3. I re-checked the draft from scratch (figures, greps and chart arithmetic verified mechanically, not carried over from earlier rounds). The round-2 finding — an imperative instruction in the counter-argument — is verified fixed: the sentence now uses the psychology note's exploratory reframe 5 verbatim. No other line changed; no figure, argument, chart or link was touched. Every figure traces to a sourced fact in the brief with the same value, the chart data matches exactly, and the grep gates are clean.

## Round-2 finding — verified fixed

**Imperative instruction in the counter-argument (Spec.md: no "you should" directives; psychology note reframe 5).** The sentence now reads:

> "I admit that freely: one way to hold it is lightly — re-checked now and then, and paired with a spending plan that can bend."

The imperative is gone (grep: zero hits for "hold the number lightly" as an instruction). The advice is offered as one option ("one way to hold it is…"), exactly as reframe 5 requires. ✓

**Word-count note:** by the prose-only whitespace-split count (frontmatter, link URLs and the BarChart JSON block excluded), the body is **1,058 words** — inside the opinion range 700–1,100. ✓

## Findings

None.

## Checks that passed

### Hard rules (Spec.md)

- **No "AI-powered" / "personalised advice" language** — grep: zero hits for `AI-powered`, `personalised`, `personalized`, `you should`.
- **No product recommendations, no target returns** — no product is named or recommended; withdrawal rates (4%, 3.9%, 3.5%, 3.3%, 2.9%) are discussed as published research findings with named sources, not as targets. The draft explicitly guards against a new target: "S$2.07 million is not the new correct number" and "arithmetic, not market data, and not a new target".
- **No "you should" directives** — zero hits. No "you must" hits. No imperative instruction about money remains. The only `you need to` grep hit is the Related-reading link title "How Much Wealth Do You Need to Retire Comfortably in Singapore?", a sibling-article title, not a directive in the body. The only `must` hit is "change what the portfolio must cover" — about the portfolio, not an instruction to the reader.
- **No tax or legal advice** — none. "Tax-deferred accounts" in the Bengen paragraph is a factual description of the study's assumptions (brief F1), not advice.
- **Disclaimer present** — frontmatter `disclaimer: true`. (The `/editorial-policy` link renders via the article template, per Spec.md.)
- **No accounts, login, paywall or tracking language** — zero hits for `login`, `paywall`, `subscrib`; zero `utm_` / `cid=` parameters in source links (the CPF links are the clean canonical URLs).
- **No stock photography / AI faces** — no image is embedded in the draft; `heroImage` is a path (`/images/articles/chasing-a-number.jpg`) and the hero brief specifies a real photo of Yumi or the labelled branded placeholder frame, never a stock photo or AI-generated face.

### Figures — every figure traced to the brief (all match)

| Draft figure | Brief fact | Match |
|---|---|---|
| Bengen, Oct 1994, *Journal of Financial Planning*, US data from 1926, 50/50 portfolio, 30-year horizon, highest surviving rate about 4.15% rounded to 4%, no fees, tax-deferred | F1 | ✓ |
| Pfau, 17 developed markets 1900–2008; only US, Canada, Sweden, Denmark sustained 4%+; Japan 0.47% | F6 | ✓ |
| Morningstar 2025 base case 3.9% for 30 years (90% success); 3.5% / 35 yrs, 3.3% / 40 yrs, 2.9% / 50 yrs | F3, F4 | ✓ |
| Resident aged 65 in 2025 can expect to live to 86.6; about half live longer | F11 | ✓ |
| Retiring at 40 could mean 45 years or more | Derived arithmetic (F11) | ✓ |
| S$60,000/yr → about S$1.50m at 4%; about S$2.07m at 2.9%; S$48,000/yr → about S$1.20m | Derived arithmetic | ✓, labelled "arithmetic, not market data, and not a new target" |
| Average monthly household expenditure S$5,931 in 2023; housing, food, transport 63.2% | F16 | ✓, labelled "For context — not a personal budget" |
| Real returns over the first decade matter most; a bad first decade breaks a fixed-spending plan | F8 | ✓ |
| Flexible spending: start at up to 5.7% vs 3.9% fixed | F5 | ✓ |
| CPF FRS S$220,400 (turning 55 in 2026); about S$1,780/month from 65 (male member, 4% interest); about S$21,360/year | F12 | ✓ values and qualifier |
| Payouts can start 65–70, rising up to 7% per year deferred | F14 | ✓ |
| FIRE roots: *Your Money or Your Life* (1992), *Early Retirement Extreme* (2010), Mr. Money Mustache (2011), millennials in the 2010s | F9 | ✓ |
| Morningstar 2025 base case 3.9% "sits close to 4%" | F3 | ✓ |

- **No UNVERIFIED material presented as fact.** The draft states "no Singapore-specific safe withdrawal rate exists" (brief UNVERIFIED, correctly stated as an absence, not a rate). No claim about how many Singaporeans chase a FIRE number, no Bengen 4.7% revision, no long-run Singapore inflation claim, no healthcare-cost figure.
- **Yumi's banking observation is framed as observation**, not a finding: "In twenty years in banking, I have watched people reach their number and find the feeling they expected didn't arrive with it." — per the brief's UNVERIFIED rule and the psychology note's reframe 1.

### Chart — data matches draft, brief and chart-spec exactly

- BarChart JSON string prop parses as JSON (verified mechanically).
- Values `[1500, 1538, 1714, 1818, 2069]` (S$ thousands) match the draft text (S$1.50m / S$2.07m), the brief's chart suggestion, and the chart-spec's data table and derivation (60,000 ÷ rate, rounded to nearest S$1,000).
- `unit=""` is set, so the known BarChart "%"-suffix defect cannot render dollar values as percentages; the chart-spec flags this for a live check at acceptance.
- Caption ("The same S$60,000 a year, five numbers") and note ("Illustrative arithmetic — not market data. Values in S$ thousands.") match the chart-spec verbatim, and the draft pairs the chart immediately with the warning "S$2.07 million is not the new correct number", addressing the psychology note's anchor-swapping risk.

### Tone — checked against the psychology note

All six reframes from the psychology note are applied in the draft:

1. Hook uses the empathetic version ("find the feeling they expected didn't arrive with it").
2. "The number only means as much as the spending figure underneath it" (not "only as honest as").
3. "Without one, saving can drift — ordinary, not a failure."
4. "a life already learning to be enjoyed" (not "already knows how to enjoy").
5. **Now applied** — reframe 5 ("one way to hold it is lightly…") replaces the imperative.
6. The S$2.07m figure is framed as horizon sensitivity, not a new target.

Tone flags also honoured: "What I would watch next" uses first-person items ("My own spending, for a year, in my own categories") rather than instructions to the reader; "whether spending can flex is a question only the reader can answer" is present; the close is a genuine question ("if the number stopped being the finish line, what would your money be for?") with no answer supplied on the reader's behalf. No shaming, no pressure found. Anchoring is the carried bias, as the note directs; herding is not claimed.

## Mechanical checks (for the Acceptance Test's reference)

- Description length: 155 characters (≤160). ✓
- Body word count: **1,058 words** by the prose-only whitespace-split count (frontmatter, link URLs and the BarChart JSON block excluded) — inside the opinion range 700–1,100. ✓
- Exactly one H1, matching the title. ✓
- `ogImage` is an empty string in frontmatter. Not a risk finding: per `SEO-GEO-STRATEGY.md`, the dynamic `/api/og` route supplies the OG image when no static image exists. Flagged here only so the Acceptance Test confirms the fallback renders rather than assuming a static image exists.
- Frontmatter otherwise complete: title, description, slug, pillar `fire-and-freedom`, tags, publishedAt/updatedAt `2026-11-25`, author `yumi`, heroImage, disclaimer `true`.
- Related reading links to the pillar hub (`/fire-and-freedom`) plus the two sibling articles named in the brief. ✓

## Blockers

None.
