"use client";

import { useEffect, useId, useRef, useState } from "react";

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
 *
 * The popup never runs past the viewport edge: it is 256px wide
 * (w-64) and absolutely positioned at the trigger's left edge, so
 * for a trigger near the right edge — e.g. a right-column field on
 * a 375px iPhone — it would extend ~130px past the screen and,
 * with nothing containing horizontal overflow, shift the whole page
 * sideways (the 2026-12-07 iOS bug). On open, the popup is shifted
 * so it stays inside the viewport with 16px margins. The width is
 * known (w-64, capped by max-w-[calc(100vw-2rem)]), so the shift is
 * computable from the trigger rect alone, before the popup renders
 * — no measurement flash. The shift is re-computed on resize while
 * the popup is open (e.g. rotating the phone with a tooltip showing).
 */

const POPUP_WIDTH = 256; // w-64
const VIEWPORT_MARGIN = 16;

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
  const [shift, setShift] = useState(0);
  const tooltipId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  // Whether the pointer is over the trigger; hover opens the popup.
  const hoverOpen = useRef(false);
  // Whether a click while hovering pinned the popup open.
  const pinned = useRef(false);

  const computeShift = (): number => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === "undefined") return 0;
    const vw = window.innerWidth;
    const width = Math.min(POPUP_WIDTH, vw - VIEWPORT_MARGIN * 2);
    const left = trigger.getBoundingClientRect().left;
    const minLeft = VIEWPORT_MARGIN;
    const maxLeft = Math.max(minLeft, vw - VIEWPORT_MARGIN - width);
    const desiredLeft = Math.min(Math.max(left, minLeft), maxLeft);
    return desiredLeft - left;
  };

  const openPopup = () => {
    setShift(computeShift());
    setOpen(true);
  };

  const handleMouseEnter = () => {
    hoverOpen.current = true;
    openPopup();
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
    } else if (!open) {
      // No hover involved (keyboard Enter, touch without hover):
      // plain toggle, opening with the viewport clamp applied.
      openPopup();
    } else {
      setOpen(false);
    }
  };

  const handleBlur = () => {
    pinned.current = false;
    setOpen(false);
  };

  // Re-clamp if the viewport changes size while the popup is open.
  useEffect(() => {
    if (!open) return;
    const onResize = () => setShift(computeShift());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // computeShift only reads a ref and window; re-running on `open`
    // alone is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  return (
    <span ref={triggerRef} className="relative inline-block">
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
        className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-emerald align-middle font-display text-xs font-extrabold text-emerald-dark hover:bg-emerald-dark hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald"
      >
        <span aria-hidden="true">?</span>
        <span className="sr-only">What is {term}?</span>
      </button>
      {open && (
        <span
          role="tooltip"
          id={tooltipId}
          style={{ transform: `translateX(${shift}px)` }}
          className="absolute left-0 top-full z-10 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-sage bg-white px-4 py-3 text-left text-sm font-normal leading-relaxed text-slate shadow-lg"
        >
          {children}
        </span>
      )}
    </span>
  );
}
