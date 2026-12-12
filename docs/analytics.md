# GA4 + GTM Analytics — event catalogue, GTM setup, and verification

> **Status (updated 2026-12-12).** The old GTM container
> `GTM-MFWKD462` / GA4 `G-ST8N6D4NQ6` were abandoned in a fresh start
> on 2026-12-11. Current stack: GTM container `GTM-K3JZBXHX`, GA4
> `G-NJZRTKCXQ8`, installed once in `app/layout.tsx`; no second
> GTM/gtag snippet anywhere. GTM Version 2 is published (data-layer
> variables, triggers and GA4 event tags for the core events) and
> nine GA4 custom dimensions are registered; `article_view`,
> `freedom_check_start`, `freedom_check_complete`,
> `freedom_score_start` and `freedom_score_complete` were verified
> live in Realtime on 2026-12-11. Events in the catalogue below
> beyond those still need their own GTM tag/trigger before they
> reach GA4 — check the container before assuming any given event
> is flowing. Sections below that name the old IDs are the
> historical record of the 2026-12-07 audit, not the current setup.
>
> **Banding (current):** no exact score, date or amount is pushed.
> Scores go as 10-point bands (`freedom_score_band` / `score_band`,
> e.g. `70-79`, top band `90-100`), amounts as
> `calculator_amount_range`, ages as decades, and the Footprint
> freedom date as a five-year `freedom_date_band` — or
> `not_reached` when the projection does not reach it (the
> `blueprint_reviewed` event still fires). `lifestyle` values are
> lowercase everywhere (`lean`/`comfortable`/`fat`/`custom` from
> FIRE; `lean`/`comfortable`/`affluent` from the Basic Freedom
> Check, normalised in `lib/analytics.ts`). Register the band
> params (`freedom_score_band`, `score_band`, `freedom_date_band`)
> as event-scoped custom dimensions; do not register exact-score
> metrics — none are sent. Consent Mode v2 defaults denied; Accept
> grants `analytics_storage` only (advertising stays denied), and
> withdrawing via "Cookie settings" also deletes the `_ga*`
> cookies. `<Analytics />` (`@vercel/analytics`) is a separate,
> cookieless system, runs regardless of the banner, and is not GA4.
>
> This doc supersedes `docs/ga4-linkedin.md` (deleted — it contradicted
> the code in five places; see §13). The LinkedIn / OG material from it
> is carried over in §12. `lib/analytics.ts` is the single event
> catalogue — every dataLayer push goes through `trackEvent` there.

## 1. Event catalogue

Every event below was triggered headlessly on the production build and its
dataLayer payload captured (evidence: `~/workspace/your_files/ga4-test-evidence/`,
summarised in §11). "Dual-fire" means the code pushes two (or more) event
names for one user action, each exactly once — the legacy name keeps existing
GTM tags working while the new name is the canonical one. `internal_traffic:
true` is attached to every code-pushed event while the `?internal=1` device
flag is set (§9); it is omitted from the tables for brevity.

### 1.1 Standard GA4 events (code-pushed)

| Event | Trigger | Parameters | Where it fires |
|---|---|---|---|
| `page_view` | App Router soft navigation only. The initial load's `page_view` comes from the GTM Google tag, **not** from code — the code deliberately skips the first mount. | `page_location` (full URL incl. query), `page_title` | `components/AnalyticsTrackers.tsx` (`usePathname` effect, 200ms delay so Next.js has applied the new `document.title`) |
| `scroll` | Page scrolled to ≥ 90% of document height, once per page | `percent_scrolled: 90`, `page_location` | `components/AnalyticsTrackers.tsx` |
| `click` | Any external `<a href="http…">` click, excluding this site's own origin; file links (`.pdf`, `.csv`, …) fire `file_download` instead | `link_url`, `link_domain` | `components/AnalyticsTrackers.tsx` (one delegated document listener) |
| `file_download` | Calculator export download starts (HTML summary / PNG); external file links (`.pdf` etc.) | `file_name`, `file_extension`, `link_url` (external links only), `calculator_type` (calculator exports only) | `components/CalculatorExport.tsx`, `components/AnalyticsTrackers.tsx` |
| `form_submit` | Comment form accepted (HTTP 201); contact form submitted (mailto opened) | `form_id` (`article-comment` \| `contact`); `article_slug`, `article_title` on `article-comment` only | `components/ArticleDiscussion.tsx`, `components/ContactForm.tsx` |
| `sign_up` | Newsletter signup succeeds (`/api/newsletter` `res.ok`) | `method: "kit_double_optin"`, `source`, `already_subscribed` (bool) | `components/Newsletter.tsx` via `trackNewsletterSignup` |

Notes:

- `page_view` (code) fires **exactly once per soft navigation** — verified
  home → article → articles index → article → calculator → blueprint, each
  with the correct title. The 200ms title delay fixes the empty-title race
  found in Phase 2. Full page loads produce **zero** code `page_view`s.
- `click` also fires for share-platform anchors (LinkedIn/WhatsApp/…):
  one share click produces `share_click` + `article_share` + `click`. That
  is the intended GA4 Enhanced-Measurement-equivalent behaviour, not a bug
  — but see §3.3: the container's own EM outbound-click must be off or it
  doubles this.
- `form_submit` with `form_id: contact` means the mailto link was opened in
  the visitor's own email app. **Delivery is unverified** — it is not a
  sent-email event.
- `sign_up` never fires on the 503 "coming soon" response (no Kit keys) or
  on errors. Verified live: 0 events on 503.

### 1.2 Article events

| Event | Trigger | Parameters | Where it fires |
|---|---|---|---|
| `article_view` | Article page mount, once per slug per load; re-fires on article → article soft nav (template mounts `<ArticleAnalytics key={slug}>`) | `article_slug`, `article_title`, `article_category` | `components/ArticleAnalytics.tsx` |
| `article_engaged` | 30s of cumulative **visible** time on the article (timer pauses while the tab is hidden), once per slug | `article_slug`, `article_title`, `article_category` | `components/ArticleAnalytics.tsx` |
| `article_scroll_50` | ≥ 50% of the `<article>` body past the viewport bottom, once per load | `article_slug`, `article_title`, `article_category` | `components/ArticleAnalytics.tsx` |
| `scroll_75` | ≥ 75% of the article body, once per load | `article_slug`, `article_title`, `article_category` | `components/ArticleAnalytics.tsx` |
| `article_scroll_90` | ≥ 90% of the article body, once per load | `article_slug`, `article_title`, `article_category` | `components/ArticleAnalytics.tsx` |
| `article_feedback` | "Was this article helpful?" answered, once per load (answer persisted in localStorage) | `article_slug`, `article_title`, `article_category`, `helpful` (bool) | `components/ArticleFeedback.tsx` |
| `article_comment_start` | Comment textarea first focused, once per load | `article_slug`, `article_title` | `components/ArticleDiscussion.tsx` |
| `article_comment_submit` | Comment accepted (HTTP 201 only) | `article_slug`, `article_title` | `components/ArticleDiscussion.tsx` |
| `article_share` | Share action (any platform), alongside `share_click` | `article_title`, `article_category`, `page_location` (full URL), `platform`, `article_slug`, `content_url` | `lib/analytics.ts` (`trackShareClick`) |
| `share_click` | Share action (any platform) | `platform` (`linkedin` \| `whatsapp` \| `facebook` \| `x` \| `copy_link` \| `native_share` \| `download_image`), `article_slug` (nullable), `article_title`, `content_url` (canonical, no UTM), `location` (`article-top` \| `article-bottom` \| `floating` \| `card` \| `article-actions`) | `components/ShareButtons.tsx`, `components/ArticleShareButton.tsx`, `components/CashRateComparison.tsx` (rate-card share/download/copy; no once-per-platform guard — repeat shares of the comparison are real distribution; cancelled share sheet fires nothing) |
| `share_mymoneydecoder_click` | Homepage "Share the Freedom" CTA, once per interaction (no once-per-platform guard — repeat shares are real distribution) | `share_method` (`native_share` \| `fallback` \| `copy_link` \| `linkedin` \| `whatsapp` \| `email`), `page_location` (path only), `page_section: "share_freedom"` | `components/ShareFreedom.tsx` |

Notes:

- `location: "card"` is dead — article cards have no share buttons since
  the homepage cleanup (`936976c`). The value is kept in the type only.
- `share_mymoneydecoder_click` with `share_method: whatsapp` is what a
  desktop/headless browser produces (no `navigator.share`): the button
  opens the WhatsApp share URL in a new tab. `native_share` (mobile share
  sheet) was not exercised headlessly. A cancelled native sheet fires
  nothing.
- The comment form (and `article_comment_*` / `form_submit`) only exists
  where an article opts in via frontmatter `discussion: true` — as of this
  test, only `financially-independent-without-a-salary`. Every other
  article has no discussion section at all.
- `article_view` fires once per article load even for very short articles;
  the scroll thresholds fire when the article is fully shown.

### 1.3 Calculator events

Calculator identity: every calculator event carries `calculator_type` +
`calculator_version` (`"1.0"` for all five). Types: Freedom `simple`,
FIRE `comprehensive`, cash planner `cash-allocation`, SRS `srs`.
`completion_status` is `"started"` on
`calculator_start`, `"in_progress"` on `calculator_step_complete`,
`"completed"` on `calculator_complete` / `calculator_result_view`.

| Event | Trigger | Parameters | Where it fires |
|---|---|---|---|
| `calculator_view` | Calculator page mount (FIRE, Freedom) / calculator first render (SRS) | `calculator_type`, `calculator_version` | `components/FireCalculator.tsx`, `components/FreedomCalculator.tsx`, `components/SrsCalculator.tsx` |
| `calculator_start` | Leaving step 1 (FIRE, Freedom) / first edit (cash planner) — once per load | `calculator_type`, `calculator_version`, `completion_status: "started"`; cash planner adds `calculator_id: "cash-allocation"`, `article_slug` | `components/FireCalculator.tsx`, `components/FreedomCalculator.tsx`, `components/CashAllocationPlanner.tsx` |
| `calculator_step_complete` | Leaving a numbered step, forward **and** back (`step_direction`) | `calculator_type`, `calculator_version`, `step` (number), `step_direction` (`forward` \| `back`), `completion_status: "in_progress"` | `components/FireCalculator.tsx` (`goToStep`), `components/FreedomCalculator.tsx` (`goTo` / `goBack`) |
| `calculator_complete` | Results reached **and** the result passes the validity gate (finite, score 0–100 where applicable, age null or 18–100); once per run | `calculator_type`, `calculator_version`, `completion_status: "completed"`, `calculator_amount_range`, `*_age_decade` (see §1.4); Freedom adds `freedom_score_band`; FIRE adds `lifestyle`; cash adds `calculator_id`, `article_slug` | `components/FireCalculator.tsx`, `components/FreedomCalculator.tsx`, `components/CashAllocationPlanner.tsx` |
| `calculator_result_view` | First entry to the results step, regardless of validity (the user saw the results even if the numbers did not validate as a completion) | `calculator_type`, `calculator_version`, `completion_status: "completed"` | `components/FireCalculator.tsx`, `components/FreedomCalculator.tsx` |
| `calculator_report_preview` | Freedom results CTA "Continue to your Blueprint" (opens the **free** Blueprint questionnaire) | `calculator_type: "simple"`, `calculator_version` | `components/FreedomCalculator.tsx` |
| `calculator_reset` | Cash planner Reset click (every click, no once-guard) | `calculator_id`, `calculator_type`, `calculator_version`, `article_slug` | `components/CashAllocationPlanner.tsx` |
| `blueprint_started` | Blueprint questionnaire mount | — | `components/BlueprintQuestionnaire.tsx` |
| `blueprint_step_completed` | Leaving a Blueprint step (forward only, after validation) | `step` | `components/BlueprintQuestionnaire.tsx` |
| `blueprint_reviewed` | Review screen reached with a valid engine result (including not-reached) | `freedom_date_band` (five-year band or `not_reached`), `score_band` | `components/BlueprintQuestionnaire.tsx` |
| `blueprint_interest_click` | "Notify me when the Blueprint Report launches" form submitted (Blueprint page) — interest in the future report, not a signup or purchase | — | `components/BlueprintNotifyMe.tsx` via `components/Newsletter.tsx` (`onSubmitClick`) |

Notes:

- FIRE has 4 steps + results; Freedom has 7 steps + results. Back-button
  steps are tracked (`step_direction: "back"`); "Start again" / "Clear all"
  from results fire nothing (a reset, not a step move) and do not re-fire
  a completion.
- `hero-mini` is GONE. The homepage hero calculator was removed with
  the Homepage Freedom Score section (2026-12-05): the homepage no
  longer runs a calculator or fires `calculator_view` on load. The
  section fires its own events instead — see §1.7. Historical GA4
  data still contains `hero-mini` `calculator_view` events from
  before the removal.
- The SRS calculator fires `calculator_view` only (verified on the SRS
  article). Its start/complete events do not exist yet.
- `blueprint_*` events are deliberately **not** standardised into
  `calculator_*` names: the Blueprint is a questionnaire, not a calculator.
  They are new GA4 event names — a GTM tag mapping for them is a follow-up
  (the existing `freedom_calculator_*` triggers will not catch them).

### 1.4 Privacy buckets — what is never sent

No typed input is ever sent with any event — only computed results, and
only bucketed. Verified programmatically over every captured payload
(§11): **zero** occurrences of the exact test input values and **zero**
occurrences of the forbidden param keys.

| Sent | Not sent |
|---|---|
| `calculator_amount_range`: `under-100k` \| `100k-500k` \| `500k-1m` \| `over-1m` | Exact dollar amounts — the old params `freedom_number` / `fire_number` (exact rounded S$) are **gone from every event, legacy names included**. They survive only as function-input names in `lib/analytics.ts` (gate inputs, bucketed before sending) and in this doc for historical interpretation. |
| `fire_age_decade` / `freedom_age_decade`: `20s` \| `30s` \| `40s` \| `50s` \| `60s` \| `70s` \| `80+` (null if the projected age is null) | Exact projected ages — the old params `freedom_age` / `fire_age` are gone the same way. |
| `freedom_score_band` / `score_band` (10-point bands), `freedom_date_band`, `lifestyle` (lowercase: `lean` \| `comfortable` \| `fat` \| `custom` \| `affluent`) | No name, email, phone, or any typed income/asset/liability figure. Emails and names go only to the server APIs (`/api/newsletter`, `/api/comments`) in the request body, never to the dataLayer. |

Historical data note: pre–Phase 2 GA4 data contains the exact
`freedom_number` / `fire_number` / `freedom_age` / `fire_age` params on
`freedom_calculator_complete` / `calculator_completed` /
`freedom_score_generated`. Those params stop appearing from the Phase 2
deploy onward; the replacement buckets above are the continuity mapping.

### 1.5 CTA + newsletter events

| Event | Trigger | Parameters |
|---|---|---|
| `cta_click` | Any tracked CTA: hero CTAs, article CTAs, Freedom results CTA | `cta_id`, `cta_label`, `destination`, `location` |
| `freedom_calculator_click` | In-article "Calculate Your Freedom Score" CTA (dual-fires `cta_click` with `cta_id: freedom-calculator-article`) | `article_slug`, `article_title`, `cta_placement: "article-cta"` |
| `freedom_blueprint_click` | In-article "Explore the Freedom Blueprint" CTA (dual-fires `cta_click` with `cta_id: freedom-blueprint-article`) | `article_slug`, `article_title`, `cta_placement: "article-cta"` |
| `newsletter_signup` | Newsletter signup succeeds (dual-fires `sign_up`) | `source` (`homepage` \| `article` \| `my-story` \| `contact` \| `footer` \| `blueprint` — the `article` mount arrived with the PR B article template, the `blueprint` mount with the §6.2 notify-me box; note `source: "blueprint"` is not yet in the `/api/newsletter` allowlist, so those signups succeed but land without a `signup_source` field), `already_subscribed` (bool) |

`cta_id` values in use: `hero-freedom-calculator`,
`hero-explore-insights`, `freedom-calculator-article`,
`freedom-blueprint-article`, `homepage-freedom-score-calculate`
(destination `/tools/freedom-calculator`, location
`homepage-freedom-score-section`), `homepage-freedom-score-methodology`
(destination `/freedom-score-methodology`, location
`homepage-freedom-score-section`), `build-freedom-plan` (destination
`/tools/freedom-calculator`, location `freedom-calculator-results` —
note the destination is the calculator page, not the Blueprint page;
the button navigates via `router.push("/tools/freedom-blueprint")`).

### 1.7 Homepage Freedom Score section events

> **Dead since Enhancement Phase 1 (PR #11, 2026-12-06).** The
> homepage Freedom Score section left the homepage — the Basic
> Freedom Check replaced it — and it is not rendered on
> `/tools/freedom-calculator` either (that page mounts the wizard).
> These events therefore almost certainly never fire any more. The
> helpers are kept deliberately (the section component and its tests
> are retained for possible reuse), but do not build reports on
> these names and do not count them in any funnel.

The homepage Freedom Score section (2026-12-05) shows an
ILLUSTRATIVE example (72/100) and computes no personal score, so
these events carry NO `calculator_type` / `calculator_version` —
this is not a calculator. Full-calculator starts and completions
are tracked by the calculator itself
(`trackFreedomCalculatorStarted` / `trackFreedomCalculatorCompleted`).

| Event | Trigger | Parameters |
|---|---|---|
| `freedom_score_section_view` | Section enters the viewport (once per load) | `section: "homepage-freedom-score"` |
| `cta_click` (`cta_id: homepage-freedom-score-calculate`) | Primary CTA "Calculate My Freedom Score" | `cta_label`, `destination: "/tools/freedom-calculator"`, `location: "homepage-freedom-score-section"` |
| `cta_click` (`cta_id: homepage-freedom-score-methodology`) | Any methodology link in the section | `cta_label` (the link text), `destination: "/freedom-score-methodology"`, `location: "homepage-freedom-score-section"` |
| `freedom_number_explorer_used` | First interaction with the Freedom Number explorer (once per load) | `section: "homepage-freedom-score"` |
| `freedom_number_explorer_change` | An explorer input changed (every change) | `section: "homepage-freedom-score"`, `input: "monthly_expenses" \| "withdrawal_rate"` — the input NAME only, never the typed value or the selected rate (G7) |

### 1.6 Dormant monetisation events (defined, never fired)

| Event | Parameters | Status |
|---|---|---|
| `report_preview` | `item_id`, `item_name` | Dormant — no paid report exists to preview |
| `begin_checkout` | `item_id`, `item_name`, `value`, `currency: "SGD"` | Dormant — no checkout exists |
| `purchase` | `transaction_id`, `value`, `currency: "SGD"`, `item_name`, `item_id` | Dormant — and **guarded**: `trackPurchase` fires nothing unless `payment_confirmed: true` **and** `transaction_id` is non-empty. Verified by grep: zero call sites outside `lib/analytics.ts`. Never wire it to a button click. |
| `report_download` | `item_id`, `item_name`, `transaction_id?` | Dormant — no paid report exists to download |

`paid_product_clicked` is **gone**. It misnamed the free Blueprint CTA as
a paid-product click; it is replaced by `calculator_report_preview` and
must not be re-added while there is no paid product.

### 1.8 Website Enhancement §6.4 events (2026-12-06)

The eight canonical events from the Enhancement spec §6.4 table. All
eight are live in code; like every other custom event they still need
a GTM event tag each (§3.3) before they reach GA4. Privacy: the three
Basic Freedom Check lifecycle events carry **zero parameters** — the
check's figures never leave the page. The click events carry only
slugs / titles / locations — no financial inputs, no PII, ever.

| Event | Trigger | Parameters | Where it fires |
|---|---|---|---|
| `homepage_view` | Homepage mount, once per mount. The funnel denominator for the homepage → Basic Freedom Check start rate. Distinct from the GTM Google tag's initial-load `page_view` and the code-side soft-nav `page_view` — a separate code event, so it does not double-count with Enhanced Measurement's `page_view`. | — | `components/HomepageViewTracker.tsx` (rendered by `app/(marketing)/page.tsx`) |
| `freedom_check_start` | First Calculate / Recalculate click on the Basic Freedom Check (the calculation action), once per page load — a failed validation still counts as a start | — | `components/BasicFreedomCheck.tsx` (`handleSubmit`, ref-guarded) |
| `freedom_check_complete` | A Basic Freedom Check calculation that passed validation, once per successful run | — | `components/BasicFreedomCheck.tsx` (`handleSubmit`, after validation passes) |
| `freedom_check_result_view` | The Basic Freedom Check results render, once per successful calculation | — | `components/BasicFreedomCheck.tsx` (effect on the calculation snapshot) |
| `full_freedom_score_click` | A click on a link to the full Freedom Score calculator | `location` (`basic-freedom-check-results` \| `tools-page` \| `homepage-tools` \| `pillar-next-steps` \| `calculator-next-steps` \| `article-cta`) | Basic Freedom Check results CTA; Freedom Calculator card on `/tools` and the homepage Tools section; `components/calculator/NextSteps.tsx` (pillar hubs + FIRE / Passive Income pages); article CTAs (dual-fired alongside `freedom_calculator_click` — see §1.5) |
| `wealth_tool_click` | A click on a tool card | `tool` (path segment from the tool href, e.g. `freedom-calculator`), `location` (`homepage-tools` \| `tools-page`) | `components/Tools.tsx`, `app/tools/page.tsx` (via `components/TrackedLink.tsx`) |
| `pillar_click` | A click on a pillar card | `pillar` (pillar slug, e.g. `fire-and-freedom`), `location` (`homepage-pillars` \| `pillar-hub-related-pillars`) | `components/Pillars.tsx`, `components/PillarHub.tsx` (via `components/TrackedLink.tsx`) |
| `article_click` | A click on an article card (image or title link — one event per click) | `article_slug`, `location: "article-card"`, `article_title` (optional) | `components/ArticleCard.tsx` (via `components/TrackedLink.tsx`) — pillar hubs and Related Reading only. The homepage featured cards fire `featured_article_click` instead (see §1.10) |

Notes:

- `homepage_view` is **not** a replacement for `page_view`: the
  initial-load `page_view` still comes from the GTM Google tag and
  soft-nav `page_view`s still come from `AnalyticsTrackers`. It is an
  additional event so the homepage → check funnel has a clean
  denominator that is not navigation-scoped.
- The Basic Freedom Check's previous posture was "no analytics events
  are fired from this component" (PR #11). That changed with this
  section: the three lifecycle events are parameter-less by design,
  and the component's header comment now says so. The figures are
  still never sent, saved, or used for analytics — the events prove
  only that a calculation happened, never what it contained.
- `article_click` measures the click that leads to an article;
  `article_view` (§1.2) measures the article page itself. Both are
  needed: the click is the funnel step from a card, the view is the
  landing. `article_view` by `article_slug` remains the cleaner
  metric for article ranking (the homepage Top 3 ranking that used
  it was retired — see §6.6).
- `TrackedLink` (`components/TrackedLink.tsx`) is the shared client
  leaf that fires the card-click events: server components cannot
  attach `onClick` handlers, so the tracking lives there instead of
  turning whole pages client-side.

### 1.9 Free Basic Freedom Score redesign Phase 5 events (2026-12-07)

The ten Part 16 events for the Basic Freedom Check (spec "Complete
Free Basic Freedom Score", Part 16). Four already existed in
substance from §1.8 / §1.3 (`calculator_view`, `freedom_check_start`,
`freedom_check_complete`, `freedom_blueprint_click`); six are new.
Like every other custom event they still need a GTM event tag each
(§3.3) before they reach GA4 — the container still has zero GA4
Event tags (verified 2026-12-04), so today these land in the
dataLayer only.

| Event | Trigger | Parameters | Where it fires |
|---|---|---|---|
| `calculator_view` | The Basic Freedom Check mounted, once per mount (decision 9's default: the existing generic helper, not a new event) | `calculator_type: "basic-freedom-check"`, `calculator_version: "1.0"` — tool identity only, never a figure | `components/BasicFreedomCheck.tsx` (mount effect, ref-guarded) |
| `freedom_check_first_input` | First interaction with any of the four inputs (typing into one), once per page load | — | `components/BasicFreedomCheck.tsx` (`noteInput`, called from each input's `onChange`) |
| `freedom_check_inputs_complete` | All four inputs have been entered during this visit, once per page load | — | `components/BasicFreedomCheck.tsx` (`noteInput`) |
| `freedom_check_start` | First Calculate / Recalculate click — already existed (§1.8); verified unchanged | — | `components/BasicFreedomCheck.tsx` (`handleSubmit`, ref-guarded) |
| `freedom_check_complete` | A calculation that passed validation — already existed (§1.8); verified unchanged. Fires even when the Freedom Number is uncalculable (S$0 expenses): the calculation ran successfully, it just has no number. | — | `components/BasicFreedomCheck.tsx` (`handleSubmit`, after validation passes) |
| `freedom_check_result_view` | Results render — already existed (§1.8); verified unchanged | — | `components/BasicFreedomCheck.tsx` (effect on the calculation snapshot) |
| `freedom_check_assumptions_expanded` | First MANUAL opening of the collapsed assumptions panel, once per page load | — | `components/BasicFreedomCheck.tsx` (assumptions toggle `onClick`) |
| `freedom_check_pathway_view` | The pathway section renders with a result whose Freedom Number exists, once per calculation | — | `components/BasicFreedomCheck.tsx` (effect on the calculation snapshot, mirroring `freedom_check_result_view`) |
| `freedom_check_funding_selected` | A funding approach was selected | `funding_approach` (`portfolio` \| `passive-income` \| `hybrid` \| `flexible-work`) — an educational preference, not a financial input | `components/BasicFreedomCheck.tsx` (funding toggle `onClick`) |
| `freedom_check_lifestyle_selected` | A desired lifestyle was selected | `lifestyle` (`lean` \| `comfortable` \| `affluent`, normalised to lowercase) — an educational preference, not a financial input | `components/BasicFreedomCheck.tsx` (lifestyle toggle `onClick`) |
| `freedom_blueprint_click` | The "Explore My Freedom Blueprint" CTA was clicked AND the carry-forward write succeeded (the navigation follows) | `location: "basic-freedom-check-pathway"` (plus the dual-fired `cta_click` — see §1.5) | `components/BasicFreedomCheck.tsx` (`handleBlueprintClick`) |

Notes:

- "All four inputs completed" (decision 9) means all four inputted
  during this visit: a field counts once it has been typed into —
  including a typed 0, because zero surplus / zero assets are
  legitimate inputs. Values restored from sessionStorage do not count,
  and the event fires at most once per page load.
- The assumptions auto-open on submit (an assumption field failing
  validation) is not a visitor expansion and does not fire
  `freedom_check_assumptions_expanded`; only the manual toggle does.
- Selection events fire on every selection, not on clear: clearing a
  funding approach or lifestyle fires nothing, so the counts measure
  choices made.
- `freedom_check_pathway_view` is render-based, like
  `freedom_check_result_view` — it records that the section was shown
  with the results, not that it scrolled into the viewport.
- The article helper `trackFreedomBlueprintClick` could not be reused
  for the BFC call site: its parameters are `article_slug` /
  `article_title` / `cta_placement`, and there is no article here. The
  BFC uses a sibling helper (`trackBasicFreedomCheckBlueprintClick`)
  that fires the same event name with `location` only and dual-fires
  the same `cta_click` shape with a BFC-specific `cta_id`.
- `calculator_view`'s `calculator_type` / `calculator_version` are
  the generic helper's standard contract (every `calculator_view`
  carries them); they identify the tool, and no figure, age, amount
  or identifier is attached. All other Part 16 lifecycle events are
  strictly zero-parameter.

### 1.10 Homepage Featured Articles events (Enhancement v1.0 §9, 2026-12-07)

The homepage Featured Editorial section is a fixed editorial
selection (PR #34 replaced the dynamic Top 3; this PR adds the
tracking and retires the ranking system). Three new events:

| Event | Trigger | Parameters | Where it fires |
|---|---|---|---|
| `featured_section_view` | The Featured section enters the viewport, once per page load | `section: "homepage-featured-articles"` | `components/FeaturedSectionViewTracker.tsx` — a client leaf rendered as the section's first child; IntersectionObserver, threshold 0.25, fires once and disconnects, SSR-guarded (modelled on the dormant `components/FreedomScoreSection.tsx` pattern). Not `HomepageViewTracker.tsx`, which fires on mount |
| `featured_article_click` | A click on a homepage featured article card (the whole card is one link), once per click | `article_title` (the DISPLAYED title, e.g. "Financially Independent Without A Salary"), `article_position` (1, 2 or 3 in the fixed section order), `article_url` (the article path, e.g. `/articles/financially-independent-without-a-salary`), `page_location` (the full page URL, computed by the helper) | `components/ArticleCard.tsx` — only when the card was rendered with `wholeCardClickable` and a `featuredPosition`; pillar hubs and Related Reading render without them and keep firing `article_click` unchanged |
| `explore_all_articles_click` | A click on the "Explore All Articles →" CTA below the featured cards | — | `components/FeaturedArticles.tsx` (via `components/TrackedLink.tsx`) |

Notes:

- `featured_article_click` **replaces** `article_click` on the
  homepage featured cards only (user decision 8). One event per
  click — the cards never fire both.
- `featured_section_view` is viewport-based, like
  `freedom_score_section_view` (§1.7): it records that the section
  was actually seen, not merely mounted. The section keeps rendering
  when the observer is unavailable — the event simply does not fire.
- These events carry only titles, positions, paths and the page URL —
  no financial inputs, no PII, ever. They land in the dataLayer only
  until each has a GTM Event tag (§3.3).

### 1.11 Interactive retirement article events (2026-12-09)

The S$3 million retirement article adds four interaction events and two
Freedom Score lifecycle aliases. They carry only article identity, section,
the selected illustrative household, or the selected hypothetical inflation
assumption — no personal financial inputs or PII. Like every other custom
event, each new name needs its own GTM GA4 Event tag (§3.3) before it reaches
GA4; until then it lands in the dataLayer only. GTM setup itself was not
resumed for this article.

| Event | Trigger | Parameters | Where it fires |
|---|---|---|---|
| `household_scenario_select` | Reader selects Household A/B/C/D | `article_slug`, `article_title`, `section`, `household_scenario` | `components/retirement-freedom-article/interactive.tsx` |
| `inflation_assumption_change` | Reader selects 2%, 3% or 4% hypothetical inflation | `article_slug`, `article_title`, `section`, `inflation_assumption_percent` | `components/retirement-freedom-article/interactive.tsx` |
| `freedom_score_cta_click` | Primary “Calculate My Freedom Score” CTA after the Freedom Gap section; also fires existing `freedom_calculator_click` + `cta_click` once each | `article_slug`, `article_title`, `section` | `components/retirement-freedom-article/interactive.tsx` via `lib/analytics.ts` |
| `related_article_click` | Keep-reading card, five-checks link, or article-actions explore link | `article_slug`, `article_title`, `related_article_slug`, `related_article_title`, `section` | `components/ArticleCard.tsx` / `components/TrackedLink.tsx`; interactive article links |
| `freedom_score_start` | Same genuine Freedom Calculator start as `calculator_start` / `freedom_calculator_start` / `calculator_started` | `calculator_type`, `calculator_version`, `completion_status` | `lib/analytics.ts` (`trackFreedomCalculatorStarted`) |
| `freedom_score_complete` | Same valid Freedom Calculator completion as `calculator_complete` / `freedom_calculator_complete`; bucketed parameters only | `calculator_type`, `calculator_version`, `completion_status`, `freedom_score_band`, `calculator_amount_range`, `freedom_age_decade` | `lib/analytics.ts` (`trackFreedomCalculatorCompleted`) |

Do not sum `freedom_score_start` with its start-event twins, or
`freedom_score_complete` with its completion-event twins: each set describes
one genuine action under multiple names.

## 2. Old → new event-name mapping (historical data stays interpretable)

| Old / legacy name (still fires) | New canonical name (fires alongside) | Notes |
|---|---|---|
| `calculator_opened` | `calculator_view` | Fired by FIRE + Freedom only. SRS fires `calculator_view` with no legacy twin. |
| `fire_calculator_start` + `calculator_started` | `calculator_start` | FIRE: all three fire at the same moment (leaving step 1). |
| `freedom_calculator_start` + `calculator_started` | `calculator_start` | Freedom: same pattern. |
| `step_completed` (`step` only) | `calculator_step_complete` | FIRE + Freedom. Legacy has no `calculator_type` — indistinguishable across calculators if reused. |
| `calculator_completed` | `calculator_complete` | FIRE + Freedom + cash (cash has no legacy twin). Same bucketed params on both names. |
| `freedom_calculator_complete` + `freedom_score_generated` | `calculator_complete` | Freedom only: one completion = four event names, each once. |
| `share_click` | `article_share` | Same moment. `article_share` adds `article_category` + `page_location`. |
| `newsletter_signup` | `sign_up` (`method: kit_double_optin`) | Same moment, success only. |
| `paid_product_clicked` | — (replaced by `calculator_report_preview`) | **Removed, not dual-fired.** See §1.6. |

Rule of thumb for reports: use the canonical name for new analysis; the
legacy names exist only so pre-existing GTM tags keep working. Do not sum
a legacy name and its canonical twin — that double-counts one action.

## 3. Tags, triggers and variables — code vs GTM container

### 3.1 What the code already does (nothing to configure)

- One GTM install, once, in `app/layout.tsx` (`GTM-MFWKD462`).
- `window.dataLayer = window.dataLayer || []` stub + Consent Mode v2
  defaults (all four types **denied**, `wait_for_update: 500`) in an
  inline `beforeInteractive` script **before** the GTM script — events
  pushed before `gtm.js` runs are queued, not dropped.
- Code-side `page_view` on soft navigation (§1.1); site-wide `scroll`;
  delegated outbound `click`; `file_download`; `form_submit`.
- Consent banner + persistence (§8); `?internal=1` device flag (§9).

### 3.2 What the GTM container actually contains (read from the served `gtm.js`, 2026-12-04)

The container was inspected by fetching
`https://www.googletagmanager.com/gtm.js?id=GTM-MFWKD462` (552 KB, HTTP
200) and parsing its tag inventory. This is what is **actually** in the
container today — not what anyone assumed:

- **One Google tag** (`__dest_ga`, tag_id 1) → destination `G-ST8N6D4NQ6`.
  This is the GA4 config tag. It sends the initial-load `page_view`.
- **Zero GA4 Event tags** (`__gaawc` / `__gaawe`: 0 occurrences). **No
  custom dataLayer event currently reaches GA4.** Every event in §1
  needs a GA4 Event tag created before it appears in any report.
- **Enhanced Measurement is ON** in the Google tag's configuration
  (the `__ccd_em_*` tags): `page_view` (with `vtp_historyEvents:
  true`), `scroll`, `outbound_click`, `download`, `form`, `site_search`,
  `video`. All seven fire automatically once the Google tag loads — no
  tag creation needed for them.

### 3.3 What MUST be configured in GTM (by someone with container access)

Do these in tagmanager.google.com, container `GTM-MFWKD462`:

1. **One GA4 Event tag per dataLayer event name in §1** (including the
   legacy names if old reports must keep working), each with a Custom
   Event trigger whose Event name equals the dataLayer event name, all
   pointing at `G-ST8N6D4NQ6`, with the event's parameters mapped from
   dataLayer variables. **Do not create two tags for one dataLayer
   event** — that is the most common double-counting cause. Note
   `blueprint_*` events need their own tags; no existing trigger
   catches them. The eight §6.4 events (§1.8) need tags too:
   `homepage_view`, `freedom_check_start`, `freedom_check_complete`,
   `freedom_check_result_view`, `full_freedom_score_click`,
   `wealth_tool_click`, `pillar_click`, `article_click`.
   The six new Part 16 events (§1.9) need tags too:
   `freedom_check_first_input`, `freedom_check_inputs_complete`,
   `freedom_check_assumptions_expanded`, `freedom_check_pathway_view`,
   `freedom_check_funding_selected`, `freedom_check_lifestyle_selected`.
   (`calculator_view` and `freedom_blueprint_click` already need tags
   as existing event names — the new BFC call sites add no new names.)
   The three new Featured Articles events (§1.10) need tags too:
   `featured_section_view`, `featured_article_click`,
   `explore_all_articles_click`.
   The six interactive retirement article names (§1.11) need tags too:
   `household_scenario_select`, `inflation_assumption_change`,
   `freedom_score_cta_click`, `related_article_click`,
   `freedom_score_start`, `freedom_score_complete`.
   `homepage_view` is a distinct event name from EM's `page_view`, so
   tagging it does **not** double-count with Enhanced Measurement —
   the EM conflict in step 2 is about `page_view` itself, not about
   `homepage_view`.
2. **Resolve the Enhanced Measurement conflicts before tagging the
   code events — one mechanism per event, not both.** The container
   currently has EM on for exactly the events the code also pushes:
   - **Page views:** EM `page_view` has history-change tracking ON
     (`vtp_historyEvents: true`), so EM already fires a `page_view` on
     every soft navigation. If a GA4 Event tag is added for the
     code-side `page_view`, soft-nav page_views will **double-count**
     (one EM, one code). **Decision required:** turn OFF "Page changes
     based on browser history events" in the GA4 data stream's Enhanced
     Measurement settings (GA4 Admin → Data Streams → Enhanced
     measurement → Page views → uncheck the history option), and tag
     the code `page_view` instead — the code event carries
     `internal_traffic`, which EM's does not. (If you
     instead keep EM history page views, do **not** create a tag for
     the code `page_view`.)
   - **Scroll / outbound click / file download / form:** EM fires
     GA4's standard `scroll`, `click`, `file_download`, `form_submit`
     automatically. The code pushes events with the **same names**.
     Tagging the code events while EM stays on for these four will
     double-count all of them. **Decision required:** turn EM **off**
     for Scrolls, Outbound clicks, File downloads and Form
     interactions (same Enhanced Measurement settings page), and tag
     the code events instead — the code events carry the extra
     parameters (`link_domain`, `calculator_type`, `form_id`,
     `internal_traffic`) that EM's do not. Leave EM **on** for Site search and Video (no code
     equivalent exists).
   - After the EM changes, re-verify with the §11 checklist: one soft
     nav must produce exactly **one** `page_view`, one 90% scroll
     exactly **one** `scroll`, one outbound click exactly **one**
     `click`, one export exactly **one** `file_download`, one comment
     submit exactly **one** `form_submit`.
3. **Confirm exactly one Google tag** (there is one — `__dest_ga`) and
   **no history-change pageview tag** beyond EM (there is none as a
   separate tag; the EM history behaviour in (2) is the thing to
   switch off).

### 3.4 Custom dimensions and metrics to register (GA4 Admin → Custom Definitions)

Register one **event-scoped custom dimension** per parameter, or the
parameter will not be available in reports:

`page_location`, `page_title`, `percent_scrolled`, `link_url`,
`link_domain`, `file_name`, `file_extension`, `form_id`,
`article_slug`, `article_title`, `article_category`, `helpful`,
`platform`, `content_url`, `location`, `cta_placement`, `share_method`,
`page_section`, `calculator_type`, `calculator_version`,
`completion_status`, `step`, `step_direction`,
`calculator_amount_range`, `fire_age_decade`, `freedom_age_decade`,
`lifestyle`, `calculator_id`, `source`, `already_subscribed`,
`method`, `freedom_date_band`, `freedom_score_band`, `score_band`, `internal_traffic`,
`transaction_id`, `item_id`, `item_name` (last three dormant — register
when the paid product exists, not before), `tool`, `pillar` (the two
new §6.4 click dimensions), `funding_approach` (the new Part 16
selection dimension; `lifestyle` was already registered),
`article_position`, `article_url` (the two new §1.10 featured-article
dimensions), `section`, `household_scenario`,
`inflation_assumption_percent`, `related_article_slug`,
`related_article_title` (the §1.11 interactive-article dimensions;
`inflation_assumption_percent` may instead be registered as an event-scoped
custom metric if numeric reporting is preferred).

Custom **metrics** (event scope): none for scores — exact scores are
no longer sent, only the band dimensions above.
(`value` is a standard ecommerce param — no custom metric needed.)

Do **not** register `freedom_number`, `fire_number`, `freedom_age` or
`fire_age` as new dimensions — those params no longer fire. They exist
only in historical data (§1.4).

## 4. Key events to mark in GA4

Admin → Events → mark as key event (GA4 Admin → Data display → Events →
toggle "Mark as key event"):

| Event | Why | Status |
|---|---|---|
| `calculator_complete` | The core conversion: a calculator run finished with a valid result (all three calculators share this name; break down by `calculator_type`) | Live in code; needs GTM event tag first (§3.3) |
| `sign_up` | Newsletter signup (GA4 recommended event; dual-fired with `newsletter_signup`) | Live in code; needs GTM event tag first |
| `freedom_check_complete` | The Basic Freedom Check finished with a valid result — the homepage funnel's core conversion (§6.4) | Live in code; needs GTM event tag first (§3.3) |
| `full_freedom_score_click` | A click through to the full Freedom Score — the result → full-score rate (§6.5) | Live in code; needs GTM event tag first (§3.3) |
| `begin_checkout` | First step of paid-report checkout | **Dormant** — no checkout exists. Mark it only when the product ships. |
| `purchase` | Completed paid-report purchase | **Dormant** — same. Do not mark a dormant event as key; it will sit at zero and confuse reporting. |

Also worth marking when the tags exist: `calculator_report_preview`
(the monetisation funnel's last live step) and `calculator_start`
(funnel entry). Do not mark legacy twins (`calculator_completed`,
`freedom_score_generated`, `newsletter_signup`) as key events alongside
their canonical names — that double-counts conversions.

## 5. Funnel exploration spec (build in GA4 Explore, not in the app)

**Funnel: Visitor → Calculator started → Calculator completed → Paid
report preview → Checkout → Purchase.** Explore → Funnel exploration,
closed funnel (each step counts only after the previous one), session
scope. Exact event sequence:

1. `page_view` (any page) — Visitor.
2. `calculator_start` — Calculator started. Break down by
   `calculator_type` (`simple` = Freedom, `comprehensive` = FIRE,
   `cash-allocation` = cash planner) to get per-calculator funnels.
3. `calculator_complete` — Calculator completed. The completion is
   success-gated (§1.3), so Start → Complete is a real completion
   rate, not a render artefact.
4. `calculator_report_preview` — Paid report preview (today: the free
   Blueprint CTA — see caveat below).
5. `begin_checkout` — Checkout started. **Dormant.**
6. `purchase` — Purchase. **Dormant.**

**Caveat — read before building:** steps 4–6 are not a monetisation
funnel yet. Step 4 today is the *free* Blueprint questionnaire CTA
(`calculator_report_preview` + `cta_click` `build-freedom-plan`), and
steps 5–6 have no code path at all. Building this funnel now will show
a real 1→4 funnel and zeros at 5–6. That is expected, not a tracking
bug — do not "fix" it by wiring `purchase` to a button. When paid
reports ship, wire `begin_checkout` / `purchase` at the real checkout
and the same funnel lights up.

Suggested breakdowns: `calculator_type` (which calculator converts),
`Country` (Singapore vs overseas — the audience split the publication
cares about), `Session source / medium` (which channel brings
completers). Session scope note: a signup/purchase in a *later* session
than the calculation will not appear as completing this funnel — a GA4
limitation, not a tracking bug.

Legacy-name funnel (for continuity with pre–Phase 2 data): replace
steps 2–3 with `freedom_calculator_start` → `freedom_calculator_complete`
(Freedom only). Do not mix legacy and canonical names in one funnel.

**Basic Freedom Check funnel (Website Enhancement §6.4–6.5).** The
homepage no longer runs a calculator, so the funnel that starts on
the homepage is the check's own lifecycle, not the calculator
funnel above. Explore → Funnel exploration, closed funnel, session
scope:

1. `homepage_view` — Homepage viewed (the denominator).
2. `calculator_view` (`calculator_type: "basic-freedom-check"`) — The
   check mounted. Homepage view → calculator view is the homepage →
   check render rate.
3. `freedom_check_first_input` — First interaction with an input.
4. `freedom_check_inputs_complete` — All four inputs entered.
   First input → inputs complete is the form-completion rate.
5. `freedom_check_start` — Basic Freedom Check started (first
   Calculate / Recalculate click).
6. `freedom_check_complete` — Check completed with a valid result.
   Start → Complete is the check's completion rate.
7. `freedom_check_result_view` — Results rendered.
8. `freedom_check_pathway_view` — Pathway section shown with the
   results.
9. `freedom_check_funding_selected` / `freedom_check_lifestyle_selected`
   — A funding approach / lifestyle was picked (optional branches;
   break down by `funding_approach` / `lifestyle` for the
   pathway-selection rates).
10. `freedom_blueprint_click` (`location: "basic-freedom-check-pathway"`)
    — Clicked through to the Freedom Blueprint. The Blueprint
    conversion rate (§6.5).
11. `full_freedom_score_click` — Clicked through to the full Freedom
    Score (parallel branch after step 7). Result view → click is the
    result → full-score click rate (§6.5).

Break down step 11 by `location` to see which surface drives the
click-through (Basic Freedom Check results, Tools page, homepage
Tools, pillar / calculator next-steps, article CTAs). The funnel is
deliberately parameter-less at steps 3–8 — no figure ever leaves the
page (§1.8, §1.9) — so there is no amount/age breakdown for it, by
design; step 9 carries the selected preference only, and its
breakdowns by `funding_approach` / `lifestyle` are the
pathway-selection rates.

## 6. Dashboard spec (GA4 Reports Library / Explore — configuration checklist)

State plainly: **these cannot be created from here.** They need someone
with GA4 Admin access to property `G-ST8N6D4NQ6`. Build each as a
detail report in Reports → Library (or an Explore report) with the
dimensions/metrics below. Every item depends on §3.3 (event tags) and
§3.4 (custom dimensions) being done first — without them the reports
are empty.

- **Acquisition** — Traffic acquisition: `Session source / medium`,
  `Session campaign`, `Session default channel group`; metrics Users,
  Sessions, Engaged sessions. Purpose: which channels bring readers;
  ties to the UTM guidance in §10. **§6.5 metrics:** total users
  (Users), organic users (Users filtered to Session default channel
  group = Organic Search), engaged sessions (Engaged sessions).
- **Engagement** — Pages and screens: `Page path and screen class`,
  Views, Users, Average engagement time; filter `Page path` to
  `/articles/*` for article ranking. `article_view` (dimension
  `article_slug`) is the cleaner article metric — it fires once per
  article load, unlike `page_view` which is navigation-scoped. Add an
  Explore report on `article_engaged` + `article_scroll_90` + `scroll`
  for depth: which articles are actually read to 90%. **§6.5
  metrics:** article engagement (the `article_engaged` / scroll-depth
  Explore report above); top articles by page views (`article_view`
  by `article_slug`).
- **Calculator** — Explore report: events `calculator_view`,
  `calculator_start`, `calculator_step_complete`, `calculator_complete`,
  `calculator_result_view`, `calculator_report_preview`; breakdown
  `calculator_type`; metrics Event count, Total users. Add a second
  view broken down by `calculator_amount_range` and `*_age_decade` to
  see the distribution of results (coarse buckets only — §1.4). Add
  `step` + `step_direction` to see where Freedom/FIRE runs stall or
  go back. **§6.5 conversion metrics (build the same funnel from
  §5, Basic Freedom Check funnel):** homepage → calculator start
  rate = `freedom_check_start` ÷ `homepage_view`; completion rate =
  `freedom_check_complete` ÷ `freedom_check_start`; result → full-score
  click rate = `full_freedom_score_click` ÷
  `freedom_check_result_view` (break down by `location`).
- **Monetisation** — Events `calculator_report_preview`,
  `begin_checkout`, `purchase`; metrics Event count, Total revenue
  (from `purchase` `value`/`currency`). **Dormant until paid reports
  exist** — build the report shell now if you like, but expect zeros
  and do not present it as live revenue.
- **Newsletter** — Events `sign_up` / `newsletter_signup`; breakdown
  `source`, `already_subscribed`; metric Event count. Compare against
  the session source/medium of the signup session for campaign
  attribution (§10). **§6.5 metric:** newsletter conversion =
  `sign_up` ÷ Users (or ÷ Sessions — pick one and keep it; the
  doc's §6.5 definition is the conversion rate, not the count).
  Break down by `source` to see which mount converts
  (`homepage` / `article` / `my-story` / `contact` / `footer` /
  `blueprint`).
- **Search Console** (separate admin step): Admin → Product links →
  link the Search Console property for mymoneydecoder.com, then
  Reports → Library → publish the "Search Console" collection
  (Queries: Impressions, Clicks, CTR, Average position; Landing
  pages). Until the link is made, GSC data will not appear in GA4.

### 6.6 Homepage Top 3 ranking — RETIRED (2026-12-07)

The dynamic Top 3 ranking is gone. PR #34 replaced the homepage
"Top 3 Wealth Insights" section with a fixed editorial selection
(Featured Editorial, §1.10), and this PR deleted the ranking system
entirely: `data/top-articles.json`, `scripts/fetch-top-articles.mjs`,
`app/api/cron/refresh-top-articles/route.ts`, the `vercel.json` cron
entry, `lib/top-articles.ts`, `lib/top-articles-server.ts`,
`lib/top-articles.test.ts`, and the `prebuild` fetch step. The
homepage no longer reads any ranking, and no view counts appear on
cards.

What remains true from the old §6.6: `article_view` by
`article_slug` is the cleaner metric for article-ranking analysis —
it fires once per article load, unlike `page_view` which is
navigation-scoped — but it only reaches GA4 after the still-outstanding
GTM tagging (§3.3) plus the `article_slug` custom dimension (§3.4).
Until then, article popularity is measured from GA4's own built-in
page-view data (the Pages and screens report above), not from a
committed ranking file.

## 7. Consent + PDPA

What was implemented (Phase 2, code):

- **Consent Mode v2, defaults denied.** An inline script in
  `app/layout.tsx` runs before the GTM script on every page and calls
  `gtag('consent', 'default', …)` with `analytics_storage`,
  `ad_storage`, `ad_user_data`, `ad_personalization` all `denied`,
  plus `wait_for_update: 500`. Verified headlessly: the default push
  is the first dataLayer entry on a fresh profile, before GTM loads.
- **Banner.** `components/ConsentBanner.tsx`: a bottom bar (never
  blocks content), one Accept, one Decline, no dark patterns. Accept
  grants analytics + ads (a single choice by design — there is no
  separate marketing toggle). Decline leaves everything denied.
- **Persistence.** The choice is stored in localStorage (`mmd-consent`)
  and re-applied on every later page load (the stored choice is pushed
  as a `consent:update` before other tags fire; the 500ms wait gives it
  time to land). Verified: after Decline + reload the banner is gone
  and the denied update is re-pushed; after Accept the same for
  granted.
- **Denied mode still measures.** Analytics in consent-denied mode sends
  cookieless pings / modelling only — declining is not a punishment and
  the site does not go dark.

The honest PDPA position: **Singapore's PDPA does not require GDPR-style
opt-in consent for analytics.** Analytics cookies here are not "opt-in
by law". The opt-in banner was implemented because the requirements doc
asked for consent management — it is a stricter posture than PDPA
requires, kept deliberately. Do not describe it to users or regulators
as a PDPA requirement. The privacy page states it plainly ("Before you
choose, analytics runs with consent denied…") and was updated 4 December
2026 to match.

## 8. Internal-traffic exclusion

Two halves — one in code, one in GA4 Admin. Both are needed; neither
replaces the other.

**Code half (done, tested):** visiting any URL with `?internal=1` sets a
localStorage flag (`mmd-internal`) on that device; `?internal=0` clears
it. While the flag is set, `trackEvent` attaches `internal_traffic: true`
to every code-pushed event. Verified: after `?internal=1`, the soft-nav
`page_view`, `article_view` and all later events carried the marker;
after `?internal=0`, later events carried none. Use this on the team's
test devices. Limitation, stated honestly: the GTM Google tag's initial
`page_view` cannot carry this marker from code — it is not a code-pushed
event — so the first page view of an internal session is unmarked in
the code path. That is what the GA4 half is for.

**GA4 half (needs a human with Admin access):** Admin → Data Settings →
Data Filters → Create filter → Internal traffic, type `Exclude`, state
`Active` (or `Testing` first, then Active). Define the internal-traffic
rule with the office/home IP addresses. **No IPs are listed here — none
were invented; add the real ones in GA4 Admin.** Until the filter is
Active, internal visits (including all QA in §11) will appear in
reports. The filter applies only to data collected after it is Active;
it does not rewrite history. Also check Admin → Data Settings → Data
Collection → "Exclude all hits from known bots and spiders" is on
(GA4's own bot filter; it does not replace the internal-traffic filter).

## 9. UTM guidance

- GA4 attributes a session to the UTM parameters (`utm_source`,
  `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`) on the
  **first pageview of the session**. That session-scoped source/medium
  is what "Traffic Sources" reports show.
- UTMs do **not** persist across sessions: a returning visitor who
  arrives direct gets a new session attributed to `(direct) / (none)`.
  Cross-session "retention" of a UTM only happens via GA4's
  campaign-timeout / session logic for the same session, not across
  days.
- **Internal links drop UTMs from the URL — normal, not a bug.** Next.js
  `<Link>` navigates to the literal `href` and does not carry the current
  search params forward, so the first internal click after landing drops
  `?utm_…` from the address bar. Session attribution was already set at
  the first pageview, so nothing is lost. No code re-attaches UTMs to
  internal links, and none is needed.
- **The `?utm_source=share` share link.** The homepage "Share the
  Freedom" section shares `https://mymoneydecoder.com?utm_source=share`
  (`withUtmSource` in `lib/share.ts`). A recipient who clicks it starts
  a session attributed to source `share`, medium `(none)` — no
  `utm_medium` or `utm_campaign` is set on that link. Note: the
  receiving app (WhatsApp, native share sheet) may strip query params
  before the recipient clicks — unverifiable from code.
- **Article shares carry no UTM.** Article share URLs are the bare
  canonical URL, so a click-through attributes to `linkedin / social`
  (or equivalent), not to a `share` campaign. The `share_click` event
  itself carries `content_url` (canonical, no UTM), so share attribution
  relies on the URL param surviving.
- **Newsletter attribution:** `sign_up` carries only `source` +
  `already_subscribed` — no UTM params are captured on the event.
  Campaign attribution for signups relies on GA4 session scope (the
  signup session's source/medium). A signup in a later session than
  the campaign visit will not carry the original UTM — a GA4
  limitation, not a code bug.
- Practical rule: use consistent UTMs on every LinkedIn / newsletter /
  campaign link (e.g.
  `?utm_source=linkedin&utm_medium=social&utm_campaign=<article-slug>`),
  so each session is attributed correctly at entry.

## 10. Testing evidence summary (Phase 3, 2026-12-04)

Headless testing on the production build (`npm run build` clean, `npx
tsc --noEmit` clean), served via `next start` on `127.0.0.1:3100`,
driven with headless Chromium. Full logs, screenshots and the harness
notes live at `~/workspace/your_files/ga4-test-evidence/` (see its
`README.md`); a compact machine-readable summary is in
`docs/analytics/test-evidence-summary.json`.

| Check | Result |
|---|---|
| `tsc --noEmit` / `npm run build` | Clean / clean |
| `page_view`: 0 from code on initial load; exactly 1 per soft nav (home → article → index → article → calculator → blueprint), correct `page_location` + `page_title` | Pass |
| `scroll` (site-wide 90%) + `article_scroll_50/75/90` | 1 each per page/article |
| `article_view` re-fires on article → article soft nav (G2 fix) | Pass (2 articles, 1 each) |
| `article_engaged` (30s visible time — waited out for real, no timer override exists) | 1 |
| `share_click` + `article_share` + delegated `click` on one LinkedIn share | 1 + 1 + 1 (documented triple-fire) |
| Comment form: `article_comment_start` / `article_comment_submit` / `form_submit` (mocked `/api/comments` 201) | 1 each |
| Newsletter success (mocked `/api/newsletter` 201): `newsletter_signup` + `sign_up` | 1 each (`method: kit_double_optin`) |
| Newsletter live 503 (no Kit keys): signup events | **0** — correct; coming-soon shown |
| FIRE journey: view/start (incl. 2 legacy names)/6× step_complete incl. back/complete (+legacy)/result_view/file_download (HTML actually downloaded) | Pass; buckets `over-1m`, `60s` |
| Freedom journey: view/start (incl. 2 legacy)/8× step_complete incl. back/complete (+3 legacy)/result_view/report_preview + CTA click/soft nav to Blueprint + `blueprint_started` | Pass; `freedom_score: 47`, `over-1m`, `60s` |
| Cash planner: start → complete → reset | 1 each; bucket `500k-1m` |
| ShareFreedom: `share_mymoneydecoder_click` | 1 (`whatsapp` fallback — headless has no `navigator.share`; `native_share` untested here) |
| Consent: defaults denied pre-GTM; Accept → granted + persisted; Decline → denied + persisted; reload → banner gone, stored choice re-applied | Pass |
| `?internal=1` / `?internal=0` | Flag set/cleared; events carry / drop `internal_traffic: true` |
| Outbound `click` (YouTube footer link); contact `form_submit` (`form_id: contact`, mailto — delivery unverified by design) | 1 each |
| SRS article: `calculator_view` (`calculator_type: srs`) | 1 |
| **Payload assertions (programmatic, over all captured pushes): no `freedom_number` / `fire_number` / `freedom_age` / `fire_age` keys anywhere; none of the distinctive test input values (incl. both test email addresses and names) in any payload** | **Pass** |
| Dormant monetisation: zero call sites for `trackPurchase` / `trackBeginCheckout` / `trackReportPreview` / `trackReportDownload` outside `lib/analytics.ts`; `paid_product_clicked` gone | Pass |

**What was mocked:** `/api/newsletter` → 201 and `/api/comments` → 201,
in the success-path scenarios only. The live Kit path is **unverified**
(the real API returns 503 without Kit keys). Everything else used the
real forms, real calculator engines, real timers and real link clicks.

**What this environment could not verify:** GTM never loaded in this
headless browser — the `gtm.js` request fails with
`net::ERR_TUNNEL_CONNECTION_FAILED` (the VM's browser proxy cannot
tunnel to `googletagmanager.com`; `curl` from the shell works). So
`window.google_tag_manager` stays false, no `gtm.dom`/`gtm.load`
events appear, and **zero GA4 collect hits were observed**. That is an
environment limitation, not a site bug — and it is why the checklist
below (real browser + DebugView) is the deliverable that actually
confirms GA4 receives the events. The container contents in §3.2 were
verified by fetching `gtm.js` with `curl` instead.

### 10-minute DebugView / Realtime checklist (for the user, real browser)

Do this after §3.3 is configured, in a normal browser (not this VM's
headless one):

1. **Tag Assistant / GTM Preview (2 min).** Open tagassistant.google.com
   → Connect → `https://mymoneydecoder.com`. Confirm: the container
   `GTM-MFWKD462` loads; the Google tag fires once on load; each
   custom-event tag fires exactly once per action below; **no tag fires
   twice** on a soft navigation.
2. **DebugView (5 min).** GA4 → Admin → DebugView (or Configure →
   DebugView). With the site open in the same browser, do each journey
   once and confirm exactly one event per action with the right
   parameters:
   - Load home → one `page_view` (from the Google tag, not from code).
   - Click an article card → exactly one more `page_view` (code) with
     the article title — **not two** (if two, EM history page views are
     still on — §3.3 step 2).
   - Scroll an article to the bottom → one `scroll`, one
     `article_scroll_50`, one `scroll_75`, one `article_scroll_90`.
   - Stay 30s on the article → one `article_engaged`.
   - Click LinkedIn share → one `share_click`, one `article_share`
     (and one `click` — the delegated outbound listener).
   - Run the Freedom Calculator to results → one
     `calculator_view`, one `calculator_start`, one step event per
     step, one `calculator_complete`, one `calculator_result_view`.
     Check the completion carries `calculator_amount_range` and
     `freedom_age_decade` — and **no** `freedom_number` / `freedom_age`.
   - Click "Continue to your Blueprint" → one
     `calculator_report_preview`, one `cta_click`.
   - Newsletter (only if Kit is connected — otherwise expect the
     coming-soon note and **no** `sign_up`): one `newsletter_signup`,
     one `sign_up`.
   - Accept the consent banner in a fresh profile → DebugView shows
     the consent update to granted; Decline in another fresh profile →
     stays denied.
3. **Realtime (3 min).** GA4 → Reports → Realtime. Repeat two or three
   actions above and confirm they appear in the Realtime event stream
   within ~30 seconds, with the right event names. Then check the
   internal-traffic filter (§8) is in Testing/Active before treating
   live numbers as clean — DebugView traffic is not filtered by it.
4. **If anything is missing:** check first whether its GTM event tag
   exists (§3.3 step 1) — a missing tag is the most likely cause, not
   the code. The code-side dataLayer pushes are all verified in §10
   above.

## 11. Scope honesty — what is live, dormant, and still manual

**Live in code (verified headlessly, §10):** the full event catalogue
in §1 except the dormant rows; soft-nav `page_view`; consent mode v2 +
banner + persistence; `?internal=1` device flag; bucketed calculator
amounts/ages; dual-fired legacy names; `file_download` on calculator
exports; outbound `click`; `form_submit` on comment + contact forms.
The eight §6.4 events (§1.8) are live in code too, but were **not**
headlessly verified — their helpers have tests that were written but
never executed, and the Vercel preview build is the verification to
watch (see the §6.4 PR body).

**Dormant (defined in code, never fires):** `report_preview`,
`begin_checkout`, `purchase`, `report_download` — no checkout, no paid
product, no payment provider exists in the repo. `purchase` is
additionally guarded (`payment_confirmed: true` + non-empty
`transaction_id` required). Do not present any monetisation numbers
until the product ships.

**Must be done in the GA4/GTM UIs by someone with account access
(nothing here can do it):**

- Create one GA4 Event tag per dataLayer event name (§3.3 step 1) —
  **today zero exist, so no custom event reaches GA4**.
- Resolve the Enhanced Measurement conflicts (§3.3 step 2) — EM
  page-view history tracking and EM scroll/click/download/form are ON
  and will double-count the code events if both are tagged.
- Register every custom dimension/metric (§3.4).
- Mark key events (§4) — `calculator_complete`, `sign_up`,
  `freedom_check_complete`, `full_freedom_score_click` now;
  `begin_checkout` / `purchase` only when the product ships.
- Build the funnel (§5) and dashboard reports (§6) in GA4 Explore /
  Library.
- Internal-traffic IP filter + bot filtering (§8) — no IPs are listed
  in this doc; add the real ones in GA4 Admin.
- Run the DebugView/Realtime checklist (§10) in a real browser and
  confirm each event lands in GA4.
- Link Search Console to GA4 (§6) if the Search Console collection is
  wanted.

**Not headlessly tested (code-reviewed only):** Blueprint
step/review events beyond `blueprint_started`; SRS calculator
start/complete (only `calculator_view` exists for it); ShareFreedom
`native_share` (needs a device share sheet); the live Kit newsletter
path (real double opt-in email — API returns 503 without Kit keys);
`article_feedback` (Yes/Not really click — the handler is the same
thin push as the verified events, but no headless run clicked it).

**Calculators-repo gap (unchanged):** `/tools/*` paths other than
`/tools/fire-calculator`, `/tools/freedom-calculator` and
`/tools/freedom-blueprint` are proxied via `vercel.json` rewrites to
the separate static calculators app
(`mymoneydecoder-calculators`), which has **no GTM/GA4**. Calculator
usage on those proxied pages is invisible to GA4 until that repo also
loads `GTM-MFWKD462` — a separate change, in that repo.

## 12. LinkedIn sharing (OG tags) — carried over from `ga4-linkedin.md`

`articleMetadata()` in `lib/seo.ts` emits, server-side, for every
article: `og:title`, `og:description`, `og:url` (canonical),
`og:type=article`, and `og:image` as an absolute URL (explicit
`ogImage`, else the hero photo when the file exists, else the generated
`/api/og` image, 1200×630). No change was needed here; this section is
carried over, not re-verified in Phase 3.

**LinkedIn Post Inspector (after deploy — previews are generated from
the live site, so local checks cannot validate LinkedIn's fetch):**

1. Open https://www.linkedin.com/post-inspector/ and inspect the
   homepage (`https://mymoneydecoder.com`) and at least two article
   URLs.
2. For each, confirm the preview shows the article title, description
   and the branded OG image (1200×630, from `/api/og` or the article's
   hero/OG image).
3. **LinkedIn caches previews.** If a preview is stale or missing after
   a fix, use the inspector's "Scrape again" / re-inspect action on
   the same URL; a fresh inspect forces LinkedIn to re-fetch. Changing
   the URL (e.g. adding a throwaway query string) is a cache-busting
   workaround, but do not publish cache-busted URLs — re-inspect the
   canonical URL instead.
4. If the inspector reports it cannot fetch the image or the page,
   check in order: (a) the article returns HTTP 200 unauthenticated
   (curl it without cookies); (b) `/robots.txt` allows `LinkedInBot`
   on `/` and on `/api/og` (see `app/robots.ts`); (c) the OG image URL
   in the page's meta is absolute (`https://mymoneydecoder.com/...`),
   never relative.

## 13. Why `docs/ga4-linkedin.md` was superseded

The audit found it stale in five places, all confirmed against the
code during Phase 2/3:

1. **Share platforms:** it listed `linkedin | whatsapp | copy_link`;
   the code also fires `facebook` and `x`.
2. **`freedom_calculator_click` params:** it claimed
   `article_category` / `location` / `placement` + `cta_id:
   freedom-calculator`; the code passes `article_slug`,
   `article_title`, `cta_placement` only, and the dual-fired
   `cta_click` uses `cta_id: freedom-calculator-article`.
3. **ShareFreedom fallback row:** it described `fallback` /
   `copy_link` / `linkedin` / `whatsapp` / `email` methods via an
   inline fallback row; the current code has a single button firing
   only `native_share` / `whatsapp`.
4. **ArticleCard shares:** it described card share links; they were
   removed in `936976c` — `location: "card"` is now dead.
5. **Newsletter on article pages:** it claimed the form appears on
   article pages; only `homepage` + `footer` mounts exist.

It also still documented the exact `freedom_number` / `fire_number` /
`freedom_age` params (removed in Phase 2), the removed
`paid_product_clicked`, and a pre–Phase 2 event set with no
`page_view`, `scroll`, `click`, `file_download`, `sign_up`,
`article_engaged`, `article_share`, calculator standard names,
consent mode or internal-traffic flag. Rather than patch it line by
line and risk a second contradicting doc, it was replaced with a
pointer to this file. The only material carried over is §12 above.
