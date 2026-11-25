# Hero Image Brief — "The Problem With Chasing a Number for Financial Freedom"

- Article slug: `problem-with-chasing-a-number-financial-freedom`
- Pillar: `fire-and-freedom`
- Style: `opinion` — first-person Yumi voice, one clear stance
- Frontmatter: `heroImage: "/images/articles/chasing-a-number.jpg"`,
  `ogImage: ""` (empty, so the dynamic `/api/og` route supplies the
  1200×630 social image)

## What the image should show — and why

This is an opinion column, not an explainer. The reader is meeting
Yumi's stance, not a formula: a FIRE number is a useful planning aid
and a poor definition of freedom. The hero should therefore carry a
human presence — Yumi herself — rather than a calculator, a chart, a
finish line, or a pile of money. A numbers-led image would repeat the
very mistake the article argues against: it would make the number the
hero.

Preferred image, when one is supplied: a real photograph of Yumi,
warm and direct, in a calm Singapore setting (for example a quiet
interior or a natural-light portrait), looking toward the camera or
slightly past it — the tone of someone who has spent twenty years
across the desk from savers and is speaking plainly to the reader.
No props that imply a target: no calculator, no cheque, no finish-line
tape, no oversized digits. No text rendered inside the image — the
title and the argument are in the article text, and the image must not
carry words the article does not also state.

Why this works for this piece: the article opens with Yumi's
observation from two decades in banking ("I have watched people reach
their number and find the feeling they expected didn't arrive with
it"). A real portrait puts that voice in front of the reader before a
word is read, and it fits the publication's identity — the founder's
own story and judgement are the reason to trust the column. The chart
in the article body carries the numbers; the hero carries the person.

## Until a real photo is supplied: labelled placeholder frame

No real photo of Yumi has been supplied for this article yet. Until
one is, use the site's branded placeholder frame — exactly as the
site's SEO/GEO strategy prescribes ("Real photo when supplied;
branded placeholder otherwise").

- The placeholder is a branded frame in the site's brand tokens only
  (Navy, Emerald, Ivory, Sage, Gold, Slate — tokens, no hard-coded
  hex), carrying the article title and the MyMoneyDecoder wordmark.
- It must be clearly a placeholder, not a picture pretending to be a
  photograph: no stock photograph, no illustration of a person, and
  never an AI-generated face. A generated face would violate the
  site's hard rule ("no stock photography — real photos of Yumi
  only") and would misrepresent the founder.
- Alt text / aria-label: "The Problem With Chasing a Number for
  Financial Freedom — MyMoneyDecoder" (or the equivalent the
  `ArticleHeroImage` component uses for branded placeholders).
- When Yumi supplies a real photo, it replaces the placeholder at the
  same path (`/images/articles/chasing-a-number.jpg`); nothing in the
  article text needs to change.

## Technical notes

- Hero path: `/images/articles/chasing-a-number.jpg`
- OG image: `ogImage` is empty in frontmatter, so the dynamic
  `/api/og` route generates the 1200×630 social image — verify it
  returns a real PNG for this slug before deploy, per the site's
  verification checklist.
- Exactly one H1 on the page, matching the title; the hero image is
  decorative to the argument and must not duplicate the H1 as
  in-image text.
- Brand tokens only; semantic HTML; the disclaimer component renders
  on the article page automatically.
