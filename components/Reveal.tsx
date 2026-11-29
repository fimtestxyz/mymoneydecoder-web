"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

// Isomorphic layout effect: RevealGroup adds its hidden state before
// paint, so above-the-fold blocks never flash visible-then-hidden.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function prefersReducedMotion(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Subtle scroll reveal — a gentle fade and rise, once, when the content
 * enters the viewport. Respects prefers-reduced-motion (shows immediately).
 * Only for below-the-fold content: never wrap the hero, which must render
 * immediately.
 *
 * `delay` staggers this reveal behind a sibling (e.g. a heading wipe).
 * `variant="wipe"` swaps the rise for a left-to-right slide
 * (section titles) — same once-only trigger, same reduced-motion rule.
 * It is a transform slide, NOT a clip-path wipe: a fully clipped
 * element never intersects, so IntersectionObserver would never fire
 * and the heading would stay invisible (see globals.css).
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "rise",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: "rise" | "wipe";
}) {
  const ref = useRef<HTMLDivElement>(null);
  // The hidden state is armed only after mount, in a layout effect
  // (before paint), so server-rendered / no-JS output is never stuck
  // invisible: without JS the content is simply visible. Reduced motion
  // never arms the hidden state at all. Once armed, the observer
  // reveals once on intersect and never re-triggers.
  const [armed, setArmed] = useState(false);
  const [visible, setVisible] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    if (typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => setVisible(true));
      return;
    }
    setArmed(true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const base = variant === "wipe" ? "reveal-wipe" : "reveal";
  return (
    <div
      ref={ref}
      style={
        delay > 0
          ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties)
          : undefined
      }
      className={`${armed ? base : ""}${visible ? " is-visible" : ""}${
        className ? ` ${className}` : ""
      }`}
    >
      {children}
    </div>
  );
}

/**
 * RevealGroup — the same reveal system, applied to the direct children
 * of one container (article body blocks). Each block fades and rises
 * once when it enters the viewport, staggered 40ms per block when
 * several enter together; a block that enters alone gets no delay.
 * Never re-triggers on scroll-up. Section titles (h2) get the wipe
 * instead of the rise.
 *
 * Classes are added by JS after mount, so server-rendered / no-JS
 * output stays fully visible. Reduced-motion (or no IntersectionObserver)
 * shows everything immediately.
 */
export function RevealGroup({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const blocks = Array.from(el.children) as HTMLElement[];
    if (blocks.length === 0) return;
    const showAll = () => {
      blocks.forEach((b) => b.classList.add("is-visible"));
    };
    if (prefersReducedMotion()) {
      showAll();
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      showAll();
      return;
    }
    blocks.forEach((b) => {
      b.classList.add(b.tagName === "H2" ? "reveal-wipe" : "reveal");
    });
    const observer = new IntersectionObserver(
      (entries) => {
        const fresh = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement);
        if (fresh.length === 0) return;
        // Document order, so the stagger always runs top to bottom.
        fresh.sort((a, b) => blocks.indexOf(a) - blocks.indexOf(b));
        fresh.forEach((block, i) => {
          block.style.setProperty("--reveal-delay", `${i * 40}ms`);
          block.classList.add("is-visible");
          observer.unobserve(block);
        });
      },
      { threshold: 0.12 },
    );
    blocks.forEach((b) => observer.observe(b));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
