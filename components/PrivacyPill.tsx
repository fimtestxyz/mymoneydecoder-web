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
        Exact figures are not sent to us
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
                Exact figures are not sent to us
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
                The exact figures you type are calculated in your
                browser. They are not sent to MyMoneyDecoder and
                are never included in analytics. Where they are
                kept differs by step:
              </p>
              <ul className="space-y-2">
                <li>
                  <strong className="text-navy">Basic Freedom Check:</strong>{" "}
                  this tab only. Entries clear when you close the
                  tab, unless you choose to continue to Step 2 or 3
                  and carry them forward in your browser.
                </li>
                <li>
                  <strong className="text-navy">Full Freedom Score:</strong>{" "}
                  a draft saves automatically on this device, with
                  no expiry, until you use “Clear my data” in its
                  Privacy section or clear browser storage.
                </li>
                <li>
                  <strong className="text-navy">Freedom Blueprint:</strong>{" "}
                  a draft also saves automatically on this device,
                  with no expiry, until you use “Delete my draft”
                  in the tool or clear browser storage.
                </li>
              </ul>
              <p>
                Analytics is separate. It records usage (such as
                starting, steps and finishing), choices you select
                (such as funding, lifestyle or individual/household
                mode) and banded results where a tool produces one
                — for example a 10-point score band, broad amount
                range or age band. It never records exact typed
                figures, your name or your email. The Basic Check
                sends no result band.
              </p>
              <p>
                If you accept analytics cookies, those events are
                tied to a cookie identifier, so they are
                pseudonymous, not fully anonymous. If you decline,
                no analytics cookies are set, though Google may
                still receive limited cookieless signals — and
                Vercel Analytics records page views either way.
                Your cookie choice is remembered on this device;
                change it via “Cookie settings” in the footer.
              </p>
              <p>
                Downloads, copied text and share images are made on
                your device. Once you save or share one, that file
                or image contains the figures shown in it.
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
