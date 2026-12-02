# GA4 Analytics & LinkedIn Sharing — setup, mapping and QA

> Accuracy first. This doc describes the tracking that is actually in
> the code (`lib/analytics.ts`, `lib/share.ts`), the GA4 Admin work
> that still needs a human, and how to verify it. No in-app admin
> dashboard exists by design — GA4 itself is the dashboard (no auth
> or database is added to the site for this).

## 0. What is already in the code — do not duplicate it

- GTM container **GTM-MFWKD462** and GA4 **G-ST8N6D4NQ6** are
  installed once, in `app/layout.tsx`. **Do not add a second GTM /
  gtag snippet or a new GA4 ID.**
- `lib/analytics.ts` is a thin wrapper that pushes events to the
  existing `window.dataLayer`. GTM forwards dataLayer events to GA4
  (see the mapping table below). Events are only recognised in GA4
  if a matching GTM tag / trigger exists — see §2.
- Privacy page (`app/(marketing)/legal/privacy/page.tsx`) already
  discloses GTM + GA4.

### ⚠️ Spec conflict — needs a decision, not a silent edit

`Spec.md` says "no third-party tracking beyond Vercel Analytics".
GTM / GA4 are already in the shipped code and in the privacy page,
and this feature builds on them. **Spec.md was deliberately not
rewritten.** Decide one of:

1. **Keep GA4** (recommended if the dashboard/funnel in the brief
   is wanted): update Spec.md to allow GTM + GA4 as the approved
   analytics stack, and keep the privacy disclosure as-is.
2. **Remove GA4**: delete the GTM snippet from `app/layout.tsx`,
   remove `lib/analytics.ts` event calls, and this whole feature's
   tracking (share buttons keep working — they do not need GA4).

Until that decision is made, treat GA4 as the operative stack.

### ⚠️ Calculators-repo gap

`/tools/*` (except `/tools/freedom-calculator`, which is the
Next.js `FreedomCalculator`) are proxied via `vercel.json`
rewrites to the separate static calculators repo
(`mymoneydecoder-calculators`), which has **no GTM / GA4**. So
`freedom_calculator_*`, `article_view`, `scroll_75`, `cta_click`,
`newsletter_signup` and `share_click` fire only on this Next.js
site. Calculator usage on the proxied `/tools/*` pages is invisible
to GA4 until that repo also loads GTM-MFWKD462 (a separate change,
in that repo — deliberately left untouched here).

## 1. Event → GA4 mapping (dataLayer → GTM → GA4)

Every row fires **once per trigger**, never per render. The
"Strict trigger" column is the rule the GTM trigger must enforce;
the code enforces the same rule, so a misconfigured GTM trigger
is the only remaining double-counting risk.

| dataLayer event | GA4 event | Params (custom dimensions — register, §3) | Strict trigger |
|---|---|---|---|
| `freedom_calculator_start` | `freedom_calculator_start` | — | Leaving the calculator intro step (step 1 → 2). Fires once per run start. |
| `calculator_started` (legacy) | `calculator_started` | — | Same moment as above, for existing GTM tags. |
| `freedom_calculator_complete` | `freedom_calculator_complete` | `freedom_score` (metric), `freedom_number` (metric), `freedom_age` (dimension, may be null) | **Only** when step = `results` AND the result is finite/valid: score 0–100, freedom_number ≥ 0, freedom_age null or 18–100 (`isValidFreedomResult` in `lib/analytics.ts`). Guarded by the `completedTracked` ref; "Clear all" (`resetAll`) keeps the user on results and deliberately does **not** re-fire. |
| `calculator_completed` (legacy) | `calculator_completed` | same as above | Same moment as above. |
| `freedom_score_generated` (legacy) | `freedom_score_generated` | same as above | Same moment as above. |
| `calculator_opened` | `calculator_opened` | — | Calculator page mount. |
| `step_completed` | `step_completed` | `step` (dimension) | Leaving a numbered calculator step. |
| `article_view` | `article_view` | `article_slug`, `article_title` | Once per slug per page load (`ArticleAnalytics`, mounted in the `[slug]` template only). |
| `article_scroll_50` | `article_scroll_50` | `article_slug`, `article_title`, `article_category` | Once per page load when ≥ 50% of the `<article>` body has passed the viewport bottom. Fires alongside `scroll_75`/`article_scroll_90` (three independent thresholds, each once). |
| `article_scroll_90` | `article_scroll_90` | `article_slug`, `article_title`, `article_category` | Once per page load when ≥ 90% of the `<article>` body has passed the viewport bottom. |
| `scroll_75` | `scroll_75` | `article_slug`, `article_title` | Once per page load when ≥ 75% of the `<article>` body has passed the viewport bottom (measured on the article element, not the page). Short articles fire once fully shown. |
| `article_feedback` | `article_feedback` | `article_slug`, `article_title`, `article_category`, `helpful` (boolean) | Once per page load on the first "Was this article helpful?" answer (Yes / Not really). The answer is remembered in localStorage, so a returning visitor on the same device sees the thank-you state and does not re-fire. |
| `article_comment_start` | `article_comment_start` | `article_slug`, `article_title` | Once per page load when the comment textarea is first focused. |
| `article_comment_submit` | `article_comment_submit` | `article_slug`, `article_title` | Only on a 201 response from `POST /api/comments` (moderation queue accepted). A 503 (no Blob store — "coming soon") or a validation error never fires it. |
| `freedom_calculator_click` | `freedom_calculator_click` | `article_slug`, `article_title`, `article_category`, `location` (`article-cta`), `placement` (`article_cta`) | One click = one event, on the in-article "Calculate Your Freedom Score" CTA. Fires alongside the generic `cta_click` (`cta_id: freedom-calculator`, `location: article-cta`). |
| `freedom_blueprint_click` | `freedom_blueprint_click` | `article_slug`, `article_title`, `article_category`, `location` (`article-cta`), `placement` (`article_cta`) | One click = one event, on the in-article "Explore the Freedom Blueprint" CTA. Fires alongside the generic `cta_click` (`cta_id: freedom-blueprint`, `location: article-cta`). |
| `cta_click` | `cta_click` | `cta_id`, `cta_label`, `destination`, `location` | One click = one event. Wired to: "Build My Freedom Plan" (`cta_id: build-freedom-plan`, location `freedom-calculator-results` — fires alongside legacy `paid_product_clicked`), hero "Calculate Your Freedom Score" (`hero-freedom-calculator`) and hero "Explore Wealth Insights" (`hero-explore-insights`, both location `hero`). |
| `paid_product_clicked` (legacy) | `paid_product_clicked` | — | Same moment as the Freedom Plan `cta_click`. |
| `newsletter_signup` | `newsletter_signup` | `source` (`homepage` \| `article` \| `my-story` \| `contact` \| `footer`), `already_subscribed` (boolean) | **Only** on `res.ok` from `/api/newsletter` (`Newsletter.tsx`). 503 (coming soon) and errors never fire it. |
| `share_click` | `share_click` | `platform` (`linkedin` \| `whatsapp` \| `copy_link`), `article_slug` (null on non-article surfaces), `article_title`, `content_url`, `location` (`article-top` \| `article-bottom` \| `floating` \| `card`) | At most once per platform per page view per canonical URL (`shouldFireShareClick` in `lib/share.ts`, shared by the top, bottom, floating and card buttons). The dataLayer push is synchronous and LinkedIn/WhatsApp open in a new tab, so tracking never blocks the share. |
| `share_mymoneydecoder_click` | `share_mymoneydecoder_click` | `share_method` (`native_share` \| `fallback` \| `copy_link` \| `linkedin` \| `whatsapp` \| `email`), `page_location`, `page_section` (`share_freedom`) | One event per interaction — **no** once-per-platform guard (unlike `share_click`): every interaction fires, because the "Share the Freedom" section has a single CTA and repeat shares are real distribution (`trackShareFreedom` in `lib/analytics.ts`, deliberately not using `shouldFireShareClick`). `fallback` fires when the primary CTA reveals the inline fallback row (no native share available); `native_share` fires when the native sheet resolves — a cancelled sheet fires nothing. |

**No financial inputs in any event.** Only computed results
(`freedom_score`, `freedom_number`, `freedom_age`) are sent, as
before. No email addresses, no calculator inputs.

### GTM setup (one-time, in tagmanager.google.com)

For each canonical event above, create a **Custom Event trigger**
(`Event name` equals the dataLayer event, e.g.
`freedom_calculator_complete`) and a **GA4 Event tag** pointing
at G-ST8N6D4NQ6 with the same event name and its parameters
mapped from the dataLayer variables. Keep the legacy events'
existing tags/triggers — the code fires legacy and canonical names
side by side, each once, so old reports keep working while new
reports use the canonical names. **Do not create two tags for one
dataLayer event** — that is the most common double-counting cause.

## 2. GA4 Admin checklist

Do these in GA4 (Admin) for property G-ST8N6D4NQ6:

1. **Bot filtering** — Admin → Data Settings → Data Collection →
   check "Exclude all hits from known bots and spiders".
   (This is GA4's own bot filter; it does not replace the
   internal-traffic filter below.)
2. **Internal-traffic data filter** — Admin → Data Settings →
   Data Filters → Create filter → Internal traffic, type
   `Exclude`, state `Active` (or `Testing` first, then Active).
   Define the internal-traffic rule with the office / home IP
   addresses. **IP list: _[placeholder — add the IPs here; no IPs
   were invented for this doc]_.** Until the filter is Active,
   internal visits (including QA below) will appear in reports.
   Note: the filter only applies to data collected after it is
   Active; it does not rewrite history.
3. **Custom dimensions** (Admin → Custom Definitions → Custom
   dimensions, Event scope) — register one per parameter used
   above, or the parameter will not be available in reports:
   `article_slug`, `article_title`, `freedom_age`, `step`,
   `cta_id`, `cta_label`, `destination`, `location`, `platform`,
   `content_url`, `source`, `already_subscribed`, `share_method`,
   `page_location`, `page_section`.
4. **Custom metrics** (same place, Event scope): `freedom_score`,
   `freedom_number`. (GA4 can then average them.)
5. **DebugView** — see §5 before calling anything "verified".

## 3. UTM retention — what persists and what does not

- GA4 attributes a session to the UTM parameters (`utm_source`,
  `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`) on the
  **first pageview of the session**. That session-scoped source /
  medium is what "Traffic Sources" reports show.
- UTMs do **not** persist across sessions by default: a returning
  visitor who arrives direct gets a new session attributed to
  `(direct) / (none)`. Cross-session "retention" of a UTM only
  happens via GA4's campaign-timeout / session logic for the same
  session, not across days.
- Practical consequences:
  - Use consistent UTMs on every LinkedIn / newsletter / campaign
    link (e.g. `?utm_source=linkedin&utm_medium=social&utm_campaign=<article-slug>`),
    so each session is attributed correctly at entry.
  - Do not expect a newsletter signup in a later session to carry
    the UTM of the session that first brought the visitor — the
    funnel in §4 is a *sequence of events*, not a UTM-attributed
    journey. For "which campaign drove signups", use the session
    source/medium of the signup session.
  - `share_click` carries `content_url` (the canonical article
    URL) but not UTMs; the shared URL itself is the canonical URL
    without UTMs, so a LinkedIn click-through starts a clean
    session attributed to `linkedin / social` (or `linkedin /
    referral` if the visitor's client strips it) — add UTMs to
    shared links only if you want campaign-level attribution, and
    do it in `lib/share.ts` so every surface stays consistent.

## 4. Funnel & dashboard (build these in GA4, not in the app)

### Funnel exploration — Visitor → Calc Start → Calc Complete → Newsletter

Explore → Funnel exploration, steps in order (each step is an
event; "closed" funnel so a step only counts after the previous
one):

1. `session_start` (or `page_view` on any page) — Visitor.
2. `freedom_calculator_start` — Calc Start.
3. `freedom_calculator_complete` — Calc Complete.
4. `newsletter_signup` — Newsletter.

Segment the funnel by geography to compare Singapore vs overseas:
breakdown dimension `Country` (or `Country / region`), filter
`Country` = `Singapore` vs `Country` ≠ `Singapore`. The
`freedom_calculator_complete` step is success-gated (see §1), so
the drop-off Start → Complete is a real completion rate, not a
render artefact. Note the funnel is session-scoped in GA4: a
newsletter signup in a *later* session than the calculation will
not appear as completing this funnel — that is a GA4 limitation,
not a tracking bug.

### Reports to build (Reports → Library, or Explore)

- **Users / Sessions** — standard Traffic acquisition / Engagement
  overview: Users, Sessions, Engaged sessions, Average engagement
  time. Compare against the pre-change baseline.
- **SG vs Overseas** — Demographic overview / a custom Explore
  report with dimension `Country`, metrics Users and Sessions;
  add a comparison for `Country` = Singapore.
- **Traffic Sources** — Traffic acquisition: Session source /
  medium (session-scoped; see §3), Session campaign.
- **Search Console data** — Admin → Product links → link the
  Search Console property, then Reports → Library → publish the
  "Search Console" collection (Queries: Impressions, Clicks, CTR,
  Average position; Landing pages). Until the link is made, GSC
  data will not appear in GA4 at all.
  **Still needed: the Search Console property for
  mymoneydecoder.com and the GA4 product link (a human with
  access to both).**
- **Top Pages** — Pages and screens: Page path and screen class,
  Views, Users. Filter to `/articles/*` for article ranking;
  `article_view` (with `article_slug`) is the cleaner article
  metric because it fires once per article load.
- **Returning Users** — Engagement overview / a custom report with
  the `New vs returning` dimension (Users, Sessions).

## 5. QA — GA4 DebugView

1. Install the Google Analytics Debugger Chrome extension (or
   enable `debug_mode` in GTM Preview), open the site, and open
   GA4 → Admin → DebugView (or Configure → DebugView).
2. Do each journey once and confirm **exactly one** event per
   action, with the right parameters:
   - Open an article → one `article_view` (correct slug/title).
   - Scroll past 75% of the article → one `scroll_75`.
   - Click LinkedIn / WhatsApp / Copy Link (top, bottom, floating,
     card) → one `share_click` per platform; clicking the same
     platform again on the same page must **not** fire a second
     `share_click`.
   - On the homepage "Share the Freedom" section: with native share
     available, one `share_mymoneydecoder_click`
     (`share_method: native_share`, `page_location: /`,
     `page_section: share_freedom`) when the sheet resolves, and
     none if the sheet is cancelled; without native share, one
     `share_mymoneydecoder_click` (`share_method: fallback`) when
     the fallback row appears, then one per fallback action
     (`copy_link` on a successful copy, `linkedin` / `whatsapp` /
     `email` on click). Repeat clicks fire again — there is no
     once-per-platform guard on this event, and it must never
     appear as `share_click`.
   - Run the Freedom Calculator to results → one
     `freedom_calculator_start`, one `freedom_calculator_complete`
     (valid score/number/age), one `calculator_completed`, one
     `freedom_score_generated`. Clicking "Clear all" on results
     must **not** fire another complete. Going back and re-running
     is a new run (start fires again on leaving the intro).
   - Click "Build My Freedom Plan" → one `paid_product_clicked`
     and one `cta_click` (`build-freedom-plan`).
   - Newsletter: a successful signup → one `newsletter_signup`
     (`source` = the page's source, `already_subscribed` as
     returned). With the newsletter API unconfigured (503), no
     `newsletter_signup` must appear.
3. Check the internal-traffic filter (§2.2) is in Testing/Active
   before treating live numbers as clean — DebugView traffic is
   not filtered by it.

## 6. QA — LinkedIn Post Inspector

After deploy (previews are generated from the live site, so local
checks cannot validate LinkedIn's fetch):

1. Open https://www.linkedin.com/post-inspector/ and inspect:
   - the homepage: `https://mymoneydecoder.com`
   - at least two article URLs, e.g.
     `https://mymoneydecoder.com/articles/<slug>` (pick any two
     published articles).
2. For each, confirm the preview shows the article title,
   description and the branded OG image (1200×630, from
   `/api/og` or the article's hero/OG image — see `lib/seo.ts`
   `articleOgImage()`).
3. **LinkedIn caches previews.** If a preview is stale or missing
   after a fix, use the inspector's "Scrape again" / re-inspect
   action on the same URL; a fresh inspect forces LinkedIn to
   re-fetch. Changing the URL (e.g. adding a throwaway query
   string) is a cache-busting workaround, but do not publish
   cache-busted URLs — re-inspect the canonical URL instead.
4. If the inspector reports it cannot fetch the image or the page,
   check in order: (a) the article returns HTTP 200 unauthenticated
   (curl it without cookies); (b) `/robots.txt` allows
   `LinkedInBot` on `/` and on `/api/og` (see `app/robots.ts` —
   the bug this change fixes: `/api/og` used to be disallowed for
   every bot, including LinkedInBot); (c) the OG image URL in the
   page's meta is absolute (`https://mymoneydecoder.com/...`),
   never relative.

## 7. OG tags — verified in code (no gap found)

`articleMetadata()` in `lib/seo.ts` already emits, server-side,
for every article: `og:title`, `og:description`, `og:url`
(canonical), `og:type=article`, and `og:image` as an absolute URL
(explicit `ogImage`, else the hero photo when the file exists,
else the generated `/api/og` image, 1200×630 — kept at 1200×630,
not changed to 627). No change was needed here; the only OG
blocker was the robots rule fixed in `app/robots.ts`.

## 8. Files changed (this feature)

- `lib/share.ts` (new) — LinkedIn/WhatsApp URL builders,
  clipboard copy with fallback, once-per-platform share guard.
- `lib/analytics.ts` — canonical events (`freedom_calculator_*`,
  `article_view`, `scroll_75`, `cta_click`, `newsletter_signup`,
  `share_click`), legacy names kept firing once each, success-only
  validity gate for `freedom_calculator_complete`.
- `components/ShareButtons.tsx` (new) — reusable LinkedIn /
  WhatsApp / Copy Link buttons (inline + card text-link variant).
- `components/ArticleAnalytics.tsx` (new) — `article_view` +
  `scroll_75` for the article template.
- `components/ArticleShareButton.tsx` — LinkedIn added, shared
  helpers + `share_click` tracking.
- `components/ArticleCard.tsx` — share links via `ShareButtons`
  (links variant), layout unchanged.
- `components/SocialIcons.tsx` — exported `LinkedInIcon`
  (reuses the existing LinkedIn path).
- `components/Newsletter.tsx` — `newsletter_signup` on `res.ok`
  only.
- `components/FreedomCalculator.tsx` — complete fires only on a
  valid result; `resetAll` does not re-fire.
- `components/Hero.tsx` + `components/TrackedCtaLink.tsx` (new)
  — `cta_click` on the two hero CTAs.
- `app/(marketing)/articles/[slug]/page.tsx` — `ShareButtons`
  (top + bottom) and `ArticleAnalytics` in the template, so all
  articles get them automatically.
- `app/robots.ts` — `LinkedInBot` (and `facebookexternalhit`)
  explicitly allowed on `/` and `/api/og`; `/api/newsletter`
  stays disallowed.
- `docs/ga4-linkedin.md` (this file).
