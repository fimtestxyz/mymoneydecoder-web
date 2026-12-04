# MyMoneyDecoder — Multi-Agent Content Workflow

A six-agent team plus a final acceptance gate that produces financial
articles, opinions and scripts for the platform. One topic in, one
accepted draft out. Nothing is published by this pipeline — publishing
is a separate human decision after the draft is accepted.

## The team

| # | Agent | Job |
| --- | --- | --- |
| 1 | **Researcher** — financial & business topics | Finds and verifies the facts: figures, dates, named sources (MAS, CPF, SRS, indices, filings, reputable press). Flags what is unverified. |
| 2 | **Script Writer** | Turns the research brief into a narrative script: hook, beats, close. The spine every later stage works from. |
| 3 | **Psychologist** — behavioural finance | Names the behaviour at play (loss aversion, present bias, anchoring, herding, status quo), reframes without shaming, checks the tone stays empathetic and exploratory. |
| 4 | **Digital Content Writer** | Writes the final piece in the chosen style (see `styles.json`): MDX per the site's frontmatter contract, direct-answer opening, tables/lists, named sources, Related reading. |
| 5 | **Illustrator** | Designs the visual: chart data for `BarChart` (JSON string prop) and a hero-image brief. Real photos of Yumi only, no stock photos, no AI faces. |
| 6 | **Risk Reviewer** | Compliance gate: every hard rule in `Spec.md`, sources named, figures match sources, no invented stats. Pass/fail with findings. |
| 7 | **Acceptance Test** — last gate | Runs the checklist in `acceptance-test.md` (frontmatter, content rules, facts, visuals, SEO/GEO, read-through). PASS accepts the draft; FAIL sends it back for repair, max 2 repairs, then blocked. |

Role cards with mandates, inputs and outputs: `roles.md`.

## Pipeline

```
topic + style (args)
  → 1. Researcher        research-brief.md
  → 2. Script Writer     script-draft.md
  → 3. Psychologist      psychology-note.md   (reads brief + script)
  → 4. Content Writer    article-draft.mdx    (reads brief + script + note)
  → 5. Illustrator       chart-spec.md + hero-brief.md
  → 6. Risk Reviewer     risk-review.md       (pass / fail + findings)
  → 7. Acceptance Test   acceptance-report.md (PASS / FAIL)
        ↘ FAIL + retryable → repair (writer revises) → back to 6, max 2 repairs
        ↘ FAIL + not retryable → BLOCKED with reason
        ↘ PASS → collect drafts into agent-workflow/drafts/<slug>/
```

Stages run in order; each stage reads the previous stages' files from
the shared working directory and writes its own file there. Handoffs
are files, not chat text, so nothing is lost between agents.

## Styles (configurable)

`styles.json` holds the styles. Four ship with the system:

- `explainer` — direct-answer explainer, the default article.
- `opinion` — column in Yumi's first-person voice, one clear stance.
- `deep-dive` — long HNW piece, multi-section, ≥2 charts/tables.
- `script` — short-form video/social script (hook + beats + CTA).

To add or change a style, edit `styles.json` only — no code change.
The workflow reads the style's word count, tone, structure and
outputs from that file and passes them to the writer.

## Inputs

The workflow is launched with args:

```json
{ "topic": "How big should an emergency fund be in Singapore?",
  "style": "explainer",
  "pillar": "wealth-foundations" }
```

- `topic` (required) — the question or subject.
- `style` (optional, default `explainer`) — one of `styles.json`.
- `pillar` (optional) — one of the six pillar slugs in
  `content/site.ts`; the researcher proposes one if omitted.

## Outputs

Accepted drafts land in `agent-workflow/drafts/<slug>/`:

- `article.mdx` (or `script.md` for the `script` style) — the draft.
- `research-brief.md`, `script-draft.md`, `psychology-note.md`
- `chart-spec.md`, `hero-brief.md`
- `risk-review.md`, `acceptance-report.md`

Drafts are **not** in `content/articles/` and are **not** deployed.
Moving a draft to `content/articles/` is a publishing decision made
by a human, in a separate step, after reading the draft.

## Hard rules (non-negotiable, enforced by the Risk Reviewer and the gate)

From `Spec.md` — every agent reads it before starting:

- No "AI-powered" or "personalised advice" language.
- No specific product recommendations, target returns, "you should"
  directives, or tax/legal advice.
- No database, auth, accounts; content in `/content/` only.
- No tracking beyond Vercel Analytics; no cookie banner.
- Every article gets a hero visual auto-generated to fit its own topic — no article ships with the generic branded placeholder, and no image is reused across articles (rule: `hero-visual-rule.md`).
- No stock photography; real photos of Yumi only (user supplies);
  no AI-generated faces.
- Brand tokens only; disclaimer + `/editorial-policy` link on every
  article page; semantic HTML.
- Every figure is checked against its named source at writing time.
  An unverified figure is flagged, never printed as fact.

## How to run

Saved workflow name: `mymoneydecoder-content-pipeline`.

```text
workflow.launch, name: mymoneydecoder-content-pipeline,
args: { "topic": "...", "style": "explainer", "pillar": "..." }
```

The run is long (six agents plus verification). Launch it
asynchronously and follow it with `workflow.view_run`. The final
return names the accepted draft and the acceptance report, or the
blocker that stopped it.

## Files

- `README.md` — this file (design).
- `roles.md` — the six role cards + the gate.
- `hero-visual-rule.md` — the article hero visual rule (generation, palette, constraints).
- `styles.json` — configurable article styles.
- `acceptance-test.md` — the last-gate checklist.
- `drafts/` — accepted drafts (created by runs, never by hand).
