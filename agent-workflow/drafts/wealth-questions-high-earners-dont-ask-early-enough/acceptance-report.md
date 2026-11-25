# Acceptance Report — Round 3 (last gate)

- **Article:** "The Wealth Questions High Earners Don't Ask Early Enough"
- **Slug:** `wealth-questions-high-earners-dont-ask-early-enough`
- **Pillar:** `wealth-preservation` · **Style:** `opinion`
- **Inputs:** `article-draft.mdx`, `research-brief.md`, `script-draft.md`, `psychology-note.md`, `chart-spec.md`, `hero-brief.md`, `risk-review.md` (round 3)
- **Date:** 2026-11-25
- **Verdict: PASSED.** All checks in sections A–F pass. No failed checks, no blockers.

## Verdict summary

The round-2 failure (word count) is repaired: the body now measures **1,077 words** by the established counting method against the opinion style's 700–1,100 range, and 1,041 by the reader-facing count. Frontmatter parses and matches the contract, the BarChart JSON string parses, all 10 external source links resolve and all 3 internal links resolve to real pages, every figure traces to a sourced brief fact with no UNVERIFIED item appearing as fact, the grep gates are clean, the opinion structure runs in order, and the read-through is clean. The risk review for this round says passed=true with 0 findings and 0 blockers — adopted for the checks in its mandate and independently re-verified below.

## A. Frontmatter & structure — PASS

- Frontmatter parses: title, description (146 chars, ≤160), slug, pillar `wealth-preservation` (one of the six in `content/site.ts`), tags, publishedAt `2026-11-25`, updatedAt `2026-11-25`, author `yumi`, heroImage `/images/articles/wealth-preservation.jpg`, ogImage `""`, disclaimer `true`. All fields present.
- Slug is lowercase, hyphenated, unique — no existing article in `content/articles/` uses it (7 existing slugs checked).
- Word count: **1,077 words** (body, whitespace split, chart block included) — inside the opinion style's 700–1,100 range in `styles.json`. Reader-facing count (prose + chart note, JSX markup excluded) is 1,041, also inside. 23 words under the cap by the established method.
- Structure follows the opinion style in order: stance in the first paragraph → "Why I hold this view" → "The honest counter-argument" → "What I would watch next" → Related reading. Not the `script` style, so no `script.md` output applies.
- `ogImage: ""` matches all seven published articles; per SEO-GEO-STRATEGY.md the dynamic `/api/og` route supplies the 1200×630 image when no static image is set. Not a failure.

## B. Content rules (hard rules from Spec.md) — PASS

Grep gates re-run on the draft (case-insensitive, whole draft including frontmatter):

- "AI-powered": 0 · "personalised advice": 0 · "personalized advice": 0
- "you should": 0 · "you must": 0 · "you need to": 0
- "sign up": 0 · "log in"/"login": 0 · "paywall": 0 · "subscribe": 0 · "track": 0 · "noindex": 0 · "nofollow": 0
- No specific product recommendations, no target returns. The US estate-tax facts stay descriptive, with the explicit deferral: "The US$60,000 figure describes the rule as reported — not advice about what to hold; the details (domicile, treaty position, what counts as US-situs) are for the reader's own advisers." The US$15,000,000 citizen exclusion is correctly presented as "reported, not settled".
- Disclaimer: `disclaimer: true` in frontmatter (disclaimer component + `/editorial-policy` link render from the article template per Spec.md).
- No accounts, login, paywall or tracking language.
- Hero: `heroImage` file does not yet exist under `public/images/articles/` — the same is true of all seven published articles, and `hero-brief.md` explicitly covers it: until a real photo of Yumi is supplied, the hero is the site's labelled placeholder frame, never a stock photo or AI-generated face. No hard-rule breach.

## C. Facts & sources — PASS

Every figure in the draft traces to the research brief with the same value and a named source (spot-checked against the brief; full table in `risk-review.md`):

| Draft figure | Brief |
| --- | --- |
| CPF OW ceiling $8,000/month from 1 Jan 2026 | Fact 1 ✓ |
| FRS $220,400, ~$1,780/month from 65, CPF LIFE Standard, male member, 4% interest | Fact 3 ✓ (basis stated in the body) |
| Top marginal rate 24% above $1,000,000; reliefs capped $80,000/year | Facts 5–6 ✓ |
| LPA: age 21+, donee(s), welfare + property, loss of mental capacity; Form 1 free for citizens from 1 Apr 2026, certification fee still applies; ~404,000, roughly one in seven, as at 20 Feb 2026 | Fact 13 ✓ (both halves of the "free" sentence kept together, as the psychology note requires) |
| Will does not cover CPF; nomination separate and free; without one, Public Trustee under intestacy, up to six months, fee deducted | Fact 11 ✓ |
| Intestacy, spouse + children: spouse one-half, children share one-half (for non-Muslim estates) | Fact 12 ✓ (scope stated) |
| No estate duty (abolished for deaths on/after 15 Feb 2008); no general capital gains tax | Fact 10 ✓ |
| Non-US citizen/non-domiciled: US-situs only, US$60,000 exemption, rates to 40%; US corporation shares are US-situs wherever held; no US estate/gift or income tax treaty; 30% dividend withholding; US$60,000 unindexed since 1988 | Facts 14–15 ✓ |
| US$15,000,000 citizen exclusion for 2026, "reported, not settled" | Fact 14 (reported, not fully confirmed) ✓ correctly attributed |

- No figure from the brief's UNVERIFIED list appears as fact: no "% without a will" statistic, no PR/foreigner LPA fee, no marriage-revokes-nomination claim, no count of Singapore investors above US$60,000, no will-cost or underinsurance figure, no probate-duration claim. ("Up to six months" is the Public Trustee distribution time from verified Fact 11, not a probate claim.)
- Every named source is linked and the link resolves: 10 external links checked — 9 returned HTTP 200 via curl; `sso.agc.gov.sg/act/isa1967` returned 403 to curl (bot-blocking) but resolves and renders correctly via text fetch, with s. 7 Rule 2 confirming the spouse-one-half rule verbatim.
- Dates are correct for the figures they describe (1 Jan 2026 ceiling, 1 Apr 2026 LPA, 20 Feb 2026 LPA count, 15 Feb 2008 estate-duty abolition, 1988 unindexed exemption).
- Psychology note's biases are exactly the five the evidence supports, each defined in one line: status quo bias, present bias, anchoring, mental accounting, overconfidence. Loss aversion and herding are correctly absent (grep: 0).

## D. Visuals — PASS

- Chart data matches the draft's numbers and the brief exactly: 8000 = draft "$8,000 a month" = brief Fact 1; 1780 = draft "about $1,780 a month" = brief Fact 3 (labelled "estimated"); FRS $220,400 in the note only = draft = brief Fact 3.
- BarChart data is a JSON **string** prop and parses as JSON: series (2), one group, values `[8000, 1780]`. `unit=""` is correct per `chart-spec.md` (no invented `prefix` prop, no `unit="$"` suffix error — the known BarChart defect is handled as specified).
- Caption present ("The CPF ceiling and what the Full Retirement Sum pays — S$ per month"); note present, carrying the estimate caveat and the like-with-like warning. Correctly **not** marked "illustrative" — both values are sourced figures.
- Placement matches the spec (in "Why I hold this view", after the CPF paragraph, before the tax paragraph).
- No text inside an image that the article does not also state in words (chart values are in the SVG, caption and note; the hero placeholder carries only the article title and pillar name, already on the page).

## E. SEO / GEO — PASS

- Title unique, description unique (checked against all 7 existing articles); both written for a human scanning results.
- Opens with a 3-sentence direct answer / stance paragraph (2–4 sentences, per the opinion style's stance-first structure).
- Related reading links to the pillar hub `/wealth-preservation` (page exists at `app/(marketing)/wealth-preservation/page.tsx`) and 2 sibling articles, both real: `/articles/lifestyle-and-legacy-planning` and `/articles/wealth-foundations-five-numbers` (both slugs exist in `content/articles/`).
- Exactly one H1, matching the title's intent.
- Dates (published/updated 2026-11-25) are real and visible in the frontmatter.

## F. Read-through — PASS

- Read aloud: no sentence a reader would trip over. Jargon is explained in line where used: LPA is defined in its sentence ("lets a person aged 21 or above appoint donee(s) to decide on welfare and property if they lose mental capacity"); "donee(s)" is functionally explained by that same sentence; "US-situs" is explained by the sentence that follows it ("Shares in a US corporation are US-situs wherever they are held" — the reader learns what counts as US-situs and that the holder's location does not change it); "intestacy" is explained by its table row's context ("Without one, savings go to the Public Trustee's Office for distribution under intestacy law" — the law deciding when there is no will/nomination — followed by the Intestate Succession Act rule itself). This matches round 2's ruling on the same unchanged sentences; the round-2→3 trim touched none of these passages.
- Tone: empathetic and exploratory; nothing shames or pressures the reader. All four psychology-note reframes are applied (close uses "which one have you already looked at, and which one is still on the list for later?", no "putting off"; cost line keeps the asymmetry without guilt framing; hook softened to first-person observation; "the machinery" stays the subject, never the reader). "What I would watch next" is first-person, not an instruction. The counter-argument is kept honestly.
- Takeaway clear in one sentence: "I hold a simple view: earning well does not protect wealth; the unasked questions do."

## Failed checks

None.

## Feedback

None — no fixes needed. The draft is accepted. Publishing remains a separate user decision per the workflow; nothing in this report publishes the article.

## Observations (not findings — no action required at this stage)

- `heroImage: "/images/articles/wealth-preservation.jpg"` does not yet exist as a file under `public/images/articles/`. This matches the site's existing convention (all seven published articles reference `/images/articles/*.jpg` paths) and `hero-brief.md` covers it: until a real photo of Yumi is supplied, the hero is the site's labelled placeholder frame, never a stock photo or AI face. When Yumi supplies a real photo, replace the placeholder per the hero brief.
- `ogImage: ""` (empty string). Per SEO-GEO-STRATEGY.md the dynamic `/api/og` route supplies the 1200×630 OG image when no static image is set, so the empty field is the documented fallback, not a defect.

## Mechanical verification log (2026-11-25, round 3)

- Frontmatter parsed; description 146 chars; body 1,077 words (whitespace split, chart block included); reader-facing 1,041.
- BarChart JSON string parsed: series (2), groups (1 group, 2 values `[8000, 1780]`); `unit=""`.
- Grep gates: all banned phrases 0 matches (AI-powered, personalised/personalized advice, you should/must/need to, sign up, log in/login, paywall, subscribe, track, noindex, nofollow, loss aversion, herding).
- Links: 3 internal links resolve to real pages (pillar hub + 2 sibling slugs); 10 external links resolve (9 × HTTP 200; sso.agc.gov.sg verified via text fetch after a curl 403).
- H1 ×1; slug unique among 7 existing articles; title and description unique.
