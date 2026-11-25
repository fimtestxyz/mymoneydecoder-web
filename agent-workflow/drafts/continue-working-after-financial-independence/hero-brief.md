# Hero Image Brief — "Keep Working After Financial Independence? Why I Would — and What Changed"

- **Article slug:** `continue-working-after-financial-independence`
- **Pillar:** life-and-money
- **Frontmatter hero image:** `/images/articles/continue-working-after-fi.jpg`
- **Style:** opinion, first-person Yumi voice

## What the image should show — and why

The article's stance is that after financial independence, work changes its job: it stops being the engine of survival and becomes something chosen — for resilience, for a gentler first decade, for a larger CPF LIFE payout for life, and for work Yumi actually wants. The hero image should carry that shift in feeling, not the numbers (the numbers live in the text and in the CPF LIFE chart).

**Intended image (when a real photo of Yumi is supplied):** Yumi, photographed in natural light, at ease and unhurried — for example at a desk or table with a notebook and a cup of tea/coffee, or outdoors in Singapore (a park, a neighbourhood street, a hawker-centre table), looking relaxed and engaged rather than posed at a laptop in "busy professional" mode. The mood is calm, chosen, unhurried: someone who works because she wants to, not because she has to. Warm, natural tones in the site's palette (navy, emerald, ivory, sage, gold); no desk clutter, no charts, no money imagery (no banknotes, coins, graphs or calculators — the article is about what wealth is *for*, not about accumulating more of it).

**Why this works for this piece:** the counter-argument in the article is that every extra year of work is a year of healthy time spent, and that "optimising" can become a habit that never lets you enjoy what was built. A relaxed, human image of Yumi — rather than a work or money image — answers that counter-argument visually before the reader reaches it: the work being defended here looks like a life, not a grind.

## What must NOT be used

- **No stock photography.** Per Spec.md hard rules, the site uses real photos of Yumi only.
- **No AI-generated face, and no AI-generated image of a person.** Never substitute a generated portrait for Yumi.
- **No text rendered inside the image.** No headline, quote, statistic or caption baked into the picture — the article states everything in words; the chart is the only visual that carries values.

## Until a real photo is supplied: the labelled placeholder frame

No real photo of Yumi for this article has been supplied yet, so the hero slot must use the site's **labelled placeholder frame** — not a stock photo, not a generated image:

- A plain frame in the site's brand tokens only (ivory background, navy border/text, emerald accent — no hard-coded hex; tokens only, per Spec.md).
- Centred text inside the frame, exactly: **"Photo of Yumi — to be supplied"** with the article slug underneath in smaller type: `continue-working-after-financial-independence`.
- No silhouette, no avatar, no generic person icon, no landscape or lifestyle stock image behind the text — a plain labelled frame, so no reader mistakes it for a real photograph.
- Alt text: `Photo of Yumi — to be supplied`.
- The placeholder is filed at the frontmatter path `/images/articles/continue-working-after-fi.jpg` so the article renders correctly now and the real photo replaces it at that same path when Yumi supplies one — no frontmatter change needed at swap time.

## Art direction for the real photo (for Yumi / the photographer)

- **Orientation / crop:** landscape, wide enough for the article hero (the site crops hero images to a wide banner); keep Yumi's face clear of the extreme edges so the crop never cuts it.
- **Light:** soft natural daylight; avoid harsh flash or a dark, moody grade — the piece is warm and direct.
- **Setting:** a real place in Yumi's life in Singapore, not a studio backdrop; a lived-in setting supports the article's point that the work being kept is part of a life, not a performance.
- **Expression / posture:** relaxed, slight smile or thoughtful, looking at the camera or just past it — engaged, not performing busyness.
- **What to avoid in frame:** laptops with visible screens, financial documents, brand logos, other recognisable people (the hero is Yumi alone), and anything that reads as an advertisement for a product or service.
- **File:** a real photograph supplied by Yumi, saved to `/images/articles/continue-working-after-fi.jpg` (replacing the placeholder at the same path).

## Accessibility / SEO

- Alt text for the real photo (once supplied): `Yumi, founder of MyMoneyDecoder, at ease at work she has chosen — after reaching financial independence.` Keep it to one sentence; do not put the article's figures in the alt text.
- The hero image carries no text, so nothing in it needs to be duplicated in words (charts excepted — the CPF LIFE chart's values are in its SVG, caption and note).
