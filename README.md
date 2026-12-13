# mymoneydecoder.com

A premium wealth intelligence publication for affluent professionals and high-net-worth individuals in Singapore.

**Tagline:** Decode Money. Design Freedom.
**Founder:** Yumi — former banking professional with 20 years of experience across banking, digital banking and wealth management, became a mother at 43. Positioning: Fat FIRE, lifestyle freedom.

**Repository:** `fimtestxyz/mymoneydecoder-web` (private). This project is a NEW publication site — it is not the MyMoneyDecoder bank-rate pipeline (`fimtestxyz/mymoneydecoder`).

## What it is

A wealth intelligence publication and educational resource. Content is general educational information — never advice tailored to an individual reader, never specific product recommendations, never target returns, never tax or legal advice.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- Content: MDX files in `content/articles/` (no CMS at launch)
- Newsletter: Buttondown via a single API route, `POST /api/newsletter` (full spec: `Spec.md` → Newsletter)
- Analytics: Vercel Analytics (`@vercel/analytics`, cookieless) — no other tracking
- Fonts: Manrope (headlines) + Inter (body) via `next/font`
- Hosting target: Vercel (this repo is Vercel-ready; nothing here deploys on its own)

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
```

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `KIT_API_KEY` | No | Kit (formerly ConvertKit) v4 API key (`kit_…`). Server-only, never `NEXT_PUBLIC_`. If unset, `POST /api/newsletter` returns **503** and the signup form shows "newsletter coming soon". Never commit a key; set it in Vercel env vars. |
| `KIT_FORM_ID` | No | Kit form id the subscriber is added to. Required together with `KIT_API_KEY`. |
| `KIT_TAG_ID` | No | Optional Kit tag id applied to new subscribers (best effort). |

## Add an article

1. Create `content/articles/<slug>.mdx` with this frontmatter:

```yaml
---
title: "Article title"
description: "160-char meta description, written for humans."
slug: "article-slug"
pillar: "wealth-intelligence"   # wealth-foundations | wealth-intelligence | fire-and-freedom | wealth-optimisation | wealth-preservation | life-and-money
tags: ["fat-fire", "singapore"]
publishedAt: "YYYY-MM-DD"   # the real first-publication date — never copy an example date
updatedAt: "YYYY-MM-DD"     # last substantive content update
author: "yumi"
heroImage: "/images/articles/article-slug.jpg"
ogImage: ""                     # empty → dynamic OG route
disclaimer: true
---
```

**Dates rule (standing, 2026-12-11):** `publishedAt` is the real first-publication date and `updatedAt` the last substantive content update. The byline's "Last verified" claim renders only when frontmatter sets **both** `verified: true` and `lastReviewed: "YYYY-MM-DD"`, and that pair may be set **only after the article's figures and source links were actually re-checked on that date**. Format-only edits (frontmatter reorder, component moves, thumbnail/copy standardisation) must never set `verified`, refresh `lastReviewed`, or bump `updatedAt` in a way that implies verification that did not happen — the build rejects a lone `lastReviewed`. Articles without the pair show "Updated" only, which is the honest default.

2. Open with a 2–4 sentence **direct answer** to the title question, before any narrative (GEO — LLMs quote openings).
3. Use tables and bullet lists for facts. Name sources (MAS, CPF, SRS, specific indices) with links.
4. End with a **Related reading** section linking to the pillar hub + 2 sibling articles.
5. Exploratory phrasing only — "one approach is…", never direct orders about what a reader must do. Never recommend specific products.
6. The disclaimer component renders automatically on every article page, with a link to `/legal/editorial-policy`.

Hero images: place real photography in `public/images/articles/`. If the file is absent, the article renders a branded placeholder (navy/sage gradient + emblem) — never substitute stock photography or AI-generated images.

## Site structure

- `/` — homepage (hero, pillars, featured articles, freedom journey, founder, newsletter)
- `/wealth-foundations`, `/wealth-intelligence`, `/fire-and-freedom`, `/wealth-optimisation`, `/wealth-preservation`, `/life-and-money` — pillar hubs (each with a real FAQ section + FAQPage JSON-LD)
- `/articles` — article index; `/articles/[slug]` — article pages
- `/my-story` — Yumi's story (Person JSON-LD)
- `/legal/disclaimer`, `/legal/editorial-policy`, `/legal/privacy`, `/legal/terms` — crawlable, listed in the sitemap
- `/sitemap.xml`, `/robots.txt` (allows all, disallows `/api/`), `/llms.txt` — generated
- `/api/og?title=&category=&author=` — dynamic Open Graph image (1200×630)
- `/api/newsletter` — Kit v4 signup (two-step: create subscriber as `inactive`, then add to form; double opt-in via the form's settings)

SEO: `generateMetadata()` on every route (title, description, canonical, OG, Twitter). JSON-LD: homepage Organization + WebSite, articles Article, `/my-story` Person, pillar hubs FAQPage. No schema on legal pages.

## Brand tokens

Single source of truth: `lib/tokens.ts` (referenced by `tailwind.config.ts` via `@config` in `app/globals.css`).

- Midnight Navy `#10233E` · Emerald Green `#18865B` · Warm Ivory `#F7F6F1` · Soft Sage `#DCE9E1` · Champagne Gold `#C5A66A` · Slate `#334155`
- Ratio: 60% ivory / 25% navy / 10% emerald / 5% other
- Logo: Yumi's original MD lockup embedded as PNGs (`public/logo.png` full lockup, `public/logo-horizontal.png` header/footer, `public/logo-mark.png` emblem, `public/logo-mark-light.png` for navy backgrounds; crops only, artwork untouched) via next/image (`components/Logo.tsx`); favicon `public/favicon.png`

**Hard rule:** brand tokens only — no hard-coded hex in components. `bg-white` is used for cards on the ivory background (within the 5% "other" allowance).

## Out of scope at launch (do not build)

- Financial independence calculator (Phase 2; when built, generic/illustrative-only with disclaimer at point of use, compliance-reviewed first)
- Portfolio analysis tools, dashboards, retirement projections
- AI features of any kind
- User accounts, login, gated content
- Paid subscriptions
- Comments, forums, community features
- Headless CMS (MDX files only)
- Cookie consent banner (not needed with cookieless analytics)
- Multilingual / hreflang (English/SG only)

## TODO (needs founder input)

- **Social handles:** set URLs in `content/socials.json` (`null` = not configured, no icon rendered). YouTube (`@mymoneydecoder`) and Instagram (`mymoneydecoder`) are live; TikTok, Threads, X, LinkedIn and Facebook are still unconfigured. The footer icons and the homepage WebSite `sameAs` list pick up new URLs automatically — no code change needed. Icons render in each platform's official brand colours.
- **Founder photo:** `public/images/yumi/` is empty (`.gitkeep` only). The `/my-story` page uses a labelled placeholder frame and the dynamic OG route until a real photo of Yumi is supplied. Never substitute stock photography or AI-generated faces.
- **Kit key + form:** set `KIT_API_KEY` and `KIT_FORM_ID` in Vercel env vars to enable newsletter signups, then redeploy (env vars only apply to new deployments). In Kit, the form must have "Send confirmation email" on and "Auto-confirm new subscribers" off; optionally define the `signup_source` custom field and a source tag. Full spec: `Spec.md` → Newsletter.
- **Post-deploy verification (manual):** Twitter Card Validator, LinkedIn Post Inspector, Threads share preview — check the homepage and one article card.
- **SEO/GEO:** the strategy lives in `SEO-GEO-STRATEGY.md` (robots.txt names the AI/search bots explicitly; `llms.txt` + `llms-full.txt` are the machine-readable content). Both files are regenerated automatically on every build — `prebuild` in package.json runs `scripts/build-llms-full.mjs` before `next build` (including on Vercel), so a new article is always included and no manual step is needed. The files are still committed, so the repo always carries a fresh copy; `npm run llms` remains available for a local regeneration.

<!-- Deploy retrigger 2026-12-13: calculator audit fixes (918bbf4) not picked up by Vercel; docs-only commit to retrigger production deployment. -->
