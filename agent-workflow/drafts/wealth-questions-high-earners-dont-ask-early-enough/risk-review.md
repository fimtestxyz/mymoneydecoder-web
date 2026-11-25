# Risk Review — Round 3: "The Wealth Questions High Earners Don't Ask Early Enough"

- **Article slug:** `wealth-questions-high-earners-dont-ask-early-enough`
- **Pillar:** `wealth-preservation` · **Style:** `opinion`
- **Inputs reviewed:** `article-draft.mdx`, `research-brief.md`, `psychology-note.md`, `chart-spec.md`
- **Rules applied:** hard rules in `Spec.md` (non-negotiable), `roles.md` role card 6, `styles.json` opinion style (700–1,100 words), `acceptance-test.md` check A (word count)
- **Verdict:** **PASSED.** No findings. No blockers.
- **Round-2 repair status:** F4 (word count) is fixed — verified below. F1, F2, F3 remain fixed; the trim removed no required content.

## Verdict summary

The single round-2 failure is repaired. The body now measures **1,077 words** by the established counting method (frontmatter excluded, whitespace split, chart block included) against the opinion style's **700–1,100** range in `styles.json` — 23 words under the cap. Reader-facing count (prose + chart note, JSX markup excluded) is 1,041, also inside the range. The trim cut 77 words of prose (1,015 → 938) and left the chart block untouched, exactly as instructed. No hard-rule violation, no invented statistic, no figure that disagrees with its source, and the tone still matches the psychology note. Nothing further to repair.

## Finding fixed — F4 (word count)

Round-2 finding F4 asked for a ~60–80-word prose trim so the body sat comfortably inside the range with the chart block counted (target ≤ ~1,080). The repair trimmed 77 words: body 1,154 → **1,077** (established method), full file 1,214 → 1,137. The chart's `note` (103 words) was not trimmed, per instruction, and the chart block is unchanged at 139 tokens.

Verified the trim removed no required content: all five psychology-note biases are still named with one-line definitions (status quo bias, present bias, anchoring, mental accounting, overconfidence); the honest counter-argument is intact ("genuinely will not be needed for decades", cost "small but not zero", "do not prevent disputes or guarantee outcomes"); the "A few cautions" paragraph is intact ("not advice about what to hold", "for the reader's own advisers", US$15,000,000 "reported, not settled"); the F2 basis ("estimate for a male member, based on 4% interest") and F3 scope ("(for non-Muslim estates)") are still in the body; the chart is still at the specified placement.

## Checks that passed

### Hard rules (Spec.md) — all clean (verified by grep + read-through)

- No "AI-powered" / "personalised advice" language anywhere in the draft (grep: 0 matches; also checked "personalized advice": 0).
- No "you should", "you must", "you need to" directives anywhere (grep: 0 matches). The only second-person sentence is a question ("which one have you already looked at, and which one is still on the list for later?"), which is the exact reframe the psychology note prescribed.
- No specific product recommendations, no target returns, no tax/legal advice. The US estate-tax facts stay descriptive, and the draft explicitly defers decisions: "The US$60,000 figure describes the rule as reported — not advice about what to hold; the details (domicile, treaty position, what counts as US-situs) are for the reader's own advisers." The US$15,000,000 citizen exclusion is correctly presented as "reported, not settled".
- Disclaimer: `disclaimer: true` in frontmatter. (The disclaimer component + `/editorial-policy` link render from the article template per Spec.md; the draft's part is the flag, which is present.)
- No accounts, login, paywall or tracking language (grep: 0 matches for sign up / log in / login / paywall / subscribe / track / noindex / nofollow).
- Description is 146 characters (≤160). Slug is lowercase, hyphenated, matches the brief's suggestion. `author: yumi`, pillar `wealth-preservation`, dates `2026-11-25` present. Exactly one H1.

### Figures — every figure traces to a sourced brief fact (re-verified after the trim)

| Draft figure | Brief fact | Match |
| --- | --- | --- |
| CPF OW ceiling $8,000/month from 1 Jan 2026 | Fact 1 | ✓ |
| FRS $220,400, ~$1,780/month from 65, CPF LIFE Standard, male member, 4% interest | Fact 3 | ✓ (basis in body — F2 still fixed) |
| Top marginal tax rate 24% above $1,000,000 | Fact 5 | ✓ |
| All personal reliefs capped at $80,000/year | Fact 6 | ✓ |
| LPA: age 21+, donee(s), personal welfare + property, loss of mental capacity | Fact 13 | ✓ |
| LPA Form 1 permanently free for citizens from 1 April 2026; certification fee still applies | Fact 13 | ✓ both halves kept together, as the psychology note requires |
| ~404,000 citizens, roughly one in seven, as at 20 Feb 2026 | Fact 13 | ✓ |
| Will does not cover CPF; nomination is separate and free; without one, Public Trustee under intestacy, up to six months, fee deducted | Fact 11 | ✓ |
| Intestacy, spouse + children: spouse one-half, children share one-half (for non-Muslim estates) | Fact 12 | ✓ (scope still stated — F3 still fixed) |
| No estate duty (abolished for deaths on/after 15 Feb 2008); no general capital gains tax | Fact 10 | ✓ |
| Non-US citizen/non-domiciled: US-situs only, US$60,000 exemption, rates to 40%; US corporation shares are US-situs wherever held | Fact 14 | ✓ |
| No US estate/gift tax treaty; no comprehensive US income tax treaty; 30% dividend withholding | Facts 14–15 | ✓ |
| US$60,000 exemption unindexed since 1988 | Fact 14 | ✓ |
| US$15,000,000 citizen exclusion for 2026, "reported, not settled" | Fact 14 (reported, not fully confirmed) | ✓ correctly attributed, not presented as settled |

No figure from the brief's UNVERIFIED list appears as fact: no "% without a will" statistic, no PR/foreigner LPA fee, no marriage-revokes-nomination claim, no count of Singapore investors above US$60,000, no will-cost or underinsurance figure, no probate-duration claim. ("Up to six months" is the Public Trustee distribution time from verified Fact 11, not a probate claim.) No invented statistics anywhere. The repair introduced no new figure.

### Chart data — matches draft, spec and brief exactly

- The draft's BarChart JSON string parses as JSON: series (2), one group, values `[8000, 1780]` (verified by parse). Caption, `unit=""`, and note match `chart-spec.md` verbatim.
- 8000 = draft "$8,000 a month" = brief Fact 1. 1780 = draft "about $1,780 a month" = brief Fact 3 (labelled "estimated"). FRS $220,400 in the note only = draft = brief Fact 3.
- Placement matches the spec (in "Why I hold this view", after the CPF paragraph, before the tax paragraph).
- The spec correctly handles the known BarChart defect: `unit=""` (no invented `prefix` prop, no `unit="$"` suffix error), and the note carries the estimate caveat and the like-with-like warning. The note is correctly *not* marked "illustrative" — both values are sourced figures.
- No UNVERIFIED figure is charted.

### Tone vs psychology note — compliant

- Biases named are exactly the five the note supports, each defined in one line: status quo bias, present bias, anchoring, mental accounting, overconfidence. Loss aversion and herding are correctly absent (grep: 0 matches).
- All four reframes applied: the close uses "which one have you already looked at, and which one is still on the list for later?" (no "putting off"); the cost line is "leaving them is a cost that lands on the family later, at the worst possible time" (no guilt framing); the hook is softened to first-person observation ("In twenty years in banking, I heard questions…"); no "six in seven had not bothered" colour; "the machinery" stays the subject, never the reader.
- "What I would watch next" is first-person ("One thing I would watch next is my own nomination and LPA status"), not an instruction to the reader.
- The counter-argument is kept honestly: arrangements "genuinely will not be needed for decades", cost "small but not zero", and "An LPA, a nomination and a will do not prevent disputes or guarantee outcomes."
- The FRS figure is framed as "a reference point for what the system provides, not a high earner's retirement income" (not a target), the will/CPF split is kept explicit and separate from the intestacy rule, and the US$60,000 panic risk is mitigated by the "not advice … for the reader's own advisers" sentence next to the fact.
- Opinion structure followed in order: stance in the first paragraph, why I hold it, honest counter-argument, what I would watch next, Related reading.

## Observation (not a finding — no action required at this stage)

- `heroImage: "/images/articles/wealth-preservation.jpg"` does not yet exist as a file under `public/images/articles/` (only `.gitkeep` is there). This matches the site's existing convention — all seven published articles reference `/images/articles/*.jpg` paths — and `hero-brief.md` explicitly covers it: until a real photo of Yumi is supplied, the hero is the site's labelled placeholder frame, never a stock photo or AI face. No hard-rule breach; the placeholder applies. When Yumi supplies a real photo, replace the placeholder per the hero brief.

## Mechanical verification log (2026-11-25, round 3)

- Word counts (whitespace split): full file 1,137; body 1,077; chart block 139 tokens; body minus chart 938; chart `note` 103 words; reader-facing (prose + note) 1,041. Opinion range 700–1,100: **pass by all three counting methods**.
- BarChart JSON string parsed successfully: series (2), groups (1 group, 2 values `[8000, 1780]`); `unit=""`.
- Grep gates: `AI-powered` 0, `personalised advice` 0, `personalized advice` 0, `you should` 0, `you must` 0, `you need to` 0, `sign up` 0, `log in`/`login` 0, `paywall` 0, `subscribe` 0, `track` 0, `noindex` 0, `nofollow` 0, `loss aversion`/`herding` 0.
- Description 146 chars; H1 ×1; `disclaimer: true`.
