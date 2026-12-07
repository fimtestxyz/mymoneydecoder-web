# MyMoneyDecoder — SEO & GEO Strategy

Living strategy for [mymoneydecoder.com](https://mymoneydecoder.com).
Owner: webmaster (Muse). Goal: every page is friendly to search crawlers
**and** to agent bots (AI search, assistants, answer engines), so the
publication is indexed, cited and surfaced — not just ranked.

SEO = being found by search engines. GEO = being understood and cited by
generative engines (ChatGPT, Claude, Perplexity, Google AI Overviews).
The two share most mechanics; GEO adds machine-readable structure,
direct answers, and explicit bot access.

## Principles

1. **Static and complete.** Every public page is statically rendered with
   its full content in the HTML — no client-side fetching of article
   text. If a crawler or agent cannot see it in the first response, it
   does not exist.
2. **One canonical URL per page.** Every route sets a canonical. No
   duplicate paths, no query-string variants, no trailing-slash twins.
3. **Structured before styled.** JSON-LD describes every page's type
   before any visual work. A page without its schema is unfinished.
4. **Direct answers first.** Every article opens with a 2–4 sentence
   direct answer (GEO), then tables/lists for facts, then depth.
   Named sources (MAS, CPF, SRS, indices) with links.
5. **Bots are guests, not intruders.** Named agent bots are explicitly
   allowed in robots.txt. Nothing that powers search or answers is
   blocked. Only pure bulk-training scrapers with a poor reputation
   are excluded, and the exclusion is listed here, not hidden.
6. **No invented facts.** Dates, figures and claims are checked against
   their cited source at writing time. A wrong figure in structured
   data is worse than no structured data.

## Crawler & agent-bot policy

`app/robots.ts` is the single source of truth. Current rules:

- `*`: allow `/`, disallow `/api/` (the newsletter + OG image routes
  are not content).
- Explicit `Allow: /` rules for every named bot below, so an agent
  never has to guess whether it is welcome:
  - OpenAI: `GPTBot`, `ChatGPT-User`, `OAI-SearchBot`
  - Anthropic: `ClaudeBot`, `anthropic-ai`, `Claude-Web`
  - Google: `Google-Extended` (AI training/search features)
  - Perplexity: `PerplexityBot`, `Perplexity-User`
  - Apple: `Applebot-Extended`
  - Meta: `Meta-ExternalAgent`, `Meta-ExternalFetcher`
  - Common Crawl: `CCBot` (feeds many search indexes)
  - Cohere: `cohere-ai`
  - You.com: `YouBot`
  - DuckDuckGo: `DuckAssistBot`
- Excluded (deliberate, review yearly): `Bytespider` — bulk training
  crawler with a record of ignoring crawl limits. If ByteDance
  publishes a search/answer product that needs it, re-evaluate.
- Sitemap is declared in robots.txt: `https://mymoneydecoder.com/sitemap.xml`.

## Per-page checklist (every page, no exceptions)

| Check | Where | Rule |
| --- | --- | --- |
| Title | `lib/seo.ts` `pageMetadata` / `articleMetadata` | Unique, under ~60 chars for the title tag, `— MyMoneyDecoder` suffix on static pages (homepage uses an absolute title — brand already in it, no suffix) |
| Description | same | Unique, 120–160 chars, written for a human scanning results |
| Canonical | same | `https://mymoneydecoder.com` + path, no query string |
| Open Graph | same | `og:title`, `og:description`, `og:image` 1200×630 (dynamic `/api/og` route when no static image), `og:type` (`website` / `article`) |
| Twitter | same | `summary_large_image` on every page |
| JSON-LD | `lib/seo.ts` + page | See schema map below |
| H1 | page | Exactly one, matches the title's intent |
| Dates | article pages | Published + Updated shown on the page, `datePublished`/`dateModified` in JSON-LD and `article:published_time`/`modified_time` in OG; `updatedAt` is real, never faked |
| Internal links | article body | Link to the pillar hub + ≥2 sibling articles (`Related reading`); hubs link back to their articles |
| Images | `ArticleHeroImage` | Real photo when supplied; branded placeholder otherwise; always an `alt`/aria-label, never a stock photo or AI face |
| No index blocks | whole repo | No `noindex` / `nofollow` anywhere — grep before every deploy |
| Language | layout + JSON-LD | `en-SG` throughout; English/SG only, no hreflang (no multilingual content) |

## Schema map (JSON-LD)

| Page | Schema | Function |
| --- | --- | --- |
| Homepage `/` | `Organization` + `WebSite` | `organisationJsonLd`, `websiteJsonLd` (`sameAs` = configured social profiles only) |
| Article `/articles/[slug]` | `Article` + `BreadcrumbList` | `articleJsonLd` (+ `breadcrumbJsonLd`: Home › Pillar › Article) |
| Pillar hub `/<pillar>` | `FAQPage` + `BreadcrumbList` | `faqPageJsonLd` (only the Q&A actually on the page) + `breadcrumbJsonLd`: Home › Pillar |
| `/freedom-score-methodology` | `FAQPage` + `BreadcrumbList` | `faqPageJsonLd` (only the Q&A actually on the page) + `breadcrumbJsonLd`: Home › Methodology |
| `/tools/freedom-calculator` | `FAQPage` + `WebApplication` | `faqPageJsonLd` (only the Q&A actually on the page) + `webApplicationJsonLd` (`FinanceApplication`, free, no account) |
| `/about` | `AboutPage` + `Organization` | `aboutPageJsonLd` (About v3.0 §6; no Person schema — the founder is unnamed on the page by design) |
| Legal pages | none | No schema on legal/editorial pages, per spec |

## Machine-readable content (GEO)

- **`public/llms.txt`** — the index for LLMs: site summary, key pages,
  all six pillars, the five tools, the Freedom Score methodology, every
  article with its URL, and the editorial notes.
  Regenerate whenever pillars, tools or articles change.
- **`public/llms-full.txt`** — the full content: site summary + every
  article's complete markdown (title, description, dates, body).
  Generated by `scripts/build-llms-full.mjs` (run `npm run llms`),
  committed to the repo like the comics `index.json` pattern — the
  Vercel deploy archives committed source only, so a build-time
  generated file would not ship. Regenerate + commit on every content
  change.
- **Sitemap** (`app/sitemap.ts`) — every public page: static pages
  listed explicitly, article pages generated from frontmatter.
  `lastModified` is the real article `updatedAt`; static pages carry
  no `lastModified` — a request-time date taught crawlers to distrust
  the field. No `.txt` files in the sitemap — it is for HTML pages.
- **robots.txt** (`app/robots.ts`) — see the bot policy above.

## Publishing process (do this on every content change)

1. New article: frontmatter complete (title, description ≤160 chars,
   slug, pillar, tags, publishedAt, updatedAt, author `yumi`,
   heroImage, ogImage, disclaimer `true`).
2. Article opens with a direct answer; tables/lists for facts; named
   sources with links; ends with `Related reading` (pillar + ≥2
   siblings); disclaimer component renders (automatic on article
   pages).
3. Run `npm run llms` to regenerate `public/llms.txt` and
   `public/llms-full.txt`; commit both with the article.
4. Run `npm run build`; check the new routes return 200 and the
   metadata/JSON-LD render (see Verification).
5. Grep gates: no `noindex`/`nofollow`, no `AI-powered` /
   `personalised` / `you should`, no hard-coded hex in components
   (except the documented brand-colour exception in
   `components/SocialIcons.tsx`).
6. Deploy via Vercel (Git-linked: push to `main` auto-deploys in ~2
   min); verify live in the browser (homepage, new pages, robots.txt,
   sitemap.xml, llms.txt).

## Verification (before every deploy)

- `npm run build` passes; all routes in the route table.
- Local production server: `curl` the homepage, each new page,
  `/robots.txt` (named bots allowed), `/sitemap.xml` (new URLs
  present), `/llms.txt` and `/llms-full.txt` (new content present).
- Every article page HTML contains: `<title>`, canonical link,
  `og:title` / `og:image`, `twitter:card`, `application/ld+json`
  with `Article` + `BreadcrumbList`, visible published/updated dates.
- Every hub page HTML contains: `FAQPage` JSON-LD matching the visible
  FAQs + `BreadcrumbList`.
- `/api/og` returns a real 1200×630 PNG for a new article.

## What is NOT done (deliberate)

- No hreflang / multilingual (English/SG only, per spec).
- No `SearchAction` in WebSite JSON-LD (no on-site search API).
- No sitemap index (site is small; one sitemap is enough).
- No cookie banner, no tracking beyond Vercel Analytics (per spec).
- No paywall, no gated content — everything is crawlable.
- No `ai.txt` (not a standard; robots.txt + llms.txt are the
  recognised surfaces).
