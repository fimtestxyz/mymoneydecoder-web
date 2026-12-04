# Article Hero Visual Rule

Set by the user, 2026-12-04. Standing rule for MyMoneyDecoder articles.

## The rule

Every article gets a hero visual auto-generated to fit its own topic.
No article ships with the generic branded placeholder, and no image is
reused across articles.

## Generation constraints

- **Auto-generated per article** — one visual per article, generated
  to fit that article's own topic (title + description + pillar).
  A generic money image is not a fit.
- **Brand palette** — Navy #10233E, Emerald #18865B, Ivory #F7F6F1,
  Sage #DCE9E1, Gold #C5A66A. Premium, calm, editorial. Never
  garish, never a bank-advertisement look.
- **Format** — 16:9 landscape. The template renders heroes at 16/9
  with `object-cover` centred, so compose with the subject centred
  and margin all round; nothing important near the edges.
- **No text** — no words, numbers or letters inside the image (AI
  text renders badly; the template already renders the title as
  alt text).
- **No faces, no photorealistic person presented as a real person.**
  If a human figure is essential to the topic, keep them small,
  back-turned or out of focus — never a portrait, never presented
  as Yumi.
- **Singapore cues where the topic is Singapore-specific** (skyline,
  HDB, MRT, hawker centre, Marina Bay) — but only where they fit
  the topic; a generic skyline on every article is reuse in
  disguise.
- **Never** use a stock photo, never download an image from the
  web, never reuse another article's image, never point a hero at
  a file that does not exist.

## What still outranks a generated visual

- **A supplied real photo takes precedence.** Founder/profile
  contexts still use Yumi's real supplied photos only.
- A generated visual is never presented as a photograph of Yumi
  or of any real identifiable person.

## Where the visuals live

`public/images/articles/<slug>.jpg` (or the path the article's
frontmatter `heroImage` already declares). One file per article.
