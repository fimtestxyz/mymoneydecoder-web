# Hero Image Brief — How Big Should an Emergency Fund Be in Singapore?

Pillar: wealth-foundations. Style: explainer. Article slug:
`emergency-fund-size-singapore`.

## What the image should show

A real photograph of Yumi — the founder — in a calm, unhurried
moment that fits the article's subject: the quiet, unglamorous work
of having a safety net in place. The preferred framing is a
three-quarter or waist-up portrait, natural light, a plain or
softly blurred domestic setting (a kitchen table, a reading chair,
a window with daylight), Yumi looking relaxed rather than posed —
the visual equivalent of the article's tone: clear, calm, plain
words, no urgency. Nothing in the frame should depict money
directly: no banknotes, coins, vaults, graphs, or calculators. The
article is about a number of months of essential spending, not about
cash itself, and the image should not turn that into a money shot.

## Why this image

- **Trust, not alarm.** The article's job is to make a first
  foundations number feel manageable — three to six months, counted
  from the reader's own essentials, with a method rather than a
  verdict. A calm portrait of the founder signals that this is a
  steady, human guide, not a warning.
- **Consistency with the publication.** Every article on
  mymoneydecoder.com is fronted by Yumi. A real photo of her is
  what makes the page recognisably hers and keeps the hero honest
  about who is speaking.
- **No visual claim the words do not make.** The image carries no
  figure, no chart, no slogan. Everything the reader needs to know
  is in the article text; the hero's job is atmosphere only.

## What to use until a photo is supplied

**No photo of Yumi has been supplied for this article yet, so the
hero must be the site's labelled placeholder frame — not a stock
photo and not an AI-generated face.**

The placeholder, per the site's rule (real photo when supplied;
branded placeholder otherwise):

- A branded frame in the site tokens — Navy field, Ivory text,
  Emerald rule, Gold accent — with the article title and the
  "MyMoneyDecoder" wordmark set in the site typefaces (Manrope /
  Inter).
- A visible label that it is a placeholder for the founder photo,
  e.g. "Founder photo — coming soon" or the site's standard
  placeholder wording, so no reader mistakes it for a photograph.
- No image of any person, no illustration of a person, no silhouette
  standing in for a face. A face-shaped stand-in would be worse than
  an empty frame: it would imply a photo that does not exist.
- Alt text / aria-label: the article title plus "MyMoneyDecoder —
  founder photo placeholder", so the image is described honestly to
  assistive technology and to crawlers.

## Hard rules (from Spec.md and SEO-GEO-STRATEGY.md)

- **Never a stock photo.** No stock photography on this site, for
  any reason.
- **Never an AI-generated face.** No AI-generated image of Yumi or
  of any person, even as a stand-in.
- **Real photo of Yumi only**, supplied by the user, when the
  placeholder is replaced.
- **Always an alt / aria-label** on the hero image.
- Brand tokens only; no hard-coded hex in components (except the
  documented brand-colour exception in `SocialIcons.tsx`, which
  does not apply here).

## Sizing / format

- Hero crop to the site's article-hero ratio; OG image 1200×630 via
  the existing `/api/og` route when no static image is supplied
  (frontmatter `ogImage` is empty for this draft, so the dynamic OG
  route applies).
- When a real photo is supplied, it should be a high-resolution
  original (not a crop from social media), colour, natural light,
  with room to crop to both the hero ratio and 1200×630 without
  cutting the subject.
