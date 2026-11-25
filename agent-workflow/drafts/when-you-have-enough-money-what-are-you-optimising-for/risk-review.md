# Risk Review — "When You Have Enough Money, What Are You Actually Optimising For?"

- **Role:** Risk Reviewer (role card 6), verification round 2 of 3
- **Draft reviewed:** `article-draft.mdx` (opinion style, pillar `wealth-optimisation`, slug `when-you-have-enough-money-what-are-you-optimising-for`), revised 08:16 after round 1
- **Inputs read:** `research-brief.md`, `psychology-note.md`, `hero-brief.md`, `Spec.md`, `SEO-GEO-STRATEGY.md`, `agent-workflow/README.md`, `roles.md`, `styles.json`, `acceptance-test.md`, plus round-1 `risk-review.md` and `acceptance-report.md` for the repair check
- **Note on `chart-spec.md`:** the file does not exist. The Illustrator documented why in `hero-brief.md`: no chart is needed — the draft's numbers are already in the CPF table and in prose, and the opinion style allows at most one optional chart. No `BarChart` in the draft, no chart data to verify; this is not a failure.
- **Verdict: PASSED** — no hard-rule violations, no invented statistics, no blockers. All three round-1 findings are fixed (see §E); the repair introduced no new issue.

## A. Hard rules (Spec.md) — all pass

| Rule | Result |
|---|---|
| No "AI-powered" / "personalised advice" language | Pass — neither phrase appears anywhere in the draft. |
| No specific product recommendations | Pass — no product is named or recommended. |
| No target returns | Pass — the 4% rule (brief F17) is correctly left out; no withdrawal or return rate is presented as a target. |
| No "you should" directives | Pass — no "you should" in the prose. |
| No "you must" / "you need to" instructions about money | Pass in substance — the only "you need to" occurrence is an existing article's title inside a Related reading link (see §F, known false positive, carried over from round 1). |
| No tax or legal advice | Pass — CPF sums and payouts are stated as facts from the CPF Board; no SRS/tax advice is given (brief F9 is correctly not used as advice). |
| Disclaimer present | Pass — frontmatter `disclaimer: true`. |
| No accounts, login, paywall or tracking language | Pass — none present. The word "tracked" appears once only as the verb in "tracked 268 Harvard sophomores" (the Harvard Study description), not as site tracking (see §F). |
| No stock photography / AI faces | Pass — `hero-brief.md` specifies the labelled placeholder frame until a real photo of Yumi is supplied; no stock or AI image is used. |
| Content stays in the article | Pass — no account or tracking language. |

## B. Figure-by-figure verification against the brief — all match

| Draft figure | Brief source | Match |
|---|---|---|
| CPF BRS S$110,200 / FRS S$220,400 / ERS S$440,800 (turning 55 in 2026) | F1 | ✓ exact |
| Estimated CPF LIFE payouts S$950 / S$1,780 / S$3,440 a month from 65, male, Standard Plan, 4% assumption | F1 | ✓ exact, caveats stated |
| FRS→ERS: extra S$220,400, payout lift S$1,660 a month | F2 (derived arithmetic) | ✓ exact, presented as arithmetic |
| Median household market income S$12,446/month in 2025; S$4,160 per member; preliminary; broader 2025 definition | F4, F5 | ✓ exact |
| CPF sums rise ~3.5% a year from 2023 to 2027 | F3 | ✓ exact, window now stated (round-1 Finding 1 fixed) |
| Killingsworth et al. 2023: 33,391 US adults; flattening above ~US$100,000 only for least happy 20%; happier majority kept rising with log income up to US$500,000 sample limit | F12 | ✓ exact, both halves stated in the same paragraph (per psychology-note §4.1) |
| Hedonic treadmill: Brickman & Campbell (1971); Diener et al. (2006) set points can change | F16 | ✓ exact, revision included |
| Whillans et al. 2017: 6,271 people across four countries, including 818 millionaires; time-saving purchase happier than material one | F14 | ✓ exact |
| Harvard Study: since 1938; 268 Harvard sophomores; 456 men from inner-city Boston; Waldinger quote "Good relationships keep us happier and healthier. Period."; relationships at 50 → healthiest at 80, stronger predictor than class, IQ or genes | F13 | ✓ exact |
| Dunn et al. 2008: as little as US$5 on someone else produced a measurable happiness lift that day | F15 | ✓ exact |
| Life expectancy 83.9 years in 2025 (preliminary); healthy life expectancy 73.6 in 2021 against 83.2 overall; MOH gap 11.2 years in 2023 | F6, F7 | ✓ values exact, labels now correct (round-1 Findings 2 and 4 fixed) |
| Retirement age 63 → 64 on 1 July 2026; rises to 65 from 1 January 2029 | F8 | ✓ exact |
| "Next S$100,000" one-sentence test | Brief, "What Yumi would watch next" | ✓ hypothetical test amount from the brief, not a claimed figure |
| No single "freedom number" / "enough" threshold invented | Brief UNVERIFIED list | ✓ none present |
| No Singapore working-hours claim; no invented quotes; no 4% rule as a safe rate | Brief UNVERIFIED list | ✓ none present |

Note: the brief's F15 source URL is malformed (`pubmed.ncbi.nlm.nih.gov:443/18356530/`); the draft links the correct URL (`https://pubmed.ncbi.nlm.nih.gov/18356530/`). Good.

## C. Tone against the psychology note — pass

All seven reframes from the psychology note (§2) remain applied in the revised draft (the repair touched only the two sentences in §E and did not disturb them):

1. Close imperative replaced with first-person view: "My view: once enough is covered, time is the thing I would rather optimise for."
2. Reader categorisation softened to "on paper": "that is roughly what 'enough' looks like on paper — though the figures say one thing and how it feels is another".
3. Hook uses "capable, careful people", not "smart people".
4. FRS-to-ERS presented as arithmetic with the reader left to weigh it: "That is real money — and a large sum to lock away. Whether it is worth it depends on what that money would otherwise buy, including time."
5. "Time bought without knowing what the freed hours are for tends to fill up with more work" — no "wasted"/blame language.
6. "Healthy years cannot be bought or guaranteed — which makes them the hardest part of the plan to fix later, and the easiest to crowd out while the number still moves."
7. Closing question softened: "It is a question I ask myself, not a test — and a hard answer may be the most useful thing it tells me."

The five biases listed (anchoring, present bias, status quo bias, mental accounting, loss aversion) are exactly the five the psychology note supports, each with a one-line definition; overconfidence and herding are correctly not claimed. No shaming, pressure, or directive advice found. The privilege acknowledgement and the four-limb counter-argument are present in full. "Start with the foundations piece on [how much wealth retirement in Singapore takes]" is a reading suggestion to a sibling article, not a money directive.

## D. Charts — none to check

No `BarChart` in the draft and no `chart-spec.md` (see note above). The CPF table carries the numbers; nothing in the draft contradicts the brief. Nothing to verify here.

## E. Round-1 repair check — all three findings fixed

- **Finding 1 (fixed):** "the figures move: the sums rise by about 3.5% a year from 2023 to 2027 (same CPF Board page)." — the 2023–2027 window from brief F3 is now stated.
- **Finding 2 (fixed):** "…roughly a decade in less than full health; on the Ministry of Health's measure, the gap was 11.2 years in 2023." — the WHO 2021 and MOH 2023 measures are now distinguished.
- **Finding 4 (fixed):** "Life expectancy here was 83.9 years in 2025 (preliminary)…" — the brief's "(preliminary)" label from F6 is now present.
- **Finding 3 (round 1, not a violation):** the "you need to" hit in the Related reading link title is unchanged, correctly — it is the existing published article's title and must stay accurate.

## F. Mechanical-grep flags recorded as false positives (not findings)

- "you need to" — one hit, inside the Related reading link title "[How Much Wealth Do You Need to Retire Comfortably in Singapore?](/articles/how-much-wealth-retire-singapore)". Existing article title, not a directive authored by this draft. Do not "fix" by renaming the link.
- "track" — one hit, the verb "tracked" in "tracked 268 Harvard sophomores" (Harvard Study description). Not site tracking language.

## G. Other observations (not findings)

- Word count: 1,062 words in the body (whitespace count, frontmatter excluded) — inside the opinion style range of 700–1,100.
- Frontmatter description is 132 characters (≤160) — inside the limit.
- `ogImage` is empty in frontmatter; the site's dynamic `/api/og` route is the documented fallback per SEO-GEO-STRATEGY.md — leave for the acceptance test to confirm, not a risk-review matter.
- Opinion structure followed in order: stance in first paragraph; why I hold it with facts; honest counter-argument; what I would watch next; Related reading (pillar hub + 4 siblings).

## Findings

None.

## Blockers

None.
