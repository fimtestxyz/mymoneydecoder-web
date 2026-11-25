# Risk Review — Why Fat FIRE Is Really About Lifestyle Design (Round 2 of 3)

- **Article slug:** `why-fat-fire-is-about-lifestyle-design`
- **Style:** opinion (700–1,100 words) · **Pillar:** fire-and-freedom
- **Inputs read:** `article-draft.mdx`, `research-brief.md`, `psychology-note.md`, `hero-brief.md`
- **Rules read:** `Spec.md`, `SEO-GEO-STRATEGY.md`, `agent-workflow/README.md`, `roles.md`, `styles.json`, `acceptance-test.md`
- **Note on inputs:** `chart-spec.md` is absent from the working directory in this round (see "Round 1 follow-up" below). The draft contains no `BarChart` component, so there is no chart data to verify against the brief; the F5 arithmetic is carried only as a Markdown table, whose values were checked against brief F5.
- **Verdict:** **PASSED — 0 findings, 0 blockers.** Both round-1 findings are resolved in this draft (details below). No hard-rule violation, no unsourced or invented figure, no tone breach.

## Round 1 follow-up

### Round-1 Finding 1 — RESOLVED (directive imperative)

Round 1 flagged the sentence "…I start with the week, not the number: describe the days first, and only then price them." as an imperative retained against the psychology note's prescribed recast. The current draft now reads, verbatim per the psychology note:

> "What helped me was swapping the anchor. Instead of letting a round number — US$100,000 a year, US$2.5 million — anchor every later judgement, I start with the week, not the number — one approach is to describe the days first, and only then price them."

First-person stance plus exploratory phrasing ("one approach is…"). No directive remains.

### Round-1 Finding 2 — RESOLVED (chart specified but not present)

Round 1 found `chart-spec.md` defined a BarChart the draft did not contain, and offered two fixes: (a) embed the chart (blocked until `components/BarChart.tsx` gains a `prefix` prop, or it would render "2500000%"), or (b) withdraw the chart-spec and let the table stand alone. This round's working directory contains **no `chart-spec.md`**, and the draft contains no `BarChart` — i.e. fix (b) was taken. The brief's chart note says no chart is required and the opinion style allows at most one, so a table-only presentation is compliant. The table's values match brief F5 exactly (see verification below), and the preceding sentence labels them "arithmetic, not a target for any household", satisfying the psychology note's requirement that the caveat sit in the same sentence or the next.

**Note for the acceptance gate (not a finding):** the withdrawal leaves no file recording the "no chart" decision. If the gate expects a `chart-spec.md` in the accepted-draft bundle, a one-line record ("No chart — F5 arithmetic carried as a table only, per brief chart note") would close the loop. This does not affect the risk verdict: there is no chart whose data could disagree.

## Verification — figures checked against the brief (all match)

| Draft figure | Brief | Result |
| --- | --- | --- |
| FIRE definition; ideas trace to 1992 *Your Money or Your Life* (Robin & Dominguez) | F1 | Match |
| Bengen, October 1994; 30-year retirements, US data from 1926, ~50/50 stock/bond, 4% year one, inflation-adjusted thereafter | F2 | Match |
| Trinity study 1998; ~95% of historical 30-year periods, US 1926–1995, taxes/transaction costs excluded; historical rate is not a promise | F3 | Match |
| Fat FIRE commonly US$100,000+/yr; Lean FIRE ~US$40,000/yr or less; no formal threshold | F4 | Match |
| At 4%, US$100,000/yr implies US$2,500,000 (25×); at 3.5%, about US$2,857,000; labelled "arithmetic, not a target for any household" | F5 | Match (100,000 ÷ 0.035 = 2,857,143, rounded to ~2,857,000) |
| Life expectancy at birth 83.9 years in 2025; aged 65, expect to live to 86.6; 2025 figures preliminary; population average, not an individual forecast | F6 | Match |
| CPF: turning 55 in 2026 — BRS S$110,200, FRS S$220,400, ERS S$440,800; Standard Plan payouts from 65 ~S$950 / S$1,780 / S$3,440 assuming 4% CPF interest | F7 | Match |
| Avg monthly household expenditure S$5,931 (2023); housing 29.8%, food 20.0%, transport 13.4%, together 63.2% (29.8+20.0+13.4 = 63.2) | F12 | Match |
| Median monthly household market income S$12,446 (2025) | F11 | Match (used twice, same value) |
| MAS core inflation 0.7% in 2025 | F13 | Match |
| "Every extra dollar of annual spending adds 25× to the target at a 4%" | F5 (arithmetic) | Match |
| "A 45-year-old retiree faces a longer [30-year] horizon" | Brief counter-argument (same reasoning) | Acceptable inference, not a new statistic |

No figure in the draft appears without a brief source. No UNVERIFIED item from the brief appears as fact: no S$ Fat FIRE threshold or S$ portfolio target; no count/popularity claim for Fat FIRE in Singapore; no happiness/satisfaction claim (the draft explicitly disclaims it: "I make no claim that a designed life guarantees a satisfying one; that was not verified, and it is not what this piece argues"); no revised "safe" withdrawal rate; Yumi's banking-years observation is labelled "a personal observation, not data about most high earners, and it carries no names, figures or quotes."

## Verification — hard rules (Spec.md)

- **No "AI-powered" / personalised-advice language:** absent (grep clean).
- **No product recommendations / target returns:** none. The 4%/3.5% figures are sourced withdrawal rates presented as arithmetic, explicitly "not a target for any household".
- **No "you should" / "you must" / "you need to" directives:** absent from the draft's prose (grep clean). Two hits cleared: "You Need to" occurs only inside the linked sibling article's title, "How Much Wealth Do You Need to Retire Comfortably in Singapore?" — a link title, not a directive in this draft's prose; the closing question ("if work became a choice tomorrow, what might an ordinary Tuesday look like…?") invites, it does not instruct.
- **No tax or legal advice:** none. The sentence "It says nothing about Singapore inflation, Singapore taxes, or a portfolio held in Singapore dollars" states a limitation of the 4% rule; it is not advice.
- **Disclaimer present:** frontmatter `disclaimer: true` (the disclaimer component and `/editorial-policy` link render automatically on article pages).
- **No accounts / login / paywall / tracking language:** absent. One grep hit cleared: "accounting for 63.2%" is the verb "accounting". The two "guarantee" hits are both negations/caveats ("would be overconfidence", "I make no claim…"), not promises.
- **Chart data vs draft vs brief:** no chart exists in the draft; the F5 table matches the brief exactly (see above). No BarChart JSON string prop to parse.

## Verification — tone against the psychology note

All six reframes remain applied as prescribed: the blank-days opening ("not because they did anything wrong, but because no one had asked them to describe those days yet"); "can quietly turn into a longer treadmill"; "The money was there; the life it was meant to fund had simply never been described"; "Tastes tend to rise with income — that is normal, not a failure"; the gatekeeping-softened Fat FIRE passage ("assumes a high income … so it is not a path open to everyone, and a smaller number was never a smaller life"); and the closing question with "There is no wrong answer". The counter-argument lands with its own softening ("The treadmill is a reason to describe the life first, not a reason to stop saving"). No shaming, pressuring or moralising language found. Biases named in the note (anchoring, present bias, status quo bias, loss aversion, mental accounting, overconfidence) are the ones the evidence supports; herding is correctly not named. The anchor swap is made explicit once, in plain words ("The described week becomes the anchor, and the number follows it").

## Verification — hero brief (read for completeness)

`hero-brief.md` specifies a real photograph of Yumi (or the site's labelled placeholder frame until one is supplied), explicitly forbids stock photography and AI-generated faces, and forbids text rendered inside the image. Compliant with Spec.md. `ogImage` is an empty string, matching all seven published articles; per SEO-GEO-STRATEGY.md the dynamic `/api/og` route covers articles with no static image.

## Notes for the acceptance gate (not risk findings)

- **Word count is at the ceiling:** body is 1,099 words by plain whitespace count against the opinion range 700–1,100. Inside the range, but any repair that adds words would exceed it.
- **Frontmatter:** description is 133 characters (≤160); slug is lowercase, hyphenated, and unique (no existing article uses it); pillar `fire-and-freedom`, author `yumi`, dates `2026-11-25`. No H1 in the body, matching all seven published articles (the H1 comes from the title template).
- **Related reading links resolve:** `/fire-and-freedom` hub plus `/articles/fat-fire-vs-lean-fire`, `/articles/how-much-wealth-retire-singapore`, `/articles/lifestyle-and-legacy-planning` — all three sibling files exist in `content/articles/`.
- **Not charted, correctly:** no S$ conversion, no CPF/life-expectancy chart, no happiness comparison — all per the brief's UNVERIFIED exclusions.
