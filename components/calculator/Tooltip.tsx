"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

/**
 * Tooltip — the shared plain-language explainer for calculator inputs
 * (2.0 spec §6E: clear input descriptions, tooltips).
 *
 * One pattern for every calculator, so a term is explained the same
 * way wherever it appears. The trigger is a real button labelled with
 * the term it explains, so it works by keyboard and touch as well as
 * hover. It opens on hover; a click while hovering pins it open (a
 * further click while still hovering closes it again), and it closes
 * when the pointer leaves (unless pinned), on Escape, when focus
 * leaves, or on a tap/click anywhere outside it. Keyboard users
 * never hover, so Enter keeps its plain toggle.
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
 *
 * Mobile touch pass (audit 2026-12-15, Medium 4):
 *
 * - 44px hit area: the button is h-11 w-11 around the same 20px
 *   visual "?". Negative margins (-my-3 -mr-6) cancel the extra
 *   layout size, so label rows keep their exact height and width —
 *   the hit area overlaps the space around the "?" instead of
 *   pushing fields around.
 * - No iOS sticky-hover pin: hover-open only applies on devices
 *   that can really hover ((hover: hover) and (pointer: fine)).
 *   iOS Safari synthesises mouseenter on tap and never sends the
 *   matching mouseleave, which used to leave the popup pinned open
 *   with hoverOpen stuck true; touch now takes the plain click
 *   toggle path, and an outside tap closes it.
 * - Outside-tap close: a document pointerdown outside the trigger
 *   closes and unpins (also covers the pinned desktop case).
 * - Flip up near the viewport bottom: after the popup renders, its
 *   measured height is compared with the space below/above the
 *   trigger (useLayoutEffect, so the flip happens before paint);
 *   when it would not fit below and there is more room above, it
 *   opens above the trigger instead of covering the input and
 *   running off-screen.
 * - pointer-events-none on the popup: the explanation is text only,
 *   so taps pass through it to whatever is underneath — it can no
 *   longer block the input below or the right-column "?" at ~540px.
 */

const POPUP_WIDTH = 256; // w-64
const VIEWPORT_MARGIN = 16;
const POPUP_GAP = 8; // mt-2 / mb-2

// Layout effect on the client (flip before paint), plain effect
// during SSR so prerendering logs no useLayoutEffect warning.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** True only where hover is a real, leave-able state (mouse/trackpad). */
function canHover(): boolean {
  if (typeof window === "undefined") return false;
  // Environments without matchMedia (jsdom tests) keep the desktop
  // hover behaviour the interaction tests simulate.
  if (typeof window.matchMedia !== "function") return true;
  try {
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  } catch {
    return true;
  }
}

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
  const [placement, setPlacement] = useState<"below" | "above">("below");
  const tooltipId = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const popupRef = useRef<HTMLSpanElement>(null);
  // Whether the pointer is over the trigger; hover opens the popup.
  const hoverOpen = useRef(false);
  // Whether a click while hovering pinned the popup open.
  const pinned = useRef(false);

  const computeShift = (): number => {
    const trigger = rootRef.current;
    if (!trigger || typeof window === "undefined") return 0;
    const vw = window.innerWidth;
    const width = Math.min(POPUP_WIDTH, vw - VIEWPORT_MARGIN * 2);
    const left = trigger.getBoundingClientRect().left;
    const minLeft = VIEWPORT_MARGIN;
    const maxLeft = Math.max(minLeft, vw - VIEWPORT_MARGIN - width);
    const desiredLeft = Math.min(Math.max(left, minLeft), maxLeft);
    return desiredLeft - left;
  };

  const closePopup = () => {
    pinned.current = false;
    hoverOpen.current = false;
    setOpen(false);
  };

  const openPopup = () => {
    setShift(computeShift());
    // Start below; the layout effect flips it up before paint when
    // there is not enough room under the trigger.
    setPlacement("below");
    setOpen(true);
  };

  const handleMouseEnter = () => {
    // Touch devices synthesise mouseenter on tap with no matching
    // mouseleave (iOS sticky hover) — never hover-open there; the
    // click that follows toggles instead.
    if (!canHover()) return;
    hoverOpen.current = true;
    openPopup();
  };

  const handleMouseLeave = () => {
    if (!canHover()) return;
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
      // No hover involved (keyboard Enter, touch): plain toggle,
      // opening with the viewport clamp applied.
      openPopup();
    } else {
      closePopup();
    }
  };

  const handleBlur = () => {
    closePopup();
  };

  // Flip up when the popup would run past the viewport bottom and
  // there is more room above the trigger. Runs before paint, so the
  // visitor never sees the below position flash. Also re-clamps the
  // horizontal shift from the trigger's real position.
  useIsomorphicLayoutEffect(() => {
    if (!open) return;
    setShift(computeShift());
    const trigger = rootRef.current;
    const popup = popupRef.current;
    if (!trigger || !popup || typeof window === "undefined") return;
    const rect = trigger.getBoundingClientRect();
    const needed = popup.offsetHeight + POPUP_GAP;
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - VIEWPORT_MARGIN;
    setPlacement(
      needed > spaceBelow && spaceAbove > spaceBelow ? "above" : "below",
    );
    // computeShift only reads a ref and window; re-running on `open`
    // alone is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  // Outside tap/click closes (and unpins); Escape closes even when
  // focus has moved away from the trigger while pinned. Re-clamp on
  // resize (e.g. rotating the phone with a tooltip showing).
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (
        rootRef.current &&
        event.target instanceof Node &&
        !rootRef.current.contains(event.target)
      ) {
        closePopup();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePopup();
    };
    const onResize = () => setShift(computeShift());
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
    // computeShift/closePopup only read refs and set state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  return (
    <span ref={rootRef} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onBlur={handleBlur}
        onKeyDown={(event) => {
          if (event.key === "Escape") closePopup();
        }}
        className="group ml-1 -my-3 -mr-6 inline-flex h-11 w-11 items-center justify-center align-middle focus:outline-none"
      >
        {/* The 20px visual "?" inside the 44px hit area. */}
        <span
          aria-hidden="true"
          className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-emerald font-display text-xs font-extrabold text-emerald-dark group-focus-visible:ring-2 group-focus-visible:ring-emerald [@media(hover:hover)]:group-hover:bg-emerald-dark [@media(hover:hover)]:group-hover:text-ivory"
        >
          ?
        </span>
        <span className="sr-only">What is {term}?</span>
      </button>
      {open && (
        <span
          ref={popupRef}
          role="tooltip"
          id={tooltipId}
          style={{ transform: `translateX(${shift}px)` }}
          className={`pointer-events-none absolute left-0 z-20 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-sage bg-white px-4 py-3 text-left text-sm font-normal leading-relaxed text-slate shadow-lg ${
            placement === "above" ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {children}
        </span>
      )}
    </span>
  );
}
