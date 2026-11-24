# Acceptance Test — the last gate

Run every check. A draft is accepted only when all of A–F pass.
A failure that can be fixed by rewriting is retryable; a failure
that cannot be fixed (a fact that cannot be verified, a missing
source, a rule the topic itself breaks) is a blocker.

## A. Frontmatter & structure

- [ ] Frontmatter parses: title, description (≤160 chars), slug,
  pillar (one of the six in `content/site.ts`), tags, publishedAt,
  updatedAt, author `yumi`, heroImage, ogImage, disclaimer `true`.
- [ ] Slug is lowercase, hyphenated, unique (no existing article
  uses it).
- [ ] Word count is inside the style's range in `styles.json`.
- [ ] The piece follows the style's structure, in order.
- [ ] For the `script` style: the output is `script.md` + caption,
  not an article.

## B. Content rules (hard rules from Spec.md)

- [ ] No "AI-powered" or "personalised advice" language anywhere.
- [ ] No specific product recommendations, no target returns.
- [ ] No "you should" directives, no tax or legal advice.
- [ ] No "you must" / "you need to" instructions about money.
- [ ] Disclaimer present (`disclaimer: true` in frontmatter).
- [ ] No accounts, login, paywall or tracking language.
- [ ] No stock photography, no AI-generated faces (hero brief
  specifies a real photo of Yumi or the labelled placeholder).

## C. Facts & sources

- [ ] Every figure in the draft appears in the research brief with
  the same value and a named source.
- [ ] Every named source is linked and the link resolves.
- [ ] Dates are correct for the figure they describe (no stale
  figures presented as current).
- [ ] No invented statistics, quotes or dates. Anything the brief
  marked UNVERIFIED does not appear as fact.
- [ ] The psychology note's biases are the ones the evidence
  supports, each defined in one line.

## D. Visuals

- [ ] Every chart's data matches the draft's numbers and the brief
  exactly.
- [ ] BarChart data is a JSON **string** prop and parses as JSON
  (next-mdx-remote v6 drops JSX expression props).
- [ ] Every chart has a caption and an "illustrative" note where the
  numbers are illustrative.
- [ ] No text inside an image that the article does not also state
  in words (charts excepted — values are in the SVG and caption).

## E. SEO / GEO

- [ ] Title unique, description unique, both written for a human
  scanning results.
- [ ] Article opens with a 2–4 sentence direct answer (except the
  `script` style, which opens with the hook).
- [ ] Related reading links to the pillar hub + ≥2 sibling articles,
  and every link resolves to a real page.
- [ ] Exactly one H1, matching the title's intent.
- [ ] Dates (published/updated) are real and visible in the draft.

## F. Read-through

- [ ] Read the draft aloud once: no sentence a reader would trip
  over, no jargon without a one-line explanation.
- [ ] The tone is empathetic and exploratory; nothing shames or
  pressures the reader.
- [ ] The takeaway is clear in one sentence.
