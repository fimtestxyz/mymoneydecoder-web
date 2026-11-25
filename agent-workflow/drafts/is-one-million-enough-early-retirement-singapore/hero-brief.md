# Hero Image Brief — "Is S$1 Million Enough for Early Retirement in Singapore?"

Article slug: `is-one-million-enough-early-retirement-singapore`
Pillar: `fire-and-freedom` · Style: explainer
Frontmatter hero image path (as set in the draft): `/images/articles/one-million-early-retirement.jpg`

## What the image should show

A calm, grounded portrait-style photograph of Yumi — the founder — in a quiet, light-filled setting that reads as "a life designed, not a life escaped": for example, seated with a notebook and a cup of tea or coffee at a table, or standing by a window with a Singapore neighbourhood view in soft focus behind her. The mood is unhurried and confident — morning light, an uncluttered frame, no gadgets, no luxury signals, no countdown clocks, no piles of cash, no charts or graphs.

Why this image: the article's verdict is conditional — S$1 million is enough only if spending is modest and the home is paid off — and its core move is to replace a round-number anchor with a real monthly-spending test. A portrait of Yumi in a lived-in, ordinary moment makes that point visually: freedom is a daily life you can afford, not a number on a screen. It keeps the article in her voice and in the publication's founder-led identity, rather than in the generic finance-illustration register (skyline + rising arrow) that the site deliberately avoids.

## What it must NOT be

- **No stock photography.** The site rule is real photos of Yumi only. Do not use any stock image, including stock images of Singapore, of people, or of money.
- **No AI-generated face, and no AI-generated image of a person at all.** No face may be synthesised to stand in for Yumi or for any other person.
- **No text rendered inside the image** (no headline, no "S$1M", no numbers). The article states all figures in words; the image carries mood only.
- **No luxury or "rich retirement" visual language:** no yachts, watches, champagne, sports cars, or beach-resort imagery. The article is about a modest monthly budget, and the image must not contradict it.

## Until a real photo is supplied

Use the labelled placeholder frame, as the site rule requires:

- A brand-token frame (navy `#10233E` background, ivory `#F7F6F1` label area) at the hero aspect ratio, carrying the text "Hero photo of Yumi — to be supplied" and the article slug, so it is visibly a placeholder and never mistaken for a finished image.
- The frontmatter `heroImage` path stays `/images/articles/one-million-early-retirement.jpg`; the placeholder file must be swapped for the real photograph before publication — the acceptance stage should flag the placeholder as an open item, not treat it as the finished hero.
- Do not fill the frame with a stock image or a generated image "temporarily". A labelled empty frame is the correct holding state.

## Technical notes for the implementation stage

- Hero aspect ratio and crop follow the site's existing article hero treatment; this brief does not invent a new layout.
- Colours from brand tokens only (Navy #10233E, Emerald #18865B, Ivory #F7F6F1, Sage #DCE9E1, Gold #C5A66A, Slate #334155); no hard-coded hex in components.
- `ogImage` in the draft is currently empty; when the real hero photo is supplied, the social image should be derived from it (or left empty until then) — do not generate a separate AI social image.
