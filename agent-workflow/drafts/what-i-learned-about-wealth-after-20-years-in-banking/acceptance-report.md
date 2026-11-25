# Acceptance Report — Round 2 of 3
## "What I Learned About Wealth After 20 Years in Banking"

- **Article:** `what-i-learned-about-wealth-after-20-years-in-banking` (opinion style, pillar `wealth-foundations`)
- **Inputs checked:** `article-draft.mdx`, `research-brief.md`, `script-draft.md`, `psychology-note.md`, `chart-spec.md`, `hero-brief.md`, `risk-review.md`
- **Rules applied:** `Spec.md` hard rules (non-negotiable), `SEO-GEO-STRATEGY.md`, `roles.md` role card 7, `acceptance-test.md` §§A–F, `styles.json` (opinion: 700–1,100 words)
- **Risk review folded in:** round-2 risk review verdict is `passed: true`, 0 findings, 0 blockers; its six round-1 repair verifications were spot-checked against the draft and confirmed (see §B/C below).
- **Verdict: PASS — passed: true, retryable: true, blockers: none, failed checks: none**

## Mechanical verification performed this round

- Frontmatter parsed with a script (not by eye): all 11 contract fields present.
- Description length counted: 156 chars (≤160).
- Word count counted three ways: 1,065 with markup/URLs stripped (the counting method that matches the style range), 1,169 raw tokens including markup/URLs. The stripped count is inside the opinion range 700–1,100.
- BarChart `data` prop extracted and parsed as JSON: parses cleanly.
- Grep gates run case-insensitively over the whole draft file.
- Every external link in the draft fetched with `curl -L` (browser User-Agent): all 8 return HTTP 200. Note: the three `cpf.gov.sg` links return 403 to a bare curl with no User-Agent (bot-blocking) and 200 with a browser User-Agent — live pages, not dead links.
- Internal links checked against the repo: pillar hub route `app/(marketing)/wealth-foundations/page.tsx` exists; both sibling articles exist as `content/articles/wealth-foundations-five-numbers.mdx` and `content/articles/emergency-fund-size-singapore.mdx`.
- Slug checked against all 7 existing article files: unique. Title checked against all 7 existing titles: unique.
- Derived arithmetic re-computed: 1.04^20 = 2.191, 1.025^20 = 1.639, 21,360 / 220,400 = 9.69% — all match the draft.

## A. Frontmatter & structure — PASS

- [x] Frontmatter parses: title, description (156 chars), slug, pillar `wealth-foundations` (one of the six in `content/site.ts`), tags (5), publishedAt/updatedAt `2026-11-25`, author `yumi`, heroImage `/images/articles/wealth-foundations.jpg`, ogImage `""`, disclaimer `true`.
- [x] Slug lowercase, hyphenated, unique — no existing article uses it.
- [x] Word count 1,065 (stripped) — inside the opinion range 700–1,100.
- [x] Opinion structure, in order: stance in the first paragraph ("wealth is a system, not a salary"); "Why I hold it" with the supporting facts; "The honest counter-argument"; "What I would watch next"; "Related reading".
- [x] Not the `script` style — N/A.

Note on `ogImage: ""`: empty, matching all 7 existing published articles; the dynamic `/api/og` route supplies the 1200×630 image, per the hero brief and the SEO strategy. Not a defect.

## B. Content rules (hard rules) — PASS

- [x] No "AI-powered" or "personalised advice" language (grep-verified, both spellings).
- [x] No specific product recommendations; no named bank product; no target returns. The 10.73% STI figure is past performance, paired in the same paragraph with "Past performance is not a promise of future returns".
- [x] No "you should" / "you must" / "you need to" / "you have to" directives (grep-verified). The only second-person wording is the possessive "your own picture" in an exploratory sentence.
- [x] No tax or legal advice. The word "tax" occurs only inside the IRAS source URL.
- [x] Disclaimer present (`disclaimer: true`).
- [x] No accounts, login, paywall or tracking language. "Account" occurs only as CPF account names (Ordinary / Special / MediSave / Retirement Accounts).
- [x] No stock photography, no AI-generated faces: the hero brief specifies a real photo of Yumi or the site's labelled placeholder frame, and explicitly forbids stock photos, AI faces, and photos of anyone else.

## C. Facts & sources — PASS

Every figure below was checked against the brief; all match with the same value and a named, linked source.

| Draft figure | Brief | Result |
|---|---|---|
| CPF Ordinary Wage ceiling S$8,000/mo from 1 Jan 2026; annual ceiling S$102,000 | F11 | Match |
| CPF OA 2.5%, SMRA 4% p.a., 1 Oct–31 Dec 2026; floors reviewed quarterly; 4% floor extended to 31 Dec 2027 | F4, F5 | Match |
| OA formula ≈0.32%, SMRA formula 3.06% for Q4 2026 | F7 | Match |
| S$1 at 4% for 20 years ≈ S$2.19; at 2.5% ≈ S$1.64, labelled "as an illustration" and "arithmetic, not a forecast" | D1 | Match — re-computed 2.191 / 1.639 |
| BRS S$110,200; FRS S$220,400; ERS S$440,800 (2026 cohort, male member) | F8, F9 | Match |
| CPF LIFE payouts S$950 / S$1,780 / S$3,440 a month from 65, Standard Plan, for life (male member) | F9 | Match — scope qualified as male member in prose, table header, chart caption and note |
| S$1,780/mo = S$21,360/yr ≈ 9.7% of S$220,400, explicitly "a payout rate, not an investment return: it includes the return of the sum itself" | D2 | Match — re-computed 9.69%; the psychology note's required clarifying sentence is present |
| Deferring CPF LIFE to 70 raises FRS payout to ≈ S$2,380/mo, up to 7% more per year of deferment | F10 | Match — with the trade-off ("costs five years of payouts") and "no single right answer" balancing line |
| SDIC protects SGD deposits up to S$100,000 per depositor per Scheme member, up from S$75,000 on 1 Apr 2024, ~91% of depositors fully covered; excludes foreign-currency deposits, structured deposits, investment products | F15 | Match — exclusion kept, as the psychology note required |
| Median monthly household employment income S$11,297 in 2024 | F19 | Match |
| STI total return 10.73% p.a. over 10 years to 30 Jun 2026; fell 33.5% from its peak; 2024 +23.5%, 2025 +28.6%, after 8.4% (2022) and 4.8% (2023) | F16, F17, F18 | Match |

- [x] Every named source is linked and the link resolves: all 8 external links return HTTP 200 (see mechanical verification above). The IRAS link's URL contains balanced parentheses (`central-provident-fund(cpf)-relief-for-employees`); under CommonMark balanced parentheses are valid inside a link destination, so it parses in full.
- [x] Dates are correct for the figures they describe (Q4 2026 rates, 2026 cohort, 2024 income, 10 years to 30 Jun 2026). No stale figure presented as current.
- [x] No invented statistics, quotes or dates. Nothing from the brief's REPORTED (R1–R5) or UNVERIFIED (U1–U4) sections appears as fact. The 2027-cohort FRS figure from the brief's watch-next section is correctly not stated (the draft mentions the 2027 cohort without a value). Yumi's twenty years are framed as first-person recollection ("In my twenty years, I watched…"), no client identifiable, no internal bank practice claimed.
- [x] The psychology note's biases are the ones the evidence supports, each defined in one line: present bias, loss aversion, status quo bias, anchoring. Herding is correctly not named; mental accounting and overconfidence are correctly not presented as findings. The draft's loss-aversion sentence no longer contains the unsourced "roughly twice as strong" factor (round-1 repair verified).

## D. Visuals — PASS

- [x] Chart data matches the draft's table and prose and brief F9 exactly: Basic 950, Full 1,780, Enhanced 3,440.
- [x] BarChart data is a JSON **string** prop and parses as JSON: `{"series":["Monthly payout"],"groups":[{"label":"Basic (S$110,200)","values":[950]},{"label":"Full (S$220,400)","values":[1780]},{"label":"Enhanced (S$440,800)","values":[3440]}]}`.
- [x] Chart has a caption ("Estimated CPF LIFE monthly payouts from age 65, Standard Plan (male member, 2026 cohort)") and a note stating "Sourced figures, not illustrative" — correct, since the numbers are sourced (F9), not illustrative.
- [x] One chart only, within the opinion style's maximum of one. The illustrative compounding figures (D1) and the deferral figure (F10) are prose-only, as the chart spec requires.
- [x] `unit=""` is deliberate and documented in the draft's Illustrator note and the chart spec (known site defect: BarChart defaults unit to "%" and has no "$" prefix prop). Data values were not altered to work around it.
- [x] No text inside an image that the article does not also state in words (chart values are in the SVG, caption and table; the placeholder hero carries only the article's own title/author).

## E. SEO / GEO — PASS

- [x] Title unique (checked against all 7 existing titles); description unique (156 chars, written for a human scanning results).
- [x] Article opens with the stance in a 4-sentence first paragraph ("wealth is a system, not a salary") — the opinion style's required opening; the explainer-style direct-answer rule does not apply to this style, and the stance paragraph functions as the direct answer.
- [x] Related reading links to the pillar hub (`/wealth-foundations`, route exists) + 2 sibling articles (both files exist); every link resolves.
- [x] Exactly one H1: no `# ` heading in the MDX body — the title in frontmatter is rendered as the page H1 by the article template, the same convention as all 7 existing articles (verified: none of them carries an H1 in the body).
- [x] Dates (published/updated 2026-11-25) are real — today — and in frontmatter; the article page renders them from frontmatter.

## F. Read-through — PASS

- [x] Read through in full: no sentence a reader would trip over. Jargon is explained at first use: CPF LIFE ("the national scheme that turns a retirement sum into a monthly income for life"), the 33.5% fall ("fell 33.5% from its peak"), the payout rate ("a payout rate, not an investment return").
- [x] Tone is empathetic and exploratory; nothing shames or pressures the reader. All eight psychology-note reframes are applied (verified: reframes 1, 2, 3, 4, 5, 6, 8 present in the draft's wording; reframe 7's fear-framed closing question does not appear at all). The counter-argument gives the bank's side a fair hearing ("products exist because people ask for them — including me, at times").
- [x] The takeaway is clear in one sentence: wealth is a system, not a salary.

## Round-1 repairs — all verified fixed (re-check)

All six round-1 findings from the risk review were confirmed fixed in this draft: word count inside 700–1,100 (1,065 stripped); CPF LIFE payouts qualified as male member in prose, table, chart caption and note; "roughly twice as strong" removed; "Waiting pays more" lead removed and replaced with the full trade-off; the time-in-the-market sentence carries reframe 5 verbatim; reframe 3 applied ("starts small, with one automatic step, not a finished plan").

## Observations (not findings — no action required for this gate)

- `chart-spec.md` (written before the round-1 repair) still records the chart caption as "Estimated CPF LIFE monthly payouts from age 65, Standard Plan (2026 cohort)" without the male-member qualifier. The draft's caption is the correct one. The chart data matches in all three places (draft, spec, brief), so this does not affect the verdict; updating the spec's caption line to match the draft would remove the discrepancy.
- The word "drawdown" is used in "What I would watch next" without a one-line definition there; the concept is explained in plain words at first use ("fell 33.5% from its peak"), so a reader can follow. A one-line definition at first use would be a polish, not a repair.

## Findings

None.

## Blockers

None.
