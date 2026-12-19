"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

/**
 * PrivacyPill — the shared, accurate privacy promise.
 *
 * One pill, one modal, reused wherever a calculator asks for
 * figures (homepage Basic Freedom Check, calculators index,
 * footer). The wording is deliberately precise, not a blanket
 * "anonymous / private" claim:
 * - typed figures stay in the visitor's browser and are never
 *   sent to us or included in analytics;
 * - analytics records usage events, selected categories and
 *   banded results — never exact figures;
 * - accepting analytics cookies ties events to a cookie
 *   identifier; declining sets no analytics cookies, though
 *   Google may still receive limited cookieless signals, and
 *   Vercel Analytics records page views either way.
 * If any of that stops being true, change it here, once.
 */
export default function PrivacyPill({
  variant = "light",
}: {
  variant?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={
          variant === "dark"
            ? "inline-flex min-h-11 items-center gap-2 rounded-full border border-ivory/30 px-4 py-2 text-sm font-semibold text-ivory transition-colors hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            : "inline-flex min-h-11 items-center gap-2 rounded-full border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy shadow-sm transition-colors hover:border-emerald-dark hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark"
        }
      >
        <span aria-hidden="true">🔒</span>
        Your figures stay in your browser
        <span aria-hidden="true" className="underline underline-offset-2">
          How privacy works
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/60 p-4 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-pill-heading"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-white p-6 text-left shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="privacy-pill-heading"
                className="font-display text-2xl font-extrabold leading-tight text-navy"
              >
                Your figures stay in your browser
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close privacy details"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-navy/15 text-navy transition-colors hover:bg-sage/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate">
              <p>
                The figures you type into our calculators stay in
                your browser. They are never sent to us, and they
                are never included in analytics. Some tools keep a
                draft on this device so you can come back to it;
                the homepage Basic Freedom Check keeps entries only
                in its tab, until you close it.
              </p>
              <p>
                Analytics records usage events (such as starting
                and finishing a tool), categories you select (such
                as a funding or lifestyle option) and, for some
                calculators, a banded result — a score band or a
                broad range, never exact figures, your name or
                your email.
              </p>
              <p>
                If you accept analytics cookies, those events are
                tied to a cookie identifier. If you decline, no
                analytics cookies are set, though Google may still
                receive limited cookieless signals — and Vercel
                Analytics records page views either way. We do not
                claim this is fully anonymous, because a cookie
                identifier is not.
              </p>
              <p>
                <Link
                  href="/legal/privacy"
                  className="font-semibold text-emerald-dark underline underline-offset-2 hover:text-navy"
                  onClick={() => setOpen(false)}
                >
                  Read the full Privacy Policy
                </Link>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
