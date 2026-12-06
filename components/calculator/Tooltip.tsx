"use client";

import { useId, useState } from "react";

/**
 * Tooltip — the shared plain-language explainer for calculator inputs
 * (2.0 spec §6E: clear input descriptions, tooltips).
 *
 * One pattern for every calculator, so a term is explained the same
 * way wherever it appears. The trigger is a real button labelled with
 * the term it explains, so it works by keyboard and touch as well as
 * hover: it opens on hover, toggles on tap/click, and closes on
 * Escape or when focus leaves. Focus alone does not open it — opening
 * on focus fought the click toggle (a real click focuses first, then
 * toggles the just-opened popup shut), so a first click could never
 * leave the popup open. The explanation is linked with
 * aria-describedby, so a screen reader announces it with the trigger.
 * Closed by default, so the explanation never clutters the page until
 * the visitor asks for it. No dependency, no new colour — token
 * classes only.
 */

export default function Tooltip({
  term,
  children,
}: {
  /** The term being explained; also the trigger button label. */
  term: string;
  /** The plain-language explanation. */
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-emerald align-middle font-display text-xs font-extrabold text-emerald hover:bg-emerald hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald"
      >
        <span aria-hidden="true">?</span>
        <span className="sr-only">What is {term}?</span>
      </button>
      {open && (
        <span
          role="tooltip"
          id={tooltipId}
          className="absolute left-0 top-full z-10 mt-2 w-64 rounded-xl border border-sage bg-white px-4 py-3 text-left text-sm font-normal leading-relaxed text-slate shadow-lg"
        >
          {children}
        </span>
      )}
    </span>
  );
}
