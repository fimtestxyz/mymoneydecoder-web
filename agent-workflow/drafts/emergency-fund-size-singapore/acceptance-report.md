# Acceptance Test — Round 2 of 3
**Article:** "How Big Should an Emergency Fund Be in Singapore?" (`emergency-fund-size-singapore`)
**Pillar:** wealth-foundations · **Style:** explainer (900–1,400 words)
**Gate:** Acceptance Test (role 7, last gate) · **Inputs checked:** `article-draft.mdx`, `research-brief.md`, `script-draft.md`, `psychology-note.md`, `chart-spec.md`, `hero-brief.md`, `risk-review.md`
**Verdict: PASSED — 0 failed checks, 0 blockers**

Risk review round 2 said `passed=true` with 0 findings and 0 blockers. This gate folds that verdict in and re-verifies it mechanically. Both round-1 failures are confirmed fixed in the repaired draft (see §G). No hard-rule violation, no invented figure, no blocker. The draft is accepted.

## A. Frontmatter & structure — PASS

Verified mechanically (frontmatter parse + word count):

- Frontmatter parses; all 11 required fields present: title, description, slug, pillar, tags, publishedAt, updatedAt, author, heroImage, ogImage, disclaimer.
- Description 159 characters (limit 160). Title 49 characters.
- Slug `emergency-fund-size-singapore`: lowercase, hyphenated, unique — none of the six existing articles uses it; title is also unique against all six.
- Pillar `wealth-foundations` is one of the six in `content/site.ts`. Author `yumi`. `disclaimer: true`.
- Dates `publishedAt` / `updatedAt` `2026-11-24` — real dates; the article template renders them visibly (verified in round 1 in `app/(marketing)/articles/[slug]/page.tsx`).
- Word count: **1,318** words of body by this round's counting method (round 1 counted 1,375 by a slightly different method) — inside the explainer range 900–1,400 under either method.
- Structure follows the explainer order: 3-sentence direct answer → facts as tables/lists with named sources → "What it means" → Related reading. Not the `script` style, so the script-output check does not apply.

## B. Content rules (hard rules from Spec.md) — PASS

Grep gates run on the draft, all clean:

- No "AI-powered" / "personalised" / "personalized" language. No "you should", "you must", "you ought", "noindex", "nofollow", "tax advice", "legal advice", "guaranteed return".
- The single "you need to" hit is only the *title* of the linked sibling article ("How Much Wealth Do You Need to Retire Comfortably in Singapore?") in Related reading — not a directive in the draft's prose.
- The two "login" hits are only the substring inside the Citi-hosted MAS Guide PDF URL (`…/prelogin/…`) — not login language.
- No specific product recommendations: the only places money is named are the categories the MAS Guide itself names (savings accounts, Singapore Savings Bonds), described factually with sourced facts. No bank, account or product is named or recommended. No target returns, no interest rates.
- `disclaimer: true` in frontmatter; the article template renders the `<Disclaimer />` component on every article page (verified in round 1), so the disclaimer + `/editorial-policy` link are automatic.
- No accounts, login, paywall or tracking language.
- Hero brief specifies a real photo of Yumi or the site's labelled placeholder frame — no stock photo, no AI-generated face. (`public/images/articles/` is empty in the repo, so the template falls through to the placeholder, exactly as the brief specifies and exactly as all six published articles currently behave.)

## C. Facts & sources — PASS

- Every figure in the draft was checked against the research brief (F1–F19 + §2 derived calculations). All match; the risk review's figure-by-figure table was spot-verified here: table arithmetic re-verified mechanically (all nine 3/6/12-month products correct: $3,233 → $9,699/$19,398/$38,796; $5,931 → $17,793/$35,586/$71,172; $9,125 → $27,375/$54,750/$109,500); 29.8 + 20.0 + 13.4 = 63.2; 100 − 57.3 = 42.7.
- Every external URL in the draft appears in the brief's §7 source list. All 11 distinct external URLs resolved HTTP 200 in round 1 (with a browser User-Agent); three were re-checked live this round and returned 200 (MOM unemployment, SDIC FAQ, savings.sg). The URL set is unchanged since round 1, so the round-1 resolution result stands.
- No UNVERIFIED item from brief §6 appears as fact: no SSB/T-bill/savings-account rates, no $75,500 BHS figure, no "20% builds three months a year" rule, no separate-account MoneySense claim, no retrenchment-benefit norm. Derived figures are labelled "illustrative arithmetic" on 2023 all-category spending every time they appear, with the 2023 date and the not-essentials-only qualification carried.
- Psychology note §1: five biases named (anchoring, mental accounting, present bias, loss aversion, overconfidence), each defined in one line, each tied to brief evidence; herding and status quo bias deliberately excluded with reasons. All seven reframes (§2a–g) are present in the draft, including the two repaired sentences (see §G).

## D. Visuals — PASS

- BarChart data is a JSON **string** prop and parses as JSON (verified mechanically). Data matches the draft's table and the brief §2 exactly: series `["3 months", "6 months"]`; groups $3,233 → [9699, 19398], $5,931 → [17793, 35586], $9,125 → [27375, 54750]; all six products re-verified.
- Caption ("Illustrative emergency fund size at three spending levels") and the "illustrative" note (2023 average, all categories, not essential spending only, SingStat source) are both present. One chart total — within the explainer maximum of one.
- Chart values also appear in the prose table and caption, so no text inside an image goes unstated in words.
- Hero brief: labelled placeholder until a real photo of Yumi is supplied; no stock photo, no AI face.

## E. SEO / GEO — PASS

- Title unique, description unique (159 chars), both written for a human scanning results.
- Article opens with a **3-sentence direct answer** (verified mechanically).
- Related reading links to the pillar hub `/wealth-foundations` (route exists: `app/(marketing)/wealth-foundations/page.tsx`) + 2 sibling articles — `/articles/wealth-foundations-five-numbers` and `/articles/how-much-wealth-retire-singapore` — both exist as files in `content/articles/`. All three internal links resolve to real pages.
- Exactly one H1: the template renders the frontmatter title as the single `<h1>`; the MDX body contains zero `#` headings (7 `##` sections). Matches the pattern of all six published articles.
- Published/updated dates are real and rendered visibly by the template. JSON-LD Article + BreadcrumbList is rendered by the template.
- `ogImage: ""` — not a defect (see §G): `lib/seo.ts` `articleOgImage()` falls back to the dynamic `/api/og` route (1200×630 PNG) when `ogImage` is empty, and all six published articles ship with `ogImage: ""`.

## F. Read-through — PASS

- Read aloud: no sentence a reader would trip over; jargon is explained in one line where it appears (Basic Healthcare Sum, Deposit Insurance Scheme, Singapore Savings Bonds are each defined on first use).
- Tone is empathetic and exploratory throughout; the round-1 imperative is gone (see §G). No shaming, no pressure, no timetable ("The guide gives a range and a method, not a deadline — and no timetable is set here").
- Takeaway is clear in one sentence: "In the guide's framing, the fund is a number of months of essential spending — three to six months as a starting point, 12 months when income is irregular — kept as reachable cash rather than as CPF." (The closing question ends on a starting point, not a verdict, per psychology note §2g.)

## G. Round-1 findings — both confirmed fixed

- **Finding 1 (directive imperative): FIXED.** The flagged sentence ("Either way, the method is the same: start from essentials, then multiply by the number of months.") is gone. The draft now uses the psychology note's descriptive wording verbatim: "The method is to start from essentials and multiply by the number of months."
- **Finding 2 ("middle of the range" imprecise): FIXED.** No "middle" remains in the draft. The section now reads: "Three months is the starting point in the official guide, and six months is where the re-entry data sits." — the psychology note's wording (§2b).
- **Risk-review Finding 3 (`ogImage: ""`): remains overturned, not a failure.** Re-verified this round in `lib/seo.ts`: `articleOgImage()` is explicit by design ("explicit ogImage, else the dynamic OG route"), and the frontmatter field is present (empty string, not missing), so the `REQUIRED_FIELDS` presence check in `lib/mdx.ts` passes. No fix needed; the writer correctly left it unchanged.

## Failed checks

None.

## Blockers

None. No invented statistic, no unsourced figure, no hard-rule violation, and no fact that cannot be verified.

## Feedback for repair

None — the draft is accepted. Next step per the workflow: collect the drafts into `agent-workflow/drafts/emergency-fund-size-singapore/`. Publishing (moving the draft to `content/articles/`) remains a separate human decision.
