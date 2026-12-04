# Risk Review — How to Optimise S$500,000 Cash in Singapore

**Inputs:** `article.mdx`, `chart-spec.md`, `hero-brief.md`, `research-brief.md`, `psychology-note.md`, `rate-verification-log.md`, `rates-table.md`.
**Date:** 4 December 2026.
**Result: passed: true** — no blockers. One observation (non-blocking) and one measurement note are recorded below; neither is a hard-rule violation.

---

## 1. Hard rules (Spec.md + task spec)

| Rule | Result | Evidence |
| --- | --- | --- |
| No "AI-powered" / "personalised advice" language | PASS | Mechanical grep: 0 occurrences of either phrase in body or frontmatter. |
| No specific product recommendations | PASS | Accounts are named only with their verified rates and conditions (comparison). No "open an account" or equivalent call appears. The allocation is labelled "an example for discussion, not a recommendation and not a target for any individual household." The planner is a tool, not a product. |
| No target returns | PASS | The only return-like figure is S$8,290/year, labelled "illustrative arithmetic, not a promise" in §5, in the chart note ("Not a guarantee"), and in the FAQ ("illustrative, not a guarantee"). No figure is presented as a target. |
| No "you should" / "you must" / "you need to" directives about money | PASS | Mechanical grep: 0 occurrences of all three phrases. The word "you" appears only 3 times in the body: two section headings ("How would you allocate…?", "Should you keep…?") and the required Freedom Score CTA sentence. Two borderline constructions were reviewed and passed: "money needed this month must be reachable in days" (a property of the money, not a directive to the reader) and "re-check the rates before acting" (an instruction to verify a fact, not a money decision). |
| No tax or legal advice | PASS | The word "tax" appears once, as an example of a known dated expense ("a tax bill in six [months]") — not advice. No legal content. |
| Distinguish SDIC deposits from investment products | PASS | Stated in §2 (cash management funds), §3 (allocation table), §4 (SDIC table + closing paragraph), §5 (unrated buckets), §8 (mistake bullet). Every mention pairs "not SDIC-protected" with "returns are not guaranteed". |
| Never present a maximum advertised rate as universally achievable | PASS | Every maximum rate in §6 is shown with its conditions in the same row. §2 leads with the gap between advertised maxima (5.85%, 5.25%) and the realistic figure (2.75%). §8 opens with the headline-rate mistake. |
| Disclaimer present | PASS | `disclaimer: true` in frontmatter. The page template renders the `<Disclaimer />` component (with the `/legal/editorial-policy` link) on every article page — verified in `app/(marketing)/articles/[slug]/page.tsx`. |
| No accounts, login, paywall or tracking language | PASS | None present. |
| No stock photography / AI faces | PASS | Hero brief specifies a real existing site image as a stand-in and requires a real photo of Yumi (or the labelled placeholder) before publishing; no stock or AI image is used or proposed. |

## 2. Figures — every figure traced to the brief/log

Checked mechanically: every percentage value and every S$ value in the body was extracted and compared against `rates-table.md` / `rate-verification-log.md` (and the brief §5 carry-overs). **All values match their verified source.**

- Savings maxima and conditions (5.85%, 5.25%, 4.60%, 4.10%, 3.20%, 2.40%, 2.30%, 2.10%, 2.00%, 1.90%, 1.00%, 0.40%) — match the log.
- Bonus components (OCBC 1.50/0.85/0.35/1.25/1.25, SC 0.90/0.90/1.50/2.50, BOC 3.00/0.90/0.50/0.10/0.50, CIMB tiers 0.50/1.08/1.58, UOB tiers 1.00/2.50/3.40, GXS ladder 1.01–2.00, Trust scoops) — match the log.
- Fixed deposits (CIMB 2.30/2.20/1.35, RHB 2.30/2.10/1.90 + Premier 2.40/2.20/2.00, Maybank 2.10/1.90, OCBC 1.95/1.90/1.65/1.60, ICBC 1.90/1.95, UOB 1.70, SC 1.80/2.00/2.20) and board rates (0.30–1.00%) — match the log.
- T-bills (2.09% cut-off, 2.02% median, 1.92% 1-year, S$989.58 per S$1,000, ~2.11% on cash paid) and SSBs (SBDEC26 1.83%/2.39%, SBJAN27 1.87%/2.22%, S$500 min, S$200,000 max holding, S$2 fee, applications close 28 Dec 2026 9 pm) — match the log.
- SDIC (S$100,000 per depositor per bank; DBS + POSB one member; covered/not-covered lists) — match the log.
- Illustrative arithmetic: 100,000 × 2.75% = 2,750; 150,000 × 2.30% = 3,450; 100,000 × 2.09% = 2,090; total 8,290; blended 2.37% on S$350,000; 500,000 × 0.05% = 250 — all recomputed, all correct.
- Carry-over facts (MAS guide 3–6 months / 12 months; SDIC limit rose S$75,000 → S$100,000 on 1 April 2024; 91% of depositors fully covered) — from the site's own verified emergency-fund article, as recorded in brief §5.

**Unverified items — confirmed absent as fact:** DBS/POSB FD rates, BOC FD promo rates, HL Bank FD rates, Maybank Deposits Bundle (2.40%/2.19%), GXS Main/Saving Pockets rates, GXS Holiday Boost/First Boost, HSBC Rewards+ category splits, SC Insure minimum premium (S$24,000), DBS Multiplier tier-grid figures, Trust Level Up closure claim, UOB new-funds cash promotion, any money-market fund yield, any inflation figure. Mechanical grep confirms none appears. Two deliberate boundary decisions, both documented in the brief: (a) the DBS tier-grid figures are not printed — only the verified 4.10% headline, conditions and 1.50% youth rate; (b) the Trust Level Up closure is not stated — only the verified 2.20% rate and 31 Jan 2027 end date.

**Dates:** all dates checked against the log — SBJAN27 announced 1 Dec 2026, applications close 28 Dec 2026 9 pm, issue 4 Jan 2027, maturity 1 Jan 2037; SBDEC26 issued 1 Dec 2026, maturity 1 Dec 2036; T-bill auction 3 Dec 2026, issue 8 Dec 2026, maturity 8 Jun 2027, next auction 17 Dec 2026, next 1-year 21 Jan 2027; SC FD promo ends 8 Dec 2026; OCBC 360 rates raised 1 Dec 2026. All correct.

## 3. Chart data

`BarChart` values (2,750 / 3,450 / 2,090) match the §5 arithmetic table and brief §1.7 exactly; the sum (8,290) matches the article total. JSON string parses. `unit=""` is passed, so no `%` suffix renders on dollar values (the known BarChart defect is sidestepped; see `chart-spec.md`). Caption and "illustrative" note present.

## 4. Tone (against the psychology note)

- No shaming: holding cash is presented as legitimate; the S$250 contrast is arithmetic, not an accusation.
- Exploratory phrasing throughout ("One approach is…", "One way to think about it is…", "It depends on…"). No directive advice.
- The five behaviours in the psychology note (loss aversion, present bias, anchoring, status quo, mental accounting) are each addressed: the realistic 2.75% is shown beside the 5.85%/5.25% headlines (anchoring); expiry dates are stated as facts, not countdowns (present bias); the allocation is framed by purpose/job (mental accounting); the current arrangement is treated as a starting point, not a mistake (status quo/loss aversion).

## 5. Observation (non-blocking)

**T-bill/SSB source link granularity.** The §6 sources line links `[ask.gov.sg](https://www.ask.gov.sg)` (the homepage) rather than a specific answer page, because the verification log's method note records that the figures are MAS's own data confirmed via ask.gov.sg and same-day MAS checks, while the mas.gov.sg pages were not opened directly. The link resolves and the source is named honestly. At publish time the publisher may prefer a direct MAS auction-results link; this does not block the draft.

## 6. Measurement note (not a compliance finding)

Body word count is **3,756 words** (prose 2,604 + tables 1,152). See `acceptance-report.md` for the word-count analysis — the total exceeds the task's ~3,000 ceiling while the prose alone (2,604) sits inside the 2,500–3,000 range. This is a measurement question for the acceptance gate, not a hard-rule violation; no hard rule constrains word count.

---

**Verdict: passed: true. No blockers. No findings requiring repair.**
