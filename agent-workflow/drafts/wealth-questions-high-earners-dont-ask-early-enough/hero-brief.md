# Hero Image Brief — "The Wealth Questions High Earners Don't Ask Early Enough"

- Article slug: `wealth-questions-high-earners-dont-ask-early-enough`
- Pillar: `wealth-preservation`
- Frontmatter `heroImage` (as drafted): `/images/articles/wealth-preservation.jpg`
- Style: `opinion` — first-person Yumi voice; the hero is the face of
  the column, so it should feel personal and calm, not corporate or
  dramatic.

## What the image should show, and why

The article's stance is that wealth preservation is decided by three
quiet questions — who decides if I cannot, who actually receives what,
and which country's rules apply — asked early, in calm time, rather
than in a crisis. The hero should carry that mood: a thoughtful,
unhurried Yumi, in a real, ordinary setting, looking directly at the
reader. That is the whole visual argument — the questions are personal,
they are asked face to face, and they are not frightening.

- **Subject:** Yumi herself, in a real photograph. Warm, direct,
  composed — the same voice as the column. A three-quarter or
  head-and-shoulders framing, eye level with the camera, in soft
  natural light.
- **Setting:** a quiet, real place from her life — at home, at a desk,
  or by a window — with no office clichés (no skyline, no handshake,
  no charts, no money imagery, no family-group staging). The article
  is about decisions made before a crisis, not about wealth on display.
- **Why this, not a concept image:** the piece is an opinion column
  built on twenty years in banking and a personal view. A symbolic or
  illustrative image would make it look like a generic finance
  explainer; Yumi's presence is what makes it a column. It also
  matches the site's rule and its `/my-story` page: the founder's face
  is the publication's identity.

## Until a real photo is supplied: the labelled placeholder frame

No real photo of Yumi for this article has been supplied yet. Until
one is, the hero must be the site's **labelled placeholder frame** —
exactly as the site already does for articles without a supplied photo
(`ArticleHeroImage` branded placeholder). This is the only acceptable
interim image.

- **The placeholder is:** a branded frame in the site's tokens only
  (Navy, Emerald, Ivory, Sage, Gold — no hard-coded hex in components),
  carrying the article title and the pillar name ("Wealth
  Preservation"), with a clear label that it is a placeholder for
  Yumi's photograph.
- **Never a stock photo.** Never an AI-generated face, an AI-generated
  portrait, an illustration of a person, or a photo of anyone other
  than Yumi. A stand-in face would misrepresent the founder and break
  the site's hard rule ("no stock photography — real photos of Yumi
  only").
- **No text inside the image that the article does not also state in
  words.** The title and pillar name on the placeholder are the
  article's own title and pillar, already on the page — that is the
  only text the frame carries.

## When a real photo is supplied

- Replace the placeholder frame with the real photograph of Yumi; do
  not keep the placeholder alongside it.
- Crop for the hero ratio and for the Open Graph image (1200×630,
  via the site's `/api/og` route when no static image is set — see
  SEO-GEO-STRATEGY.md). Keep Yumi's face fully in frame at both
  ratios; do not crop to the eyes or the mouth.
- Alt text: "Yumi, founder of MyMoneyDecoder". For the placeholder
  frame, the `alt`/aria-label should say it is the article hero
  placeholder for Yumi's photograph, not describe a person who is
  not pictured.
- File: a real photograph supplied by Yumi, placed under
  `public/images/articles/` per the site's convention, and referenced
  from frontmatter `heroImage`. No other source.

## What not to do

- No stock photography of any kind (offices, families, wills, gavels,
  passports, skylines, coins, vaults).
- No AI-generated imagery of a person, and no AI-generated scene
  standing in for a photograph.
- No dark, urgent or alarmist treatment — no red, no warning imagery,
  no "crisis" visual language. The article's point is that asking
  early is cheap and calm; the image must not argue the opposite.
- No chart, graph or number in the hero image — the numbers live in
  the article's chart (see `chart-spec.md`) and table, not in the hero.
