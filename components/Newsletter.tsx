"use client";

import { useState } from "react";
import { trackNewsletterSignup } from "@/lib/analytics";

type Source = "homepage" | "article" | "my-story" | "contact" | "footer" | "blueprint";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success"; alreadySubscribed: boolean }
  | { kind: "error"; message: string }
  | { kind: "coming-soon" };

/**
 * Newsletter signup — posts to /api/newsletter (Kit). Four variants:
 * default (the full section used on the homepage only), compact
 * (the footer: same form and behaviour, smaller copy on the navy
 * background), article (the article template: compact copy on a
 * light card), and blueprint (the Footprint page notify-me box: same
 * light card as article, with Footprint Report copy). Article pages
 * mount the article variant AND the footer variant, so each variant's
 * element ids are suffixed by variant and never collide on the same
 * page.
 *
 * The blueprint variant takes an optional `onSubmitClick`, fired when
 * the form is submitted — the Footprint page uses it for the
 * `blueprint_interest_click` event (interest in the future report).
 * `source: "blueprint"` is not yet in the /api/newsletter allowlist,
 * so the signup is recorded on the same Kit form without a
 * signup_source field until that allowlist is extended — the signup
 * itself still succeeds.
 * The form never pretends a signup worked: when the Kit keys are not
 * configured the API returns 503 and the "coming soon" note shows.
 */
export default function Newsletter({
  source = "homepage",
  variant = "default",
  onSubmitClick,
}: {
  source?: Source;
  variant?: "default" | "compact" | "article" | "blueprint";
  /** Fired once when the form is submitted (after the consent guard). */
  onSubmitClick?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent) return;
    onSubmitClick?.();
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        comingSoon?: boolean;
        alreadySubscribed?: boolean;
      } | null;
      if (res.status === 503 || data?.comingSoon) {
        setStatus({ kind: "coming-soon" });
      } else if (res.ok) {
        // newsletter_signup fires ONLY here — a successful signup.
        // 503 (coming soon) and errors above never reach this branch,
        // so they are never counted as signups. The GA4 recommended
        // sign_up fires alongside it, from the same helper.
        trackNewsletterSignup({
          source,
          already_subscribed: Boolean(data?.alreadySubscribed),
        });
        setStatus({
          kind: "success",
          alreadySubscribed: Boolean(data?.alreadySubscribed),
        });
      } else {
        setStatus({
          kind: "error",
          message: data?.error ?? "Something went wrong. Please try again.",
        });
      }
    } catch {
      setStatus({
        kind: "error",
        message: "Something went wrong. Please try again.",
      });
    }
  }

  const canSubmit = consent && email.trim().length > 0;

  // IDs are suffixed by variant: the footer (compact), a page
  // section (default) and the article template (article) can render
  // on the same page, and duplicate ids would break the label
  // associations.
  const emailId = `newsletter-email-${variant}`;
  const consentId = `newsletter-consent-${variant}`;

  const form = (
    <form onSubmit={handleSubmit} className="mx-auto mt-8 max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={emailId} className="sr-only">
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          disabled={status.kind === "loading"}
          className="flex-1 rounded-full border border-sage bg-white px-5 py-3.5 text-sm text-navy placeholder:text-slate/50 focus:border-emerald focus:outline-none"
        />
        <button
          type="submit"
          disabled={status.kind === "loading" || !canSubmit}
          className="rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85 disabled:opacity-60"
        >
          {status.kind === "loading"
            ? "Joining…"
            : "Subscribe"}
        </button>
      </div>
      <label
        htmlFor={consentId}
        className={`mt-4 flex cursor-pointer items-start gap-2 text-left text-xs leading-relaxed ${
          variant === "compact" ? "text-ivory/70" : "text-slate"
        }`}
      >
        <input
          id={consentId}
          name="consent"
          type="checkbox"
          required
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          disabled={status.kind === "loading"}
          className="mt-0.5 shrink-0 accent-emerald"
        />
        <span>
          I agree to receive email updates from MyMoneyDecoder. You will
          get a confirmation email first — your subscription is only
          active once you confirm. Unsubscribe anytime.
        </span>
      </label>
    </form>
  );

  const successNote = (
    <p
      role="status"
      className="mx-auto mt-8 max-w-md rounded-lg border border-emerald bg-white px-5 py-4 text-sm font-medium text-navy"
    >
      {status.kind === "success" && status.alreadySubscribed
        ? "You are already on the list — please check your inbox to confirm your subscription."
        : "Thank you — you are on the list. Watch your inbox for a confirmation email."}
    </p>
  );

  if (variant === "blueprint") {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-sage bg-ivory px-6 py-8 text-center sm:px-10">
        <h2
          id="blueprint-newsletter-heading"
          className="font-display text-2xl font-extrabold leading-tight text-navy"
        >
          Be first to know when the Footprint Report launches.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate">
          Leave your email and we will let you know when the downloadable
          Footprint Report is ready. The report is not available yet — this
          only puts you on the list to hear about it.
        </p>
        {status.kind === "success" ? (
          successNote
        ) : (
          <>
            {form}
            {status.kind === "error" && (
              <p role="alert" className="mt-4 text-sm font-medium text-navy">
                {status.message}
              </p>
            )}
            {status.kind === "coming-soon" && (
              <p role="status" className="mt-4 text-sm font-medium text-navy">
                The newsletter is coming soon — please check back.
              </p>
            )}
          </>
        )}
      </div>
    );
  }

  if (variant === "article") {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-sage bg-ivory px-6 py-8 text-center sm:px-10">
        <h2
          id="article-newsletter-heading"
          className="font-display text-2xl font-extrabold leading-tight text-navy"
        >
          Get one email a week.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate">
          Practical wealth insights and educational perspectives. No noise,
          no hype. Unsubscribe anytime.
        </p>
        {status.kind === "success" ? (
          successNote
        ) : (
          <>
            {form}
            {status.kind === "error" && (
              <p role="alert" className="mt-4 text-sm font-medium text-navy">
                {status.message}
              </p>
            )}
            {status.kind === "coming-soon" && (
              <p role="status" className="mt-4 text-sm font-medium text-navy">
                The newsletter is coming soon — please check back.
              </p>
            )}
          </>
        )}
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-ivory">
          Get one email a week.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ivory/80">
          Practical wealth insights and educational perspectives. No noise,
          no hype. Unsubscribe anytime.
        </p>
        {status.kind === "success" ? (
          successNote
        ) : (
          <>
            {form}
            {status.kind === "error" && (
              <p role="alert" className="mt-4 text-sm font-medium text-ivory">
                {status.message}
              </p>
            )}
            {status.kind === "coming-soon" && (
              <p role="status" className="mt-4 text-sm font-medium text-ivory">
                The newsletter is coming soon — please check back.
              </p>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <section aria-labelledby="newsletter-heading" className="bg-sage/40">
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <h2
          id="newsletter-heading"
          className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          Make Smarter Money Decisions. Discover More Freedom.
        </h2>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-slate">
          Get practical wealth insights, financial independence ideas and
          updates from MyMoneyDecoder.
        </p>

        {status.kind === "success" ? (
          successNote
        ) : (
          <>
            {form}
            {status.kind === "error" && (
              <p role="alert" className="mt-4 text-sm font-medium text-navy">
                {status.message}
              </p>
            )}
            {status.kind === "coming-soon" && (
              <p role="status" className="mt-4 text-sm font-medium text-navy">
                The newsletter is coming soon — please check back.
              </p>
            )}
          </>
        )}
        <p className="mt-4 text-xs text-slate/70">
          One email a week. Unsubscribe anytime.
        </p>
      </div>
    </section>
  );
}
