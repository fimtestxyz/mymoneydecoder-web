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
  ("AI-assisted tools" is approved wording, but only in the
  Editorial Policy / "Our Editorial Approach" copy and the
  article-level Editorial Transparency disclosure — never in an
  article body, title or SEO description.)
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

## G. Editorial transparency & source verification

Applies to every new article and every substantive update. The
article template renders the Editorial Transparency disclosure
automatically — the draft itself must never add its own version,
and must never label itself AI-generated in a title or description.

- [ ] Every cited source exists and supports the claim it is
  cited for (open each link; do not trust a remembered URL).
- [ ] Official Singapore sources come first where relevant: MAS,
  CPF Board, IRAS, HDB and other government publications.
- [ ] Every numerical calculation, interest rate, financial limit
  and regulatory statement is verified against its source at the
  time of writing — not carried over from an earlier draft.
- [ ] Assumptions are identified as assumptions and kept distinct
  from confirmed facts in the text.
- [ ] Time-sensitive information (rates, deadlines, scheme rules)
  is flagged in the draft for periodic review.
- [ ] Charts and tables use consistent definitions and dates
  across the article.
- [ ] No blanket claim that the article was personally written by
  the founder. The displayed author is always "MyMoneyDecoder
  Editorial" with "Editorial oversight: Founder" (frontmatter
  `author` stays `yumi` — it is the editorial owner, not the
  byline). Per-article exception (user-directed 2026-12-05):
  frontmatter `bylineAuthor` overrides the displayed author for
  that article only — currently only
  financially-independent-without-a-salary ("Yumi").
- [ ] Dates are real: `publishedAt` is the actual publication
  date. `updatedAt` differs from `publishedAt` only when the
  article received a substantive update — never set a new review
  or update date for a trivial edit, and never invent a date.
