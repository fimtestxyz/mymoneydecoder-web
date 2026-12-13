"use client";

import { useState } from "react";
import { trackNewsletterSignup } from "@/lib/analytics";
import { buttonClasses } from "@/lib/button-classes";

type Source = "homepage" | "article" | "my-story" | "contact" | "footer" | "blueprint" | "freedom-score";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success"; alreadySubscribed: boolean }
  | { kind: "error"; message: string }
  | { kind: "coming-soon" };

/**
 * Newsletter signup — posts to /api/newsletter (Kit). Three variants:
 * default (the full section used on the homepage only), compact
 * (the footer: same form and behaviour, smaller copy on the navy
 * background), and blueprint (the Footprint page notify-me box: a
 * light card with Footprint Report copy). Exactly one variant renders
 * per page; element ids are suffixed by variant regardless.
 *
 * The blueprint variant takes an optional `onSubmitClick`, fired when
 * the form is submitted — the Footprint page uses it for the
 * `blueprint_interest_click` event (interest in the future report).
 * The blueprint variant joins the SAME Kit list as the newsletter —
 * there is no separate Footprint-only list — and the copy says so
 * plainly, with consent covering both the report launch email and
 * the weekly newsletter. `source: "blueprint"` is recorded as the
 * coarse signup_source label so those subscribers can be told apart.
 * The form never pretends a signup worked: when the Kit keys are not
 * configured the API returns 503 and the "coming soon" note shows.
 */
export default function Newsletter({
  source = "homepage",
  variant = "default",
  onSubmitClick,
}: {
  source?: Source;
  variant?: "default" | "compact" | "blueprint" | "score";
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

  // IDs are suffixed by variant so label associations can never
  // collide if variants ever share a page.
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
          className="flex-1 rounded-full border border-sage bg-white px-5 py-3.5 text-base text-navy placeholder:text-slate/75 focus:border-emerald-dark focus:outline-none"
        />
        <button
          type="submit"
          disabled={status.kind === "loading" || !canSubmit}
          className={buttonClasses({ variant: "primary", size: "lg" })}
        >
          {status.kind === "loading"
            ? "Joining…"
            : "Get the weekly email"}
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
          className="mt-0.5 h-5 w-5 shrink-0 accent-emerald"
        />
        <span>
          {variant === "blueprint" ? (
            <>
              I agree to receive email from MyMoneyDecoder about the
              Footprint Report launch and the weekly newsletter. This form
              joins the same mailing list as the newsletter, so you will
              receive both. You will get a confirmation email first — your
              subscription is only active once you confirm. Unsubscribe
              anytime.
            </>
          ) : (
            <>
              I agree to receive MyMoneyDecoder&apos;s weekly email —
              one money idea a week, plus site updates. You
              will get a confirmation email first — your subscription is
              only active once you confirm. Unsubscribe anytime.
            </>
          )}{" "}
          See the{" "}
          <a
            href="/legal/privacy"
            className="font-medium underline underline-offset-2"
          >
            Privacy Policy
          </a>
          .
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
        ? "You are already on the list — if you have not confirmed yet, please check your inbox for the confirmation email."
        : "Thank you — please check your inbox and click the confirmation link; you are subscribed once you confirm."}
    </p>
  );

  if (variant === "score") {
    // Contextual capture at peak intent (2026-12-13): shown under
    // the Full Freedom Score result, after the result and after
    // the Step 3 CTA — result first, ask second. The copy ties to
    // the score the reader just saw, but no score or figure is
    // sent: the payload is email + coarse source label only, as
    // with every variant. Footer newsletter is suppressed on this
    // page so the ask appears once.
    return (
      <div className="mx-auto max-w-container-reading rounded-card border border-sage bg-ivory px-6 py-8 text-center sm:px-10">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-navy">
          Keep moving your score.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate">
          One Singapore money idea a week, the maths shown, nothing
          to sell you — to move your number closer. Your score and
          figures are never sent with this form; only your email.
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

  if (variant === "blueprint") {
    return (
      <div className="mx-auto max-w-container-reading rounded-card border border-sage bg-ivory px-6 py-8 text-center sm:px-10">
        <h2
          id="blueprint-newsletter-heading"
          className="font-display text-2xl font-extrabold leading-tight text-navy"
        >
          Hear when the Footprint Report launches.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate">
          Leave your email and we will let you know when the downloadable
          Footprint Report is ready. The report is not available yet. This
          form joins the same mailing list as our weekly newsletter, so you
          will receive the newsletter too — unsubscribe anytime.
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
      <div className="mx-auto max-w-container-reading text-center">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-ivory">
          Get one email a week.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ivory/80">
          One Singapore money idea a week, the maths shown, nothing to
          sell you. No product pitches. Unsubscribe anytime.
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
      <div className="mx-auto max-w-container-reading px-4 py-16 text-center sm:px-6 sm:py-section-lg">
        <h2
          id="newsletter-heading"
          className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          One email a week.
        </h2>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-slate">
          One short email each week. One Singapore money idea, in plain
          words, the maths shown — to move your number closer. Nothing
          to sell you: no product pitches, no affiliate links.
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
        <p className="mt-4 text-xs text-slate/80">
          Unsubscribe anytime.
        </p>
      </div>
    </section>
  );
}
