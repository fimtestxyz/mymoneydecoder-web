"use client";

import { useEffect, useRef, useState } from "react";
import {
  trackArticleCommentStart,
  trackArticleCommentSubmit,
  trackFormSubmit,
} from "@/lib/analytics";
import { buttonClasses } from "@/lib/button-classes";

type ApprovedComment = {
  id: string;
  name: string;
  text: string;
  createdAt: string;
};

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success" }
  | { kind: "error"; message: string }
  | { kind: "coming-soon" };

/**
 * Reader discussion (Specification §6A).
 *
 * No account is required. Comments are submitted for moderation and
 * only appear here once approved — nothing a reader writes is
 * published immediately. Email is optional and never displayed.
 *
 * The form posts to /api/comments, which stores submissions in a
 * Vercel Blob moderation queue. When the queue is not configured the
 * API returns 503 and this section says so plainly, exactly like the
 * newsletter's "coming soon" state — it never pretends a comment
 * was received.
 */
export default function ArticleDiscussion({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const [comments, setComments] = useState<ApprovedComment[]>([]);
  const [commentsState, setCommentsState] = useState<"loading" | "ready">(
    "loading",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [reported, setReported] = useState<Set<string>>(new Set());
  const startedFired = useRef(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/comments?slug=${encodeURIComponent(slug)}`)
      .then((res) => res.json().catch(() => null))
      .then((data) => {
        if (cancelled) return;
        const list = (data as { comments?: unknown } | null)?.comments;
        if (Array.isArray(list)) {
          setComments(
            list.filter(
              (c): c is ApprovedComment =>
                !!c &&
                typeof c === "object" &&
                typeof (c as ApprovedComment).id === "string" &&
                typeof (c as ApprovedComment).name === "string" &&
                typeof (c as ApprovedComment).text === "string" &&
                typeof (c as ApprovedComment).createdAt === "string",
            ),
          );
        }
        setCommentsState("ready");
      })
      .catch(() => {
        if (!cancelled) setCommentsState("ready");
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  function onFirstFocus() {
    if (startedFired.current) return;
    startedFired.current = true;
    trackArticleCommentStart({ article_slug: slug, article_title: title });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent) return;
    setStatus({ kind: "loading" });
    try {
      const form = event.currentTarget;
      const formData = new FormData(form);
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name,
          email: email.trim() === "" ? undefined : email.trim(),
          text,
          consent: true,
          // Honeypot — a real reader never fills this; a bot usually does.
          website: String(formData.get("website") ?? ""),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        comingSoon?: boolean;
      } | null;
      if (res.status === 503 || data?.comingSoon) {
        setStatus({ kind: "coming-soon" });
      } else if (res.status === 201) {
        trackArticleCommentSubmit({
          article_slug: slug,
          article_title: title,
        });
        // GA4 standard form_submit alongside the article-specific event.
        trackFormSubmit({
          form_id: "article-comment",
          article_slug: slug,
          article_title: title,
        });
        setName("");
        setEmail("");
        setText("");
        setConsent(false);
        setStatus({ kind: "success" });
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

  async function handleReport(commentId: string) {
    if (reported.has(commentId)) return;
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "report",
          slug,
          commentId,
          reason: "Reported by a reader from the article page.",
        }),
      });
      if (res.ok || res.status === 503) {
        setReported(new Set(reported).add(commentId));
      }
    } catch {
      // Reporting is best-effort; a failed report never breaks reading.
    }
  }

  const canSubmit =
    consent && name.trim().length >= 2 && text.trim().length >= 10;

  return (
    <section
      aria-labelledby="discussion-heading"
      className="mt-14 rounded-card border border-sage bg-white px-6 py-8 sm:px-8"
    >
      <h2
        id="discussion-heading"
        className="font-display text-2xl font-extrabold text-navy"
      >
        Have you experienced this too?
      </h2>
      <p className="mt-3 leading-relaxed text-slate">
        Leaving a salaried job can change how banks, financial
        institutions and even we ourselves perceive financial security.
        Share your experience or perspective. Your insights may help
        others preparing for financial independence. Comments are reviewed
        before they appear — please do not post account numbers,
        identification numbers, or other sensitive personal or financial
        details.
      </p>

      {commentsState === "ready" && comments.length > 0 && (
        <ul className="mt-8 space-y-6">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="border-t border-sage pt-5 first:border-t-0 first:pt-0"
            >
              <p className="text-sm font-bold text-navy">
                {comment.name}
                <span className="ml-2 font-normal text-slate/80">
                  {new Date(comment.createdAt).toLocaleDateString("en-SG", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "Asia/Singapore",
                  })}
                </span>
              </p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate">
                {comment.text}
              </p>
              <button
                type="button"
                onClick={() => handleReport(comment.id)}
                disabled={reported.has(comment.id)}
                className="mt-2 text-xs font-semibold text-slate/80 underline-offset-2 hover:text-navy hover:underline disabled:no-underline disabled:opacity-60"
              >
                {reported.has(comment.id) ? "Reported — thank you" : "Report this comment"}
              </button>
            </li>
          ))}
        </ul>
      )}
      {commentsState === "ready" && comments.length === 0 && (
        <p className="mt-8 text-sm leading-relaxed text-slate/80">
          No comments yet — yours could be the first.
        </p>
      )}

      {status.kind === "success" ? (
        <p
          role="status"
          className="mt-8 rounded-lg border border-emerald bg-ivory px-5 py-4 text-sm font-medium text-navy"
        >
          Thank you — your comment has been submitted and will appear
          here once it has been reviewed.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="discussion-name"
                className="text-sm font-bold text-navy"
              >
                Name or display name
              </label>
              <input
                id="discussion-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
                onFocus={onFirstFocus}
                placeholder="How should your comment be signed?"
                disabled={status.kind === "loading"}
                className="mt-1.5 w-full rounded-lg border border-sage bg-white px-4 py-3 text-base text-navy placeholder:text-slate/75 focus:border-emerald-dark focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="discussion-email"
                className="text-sm font-bold text-navy"
              >
                Email <span className="font-normal text-slate/80">(optional — never displayed)</span>
              </label>
              <input
                id="discussion-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onFocus={onFirstFocus}
                placeholder="Only if you would like a reply"
                disabled={status.kind === "loading"}
                className="mt-1.5 w-full rounded-lg border border-sage bg-white px-4 py-3 text-base text-navy placeholder:text-slate/75 focus:border-emerald-dark focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4">
            <label
              htmlFor="discussion-text"
              className="text-sm font-bold text-navy"
            >
              Your comment
            </label>
            <textarea
              id="discussion-text"
              name="text"
              required
              minLength={10}
              maxLength={2000}
              rows={5}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onFocus={onFirstFocus}
              placeholder="Share your experience or perspective…"
              disabled={status.kind === "loading"}
              className="mt-1.5 w-full resize-y rounded-lg border border-sage bg-white px-4 py-3 text-base leading-relaxed text-navy placeholder:text-slate/75 focus:border-emerald-dark focus:outline-none"
            />
            <p className="mt-1 text-right text-xs text-slate/80">
              {text.length}/2000
            </p>
          </div>
          {/* Honeypot: hidden from sighted readers and screen readers;
              bots that fill every field are rejected server-side. */}
          <div aria-hidden="true" className="hidden">
            <label htmlFor="discussion-website">Website</label>
            <input
              id="discussion-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <label
            htmlFor="discussion-consent"
            className="mt-4 flex cursor-pointer items-start gap-2 text-left text-xs leading-relaxed text-slate"
          >
            <input
              id="discussion-consent"
              name="consent"
              type="checkbox"
              required
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              disabled={status.kind === "loading"}
              className="mt-0.5 shrink-0 accent-emerald"
            />
            <span>
              I understand my name and comment will be published here once
              reviewed, and that MyMoneyDecoder may decline or edit a
              comment that breaks the guidelines below. My email (if given)
              is stored privately, used only if a reply is needed, and never
              displayed, sold or shared. I can ask for my comment to be
              removed at any time by emailing mymoneydecoder@gmail.com.
            </span>
          </label>
          <button
            type="submit"
            disabled={status.kind === "loading" || !canSubmit}
            className={buttonClasses({ variant: "primary", size: "md", className: "mt-5" })}
          >
            {status.kind === "loading"
              ? "Submitting…"
              : "Submit for review"}
          </button>
          {status.kind === "error" && (
            <p role="alert" className="mt-4 text-sm font-medium text-navy">
              {status.message}
            </p>
          )}
          {status.kind === "coming-soon" && (
            <p role="status" className="mt-4 text-sm font-medium text-navy">
              Comments are not open yet — the moderation queue is being
              set up. Please check back soon.
            </p>
          )}
        </form>
      )}

      <details className="mt-8 border-t border-sage pt-5 text-sm leading-relaxed text-slate/80">
        <summary className="cursor-pointer font-bold text-navy">
          Community guidelines &amp; privacy
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>Be respectful. Disagreement is welcome; personal attacks are not.</li>
          <li>Share your own experience. Do not post account numbers, identification numbers, or other sensitive personal or financial details — yours or anyone else&apos;s. If a comment contains them, we will decline it or remove those details before publishing.</li>
          <li>No promotions, links to commercial offers, or financial advice for others.</li>
          <li>Comments are moderated before publication — nothing appears immediately. We may edit for clarity or decline comments that break these guidelines.</li>
          <li>Your email, if you give one, is stored privately with your submission and used only if a reply is needed. It is never displayed, sold or shared, and it is not added to the newsletter list. To have a comment removed, email mymoneydecoder@gmail.com. See our <a href="/legal/privacy" className="content-link">Privacy Policy</a>.</li>
        </ul>
      </details>
    </section>
  );
}
