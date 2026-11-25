# Risk Review — Round 2 of 3
## "What I Learned About Wealth After 20 Years in Banking"

- **Article:** `what-i-learned-about-wealth-after-20-years-in-banking` (opinion style, pillar `wealth-foundations`)
- **Inputs checked:** `article-draft.mdx` (revised 08:13, after round 1), `research-brief.md`, `psychology-note.md`, `chart-spec.md`
- **Rules applied:** every hard rule in `Spec.md` (non-negotiable), `SEO-GEO-STRATEGY.md` grep gates, `roles.md` role card 6, `acceptance-test.md` §§B–D where they overlap this gate
- **Verdict: PASS — passed: true, retryable: true, blockers: none, findings: none**

All six round-1 findings were repaired in this draft, and no new hard-rule violation, unsourced figure, invented statistic, chart mismatch, or tone breach was found on a fresh full read-through. Nothing in this review requires a further repair.

## Round-1 repairs — all verified fixed

| # | Round-1 finding | Repair in this draft | Result |
|---|---|---|---|
| 1 | Word count over the 1,100 opinion-style maximum (1,120 stripped in round 1) | Body now 1,086 whitespace tokens with the HTML comment, the BarChart tag and URLs removed (link text kept); 1,169 raw tokens including markup/URLs; 1,062 with heading/table markers stripped. Every counting method used in round 1 now lands inside 700–1,100. | Fixed |
| 2 | CPF LIFE payouts presented as applying to all members; brief F9 says male member only | Prose now reads "For a male member turning 55 in 2026, the Basic Retirement Sum is S$110,200 … pays an estimated S$950 a month on the Basic sum, S$1,780 on the Full sum, and S$3,440 on the Enhanced sum, for life." Table header now reads "Estimated CPF LIFE payout from 65, Standard Plan (male member)". Chart caption now reads "… Standard Plan (male member, 2026 cohort)" and the chart note reads "Estimated payouts for a male member, 2026 cohort …". Numbers unchanged, matching F9. | Fixed |
| 3 | Unsourced quantitative claim "roughly twice as strong" (loss aversion) | Sentence now reads "Loss aversion is why a fall feels stronger than an equal-sized gain, so people sell or freeze after a drop." The "roughly twice" (2×) factor is gone; the remaining wording is the psychology note's own unsourced-free definition. | Fixed |
| 4 | "Waiting pays more per month" retained despite flagged reframe 4 | The "Waiting pays more" lead is gone. Sentence now reads "Deferring CPF LIFE payouts to age 70 raises the Full sum payout to about S$2,380 a month, up to 7% more per year of deferment — and it costs five years of payouts. Whether that trade is worth it depends on health, other income, and how long the money needs to last, and there is no single right answer in the numbers alone." Reframe 4 applied in full. | Fixed |
| 5 | "time in the market only helps if the money can wait through the fall" retained verbatim | Sentence now reads "Past performance is not a promise of future returns, and time in the market only helps if the money can wait through the fall — which is why the question is less about courage in a downturn and more about whether the money was needed sooner than the plan allowed." Reframe 5 applied as written. | Fixed |
| 6 | Reframe 3 not applied ("A system is what sits underneath it") | Sentence now reads "A salary has a ceiling. A system is what sits underneath it — and for many of us, it starts small, with one automatic step, not a finished plan." | Fixed |

## What passed (fresh verification, round 2)

### Hard rules — all clean (grep + read-through)
- No "AI-powered" / "personalised advice" language anywhere in the draft (grep-verified, including the "personalized" spelling).
- No "you should", "you must", "you need to", or "you have to" directives anywhere (grep-verified). The only second-person wording is the possessive "your own picture" in "One way to look at it is to ask what, in your own picture, sits on top of that floor" — exploratory, not a directive.
- No specific product recommendations; no named bank product; no target returns. The 10.73% STI figure is past performance, paired in the same paragraph with "Past performance is not a promise of future returns".
- No tax or legal advice. The word "tax" occurs only inside the IRAS source URL (`iras.gov.sg/taxes/…/tax-reliefs/…`).
- No accounts, login, paywall, tracking, subscription, or cookie language. "Account" occurs only as CPF account names (Ordinary / Special / MediSave / Retirement Accounts), not as user-account language.
- Disclaimer present: `disclaimer: true` in frontmatter. Description is 156 chars (≤160). Frontmatter otherwise complete: title, slug, pillar `wealth-foundations`, tags, publishedAt/updatedAt `2026-11-25`, author `yumi`.

### Figures — verified against the brief (all match)
| Draft figure | Brief | Result |
|---|---|---|
| CPF Ordinary Wage ceiling S$8,000/mo from 1 Jan 2026; annual ceiling S$102,000 | F11 | Match |
| CPF OA 2.5%, SMRA 4% p.a., 1 Oct–31 Dec 2026; floors reviewed quarterly; 4% floor extended to 31 Dec 2027 | F4, F5 | Match |
| OA formula ≈0.32%, SMRA formula 3.06% for Q4 2026 | F7 | Match |
| S$1 at 4% for 20 years ≈ S$2.19; at 2.5% ≈ S$1.64, labelled "as an illustration" and "arithmetic, not a forecast" | D1 | Match — arithmetic re-checked: 1.04^20 = 2.191, 1.025^20 = 1.639 |
| BRS S$110,200; FRS S$220,400; ERS S$440,800 (2026 cohort, male member) | F8, F9 | Match |
| CPF LIFE payouts S$950 / S$1,780 / S$3,440 a month from 65, Standard Plan, for life (male member) | F9 | Match, scope now qualified (see repair 2) |
| S$1,780/mo = S$21,360/yr ≈ 9.7% of S$220,400, explicitly "a payout rate, not an investment return: it includes the return of the sum itself" | D2 | Match — arithmetic re-checked: 21,360/220,400 = 9.69%; the clarifying sentence the psychology note required is present |
| Deferring CPF LIFE to 70 raises FRS payout to ≈ S$2,380/mo, up to 7% more per year of deferment | F10 | Match, with the trade-off and "no single right answer" balancing line now present |
| SDIC protects SGD deposits up to S$100,000 per depositor per Scheme member, up from S$75,000 on 1 Apr 2024, ~91% of depositors fully covered; excludes foreign-currency deposits, structured deposits, investment products | F15 | Match — exclusion kept, as the psychology note required |
| Median monthly household employment income S$11,297 in 2024 | F19 | Match |
| STI total return 10.73% p.a. over 10 years to 30 Jun 2026; fell 33.5% from its peak; 2024 +23.5%, 2025 +28.6%, after 8.4% (2022) and 4.8% (2023) | F16, F17, F18 | Match |
| No figure from the brief's REPORTED (R1–R5) or UNVERIFIED (U1–U4) sections appears as fact. The 2027-cohort FRS figure from the brief's watch-next section is correctly not stated (the draft mentions the 2027 cohort without a value). Yumi's twenty years are framed as first-person recollection ("In my twenty years, I watched…"), no client identifiable, no internal bank practice claimed. | — | Clean |

### Tone — psychology-note reframes all applied
- Reframes 1, 2, 6, 8 (already applied in round 1) remain in place: the non-judgemental income framing, "kept working when nobody had time to be clever", "One way to look at it is to ask what, in your own picture, sits on top of that floor", and "Products exist because people ask for them — including me, at times."
- Reframes 3, 4, 5 now applied (see repairs table above).
- The fear-framed closing question flagged in reframe 7 does not appear at all; the closing section ends on the watch-list, with no "if your income stopped tomorrow" framing.
- The four named biases (present bias, loss aversion, status quo bias, anchoring) are all ones the evidence supports, each defined in one line; herding is correctly not named; mental accounting and overconfidence are correctly not presented as findings.
- Nothing in the draft shames, pressures, or moralises the reader; every recommendation-shaped sentence is in the exploratory register.

### Chart — exact match
- BarChart data is a JSON **string** prop and parses as JSON: `{"series":["Monthly payout"],"groups":[{"label":"Basic (S$110,200)","values":[950]},{"label":"Full (S$220,400)","values":[1780]},{"label":"Enhanced (S$440,800)","values":[3440]}]}`.
- Values match the draft's table and prose and brief F9 exactly (950 / 1,780 / 3,440).
- Caption and note match the draft's table and prose, including the male-member qualifier; the note correctly states "Sourced figures, not illustrative."
- `unit=""` is deliberate and documented (known site defect: BarChart defaults unit to "%" and has no "$" prefix prop); the Illustrator note in the draft records this. Data values were not altered to work around it.
- One chart only, within the opinion style's maximum of one.

## Findings
None.

## Blockers
None.

## Observation (not a finding — no action required for this gate)
- `chart-spec.md` (written 08:08, before the repair) still records the chart caption as "Estimated CPF LIFE monthly payouts from age 65, Standard Plan (2026 cohort)" without the male-member qualifier. The draft's caption is the correct one — the qualifier is required by brief F9 and was the round-1 Finding 2 fix. If a later stage diffs the draft against the chart spec verbatim, the spec file is the stale side; updating the spec's caption line to match the draft would remove the discrepancy. The chart data itself matches in all three places (draft, spec, brief), so this does not affect the verdict.
