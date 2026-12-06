"use client";

import { useId, useRef, useState } from "react";

/**
 * Tooltip — the shared plain-language explainer for calculator inputs
 * (2.0 spec §6E: clear input descriptions, tooltips).
 *
 * One pattern for every calculator, so a term is explained the same
 * way wherever it appears. The trigger is a real button labelled with
 * the term it explains, so it works by keyboard and touch as well as
 * hover. It opens on hover; a click while hovering pins it open (a
 * further click while still hovering closes it again), and it closes
 * when the pointer leaves (unless pinned), on Escape, or when focus
 * leaves. Keyboard users never hover, so Enter keeps its plain toggle.
 *
 * Hover and click share one open state, so they must not fight each
 * other: a real mouse click's pointer moves over the trigger first,
 * which opens the popup — if the click then toggled it, the popup
 * would shut again and a first click could never leave it open (the
 * 2026-12-06 bug; removing the focus-open handler did not fix it,
 * because focus was never the trigger for mouse users). The click
 * handler therefore only toggles when the popup was NOT opened by
 * hover; when it was, the first click pins it open instead. Focus
 * alone does not open it, for the same reason. The explanation is
 * linked with aria-describedby, so a screen reader announces it with
 * the trigger. Closed by default, so the explanation never clutters
 * the page until the visitor asks for it. No dependency, no new
 * colour — token classes only.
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
  // Whether the pointer is over the trigger; hover opens the popup.
  const hoverOpen = useRef(false);
  // Whether a click while hovering pinned the popup open.
  const pinned = useRef(false);

  const handleMouseEnter = () => {
    hoverOpen.current = true;
    setOpen(true);
  };

  const handleMouseLeave = () => {
    hoverOpen.current = false;
    if (!pinned.current) setOpen(false);
  };

  const handleClick = () => {
    if (hoverOpen.current) {
      // The popup is already open from the hover that preceded this
      // click: toggling here would shut it again. Pin it open on the
      // first click while hovering; a further click while still
      // hovering unpins (closes) it.
      pinned.current = !pinned.current;
      setOpen(pinned.current);
    } else {
      // No hover involved (keyboard Enter, touch without hover):
      // plain toggle.
      setOpen((wasOpen) => !wasOpen);
    }
  };

  const handleBlur = () => {
    pinned.current = false;
    setOpen(false);
  };

  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onBlur={handleBlur}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            pinned.current = false;
            setOpen(false);
          }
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
