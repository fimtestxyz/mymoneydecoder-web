# Hero Image Brief — Why Fat FIRE Is Really About Lifestyle Design

- **Article slug:** `why-fat-fire-is-about-lifestyle-design`
- **Pillar:** fire-and-freedom
- **Frontmatter heroImage:** `/images/articles/fat-fire-lifestyle-design.jpg`

## What the image should show

A real photograph of Yumi, in an ordinary, unhurried moment at home — for example seated with a notebook or a cup of tea, mid-thought, in natural light. The mood is calm and deliberate, not luxurious: the article's stance is that Fat FIRE is a life designed first and priced second, and the image should feel like the designing, not the buying. No symbols of wealth — no car, watch, skyline, or pile of money — and no office or banking imagery. The subject is a person thinking about her week, not a number.

**Why this fits the piece:** the article opens with people reaching their number and finding the days after it oddly blank, and closes by asking the reader to describe an ordinary Tuesday. The hero should put a real person, in an ordinary day, at the centre — the life, before the maths.

## What must NOT be used

- **No stock photography** — Spec.md hard rule.
- **No AI-generated face** — Spec.md hard rule. Yumi's face must be Yumi's, in a real photograph.
- **No text rendered inside the image** that the article does not also state in words (acceptance test D). No headline, no figures, no "US$2.5M" overlay.

## Until a real photo is supplied

Use the site's labelled placeholder frame (per `ArticleHeroImage` in the SEO-GEO strategy): a branded frame in the site's tokens (Navy, Emerald, Ivory, Sage, Gold) carrying the article title and the label "Photo of Yumi — to be supplied". The placeholder is the correct state, not a gap to be filled with a stock image or an AI render.

## Technical notes

- Aspect and sizing follow the existing `ArticleHeroImage` component; the image must have an `alt` / aria-label ("Yumi, founder of MyMoneyDecoder").
- `ogImage` in the draft is empty — the dynamic `/api/og` route renders the 1200×630 card, so no separate social image is needed for this article.
- Do not hard-code brand colours outside the site's token system.
