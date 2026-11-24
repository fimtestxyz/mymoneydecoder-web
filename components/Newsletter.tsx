"use client";

import { useState } from "react";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success"; alreadySubscribed: boolean }
  | { kind: "error"; message: string }
  | { kind: "coming-soon" };

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        comingSoon?: boolean;
        alreadySubscribed?: boolean;
      } | null;
      if (res.status === 503 || data?.comingSoon) {
        setStatus({ kind: "coming-soon" });
      } else if (res.ok) {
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

  return (
    <section aria-labelledby="newsletter-heading" className="bg-sage/40">
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <h2
          id="newsletter-heading"
          className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          Make smarter money decisions. Build a freer future.
        </h2>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-slate">
          Practical wealth insights and educational perspectives, once a week.
          No noise, no hype.
        </p>

        {status.kind === "success" ? (
          <p
            role="status"
            className="mx-auto mt-8 max-w-md rounded-lg border border-emerald bg-white px-5 py-4 text-sm font-medium text-navy"
          >
            {status.alreadySubscribed
              ? "You are already on the list — welcome back."
              : "Thank you — you are on the list. Watch your inbox."}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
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
              disabled={status.kind === "loading"}
              className="rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85 disabled:opacity-60"
            >
              {status.kind === "loading"
                ? "Joining…"
                : "Join the MyMoneyDecoder Newsletter"}
            </button>
          </form>
        )}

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
        <p className="mt-4 text-xs text-slate/70">
          One email a week. Unsubscribe anytime.
        </p>
      </div>
    </section>
  );
}
