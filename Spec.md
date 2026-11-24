# MyMoneyDecoder — Spec

Living specification for [mymoneydecoder.com](https://mymoneydecoder.com).
Stack: Next.js App Router + TypeScript + Tailwind, MDX articles in
`/content/articles`, Vercel hosting, Buttondown newsletter via one API
route, Vercel Analytics (cookieless). Repo: `fimtestxyz/mymoneydecoder-web`
(private). Live site: https://mymoneydecoder-web.vercel.app (production
alias) and https://mymoneydecoder.com (custom domain).

Hard rules (violation = reject): no "AI-powered" / "personalised advice"
language; no specific product recommendations, target returns, "you should"
directives, or tax/legal advice; no database, no auth, no user accounts;
static site + one newsletter API route only; no third-party tracking beyond
Vercel Analytics; no stock photography (real photos of Yumi only); brand
tokens only, no hard-coded hex in components; content changes in `/content/`
only; every article page renders the disclaimer component and links to
`/editorial-policy`.

## Newsletter

### Purpose

A weekly email: practical wealth insights and educational perspectives.
One email a week, no noise, no hype. Signup is open to any visitor; no
account, no login. The homepage copy says it plainly: "Make smarter money
decisions. Build a freer future." and "One email a week. Unsubscribe
anytime."

### Subscribe — how a subscriber email is stored

Entry point: the homepage Newsletter section
(`components/Newsletter.tsx`) — an email input and a subscribe button.

Flow:

1. The form posts `{ email }` to `POST /api/newsletter`
   (`app/api/newsletter/route.ts`).
2. The route validates the email format. Invalid or missing email → 400
   `{ error: "A valid email address is required." }`.
3. If `BUTTONDOWN_API_KEY` is not configured → 503
   `{ error, comingSoon: true }` and the form shows "The newsletter is
   coming soon — please check back."
4. With the key configured, the route calls Buttondown:
   `POST https://api.buttondown.email/v1/subscribers` with body
   `{ email_address: <email> }` and header
   `Authorization: Token <BUTTONDOWN_API_KEY>`.
5. Buttondown `201` (new subscriber) → route returns `201 { ok: true }`.
   Buttondown `400` with code `email_already_exists` → route returns
   `200 { ok: true, alreadySubscribed: true }` and the form shows "You
   are already on the list — welcome back."
6. Any other Buttondown failure or network error → 502
   `{ error: "Signup failed. Please try again later." }`.

UI states (all handled in `components/Newsletter.tsx`): idle, loading,
success (new vs already-subscribed), error, coming-soon.

**Storage — the system of record is Buttondown.** The subscriber list
lives in Buttondown and nowhere else. The site has no database, keeps no
copy of any email address, and stores nothing in the repo, in Vercel, or
in logs. The only data sent to Buttondown is the email address itself;
no name, no tags, no other fields. This keeps the no-database hard rule.

**Double opt-in: ON.** It is enabled in the Buttondown dashboard
settings, not in code. A new subscriber receives a confirmation email
and is only sent the newsletter after confirming. The form's success
copy ("Thank you — you are on the list. Watch your inbox.") matches
this: the confirmation email is what they watch for.

The API key is read from the environment only. It is never logged,
never returned in a response, and never committed to the repo.

### Send — the mechanism to send email

Sending happens in Buttondown, not on the site. This is deliberate: the
site has no admin login, so nothing on the site may trigger a send.

Primary path — Buttondown dashboard:

1. Write the issue in Buttondown (Markdown), preview it.
2. Send to all subscribers, or schedule it for later.
3. Buttondown delivers it, tracks opens/clicks, and keeps a public
   archive of sent issues.

API alternative — for scripting a send (same key, same `Token` scheme):

- Draft: `POST https://api.buttondown.com/v1/emails` with
  `{ "subject": "...", "body": "...", "status": "draft" }`.
- Send immediately: omit `"status"` from the same call.
- Schedule: set `"publish_date"` to the future send time.
- List or inspect: `GET /v1/emails`, `GET /v1/emails/{id}`.
- Body is Markdown (auto-detected; HTML also accepted). Bodies starting
  with YAML frontmatter (`---`) are rejected by Buttondown.

Cadence: once a week, matching the site copy. Sender name and address
are set in Buttondown settings. Every email carries Buttondown's
unsubscribe link and footer automatically.

### Privacy & compliance (Singapore PDPA)

- Consent: the signup form is the consent; double opt-in confirms it.
- Purpose: the weekly newsletter only. No other use, no sharing, no
  selling of subscriber emails.
- Data held: email addresses only, stored in Buttondown (a US-based
  processor). This must be stated in `/legal/privacy`.
- Unsubscribe: one click in every email (Buttondown footer).
  Unsubscribed addresses are never emailed again.
- The site's `/legal/disclaimer` already states the content is
  educational, not financial advice; the newsletter carries the same
  positioning.

### Configuration

- `BUTTONDOWN_API_KEY` — set in Vercel → Project → Settings →
  Environment Variables (Production scope), then redeploy: Vercel only
  applies changed env vars on a new deployment.
- Buttondown account: API access requires at least a Basic plan
  ($9/month) per Buttondown's docs. A free account's key does not work
  for API subscribe/send.
- Key location: Buttondown → Settings → API
  (https://buttondown.com/requests).

### Verification checklist

Local (no key needed for the first two):

- Bad email → 400.
- Valid email without the key → 503, form shows "coming soon".
- With the key → 201 on a new address; same address again → 200
  `alreadySubscribed`.

Live (needs the key set in Vercel + a redeploy):

- Submit a real test address on mymoneydecoder.com → it appears in the
  Buttondown subscriber list.
- The confirmation email arrives (double opt-in) → confirming adds the
  address to the sendable list.
- Send a test issue from the Buttondown dashboard to the test address →
  it arrives with the unsubscribe footer.
- Unsubscribe from the test email → the address is marked unsubscribed
  in Buttondown and receives nothing further.

### Known limitations

- No rate limiting on `POST /api/newsletter`. Bulk or spam signups are
  possible; add limiting later if it becomes a problem.
- No custom welcome email in code — Buttondown's confirmation and
  welcome emails handle it.
- No scheduled auto-send from the site; sending is manual from
  Buttondown (dashboard or API).
- The subscribe route uses the `api.buttondown.email` host; Buttondown's
  docs also list `api.buttondown.com`. Both are Buttondown's API hosts.
