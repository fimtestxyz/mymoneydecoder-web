// @vitest-environment jsdom

/**
 * Tooltip — interaction test.
 *
 * Regression tests for the 2026-12-06 tooltip bugs. The first bug: the
 * trigger opened on focus AND toggled on click, so a real mouse click
 * focused the button (opening the popup) and then toggled it shut —
 * a first click could never leave the popup open. The second, deeper
 * bug: a real mouse click's pointer moves over the trigger first, so
 * hover opens the popup and the click's toggle then shuts it again —
 * removing the focus handler (PR #10's first commit) did not fix
 * that. The tests below therefore simulate the real event sequences a
 * browser produces — hover before click, and click without hover for
 * the keyboard Enter path — because a bare click with no preceding
 * hover passes while real browsers fail. Runs in jsdom via
 * @testing-library/react (see devDependencies); the existing
 * Tooltip.test.tsx stays SSR-only.
 *
 * NOTE: this test has never been executed — local vitest was not run
 * when it was written (see PR #10). Run `npm test` to validate it.
 */
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Tooltip from "./Tooltip";

const EXPLANATION =
  "Your annual retirement spending divided by your withdrawal rate.";

function renderTooltip() {
  render(
    <Tooltip term="Freedom Number">{EXPLANATION}</Tooltip>,
  );
  return screen.getByRole("button", { name: "What is Freedom Number?" });
}

function tooltipIsOpen() {
  return screen.queryByRole("tooltip") !== null;
}

describe("Tooltip interaction", () => {
  it("click while hovering keeps the popup open; a second click without moving closes it", () => {
    const trigger = renderTooltip();
    expect(tooltipIsOpen()).toBe(false);

    // A real mouse click's pointer moves over the trigger first, so
    // hover opens the popup before the click arrives.
    fireEvent.mouseEnter(trigger);
    expect(tooltipIsOpen()).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    // First click while hovering must NOT toggle it shut.
    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/annual retirement spending/)).toBeTruthy();

    // Second click, pointer still over the trigger, closes it.
    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("stays open when the pointer leaves after a click pinned it", () => {
    const trigger = renderTooltip();

    fireEvent.mouseEnter(trigger);
    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(true);

    fireEvent.mouseLeave(trigger);
    expect(tooltipIsOpen()).toBe(true);

    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(tooltipIsOpen()).toBe(false);
  });

  it("click without hovering toggles open and closed", () => {
    const trigger = renderTooltip();

    // No hover involved — the keyboard Enter path, which fires a click
    // on the focused button.
    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(true);

    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(false);
  });

  it("opens on hover and closes when the pointer leaves", () => {
    const trigger = renderTooltip();

    fireEvent.mouseEnter(trigger);
    expect(tooltipIsOpen()).toBe(true);

    fireEvent.mouseLeave(trigger);
    expect(tooltipIsOpen()).toBe(false);
  });

  it("closes on Escape", () => {
    const trigger = renderTooltip();

    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(true);

    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(tooltipIsOpen()).toBe(false);
  });

  it("does not open on focus alone, and keyboard Enter opens it", () => {
    const trigger = renderTooltip();

    // Focus alone must not open the popup: with the old focus handler,
    // focusing opened it and the Enter/click that followed toggled it
    // shut again, so a keyboard user could never open it either.
    fireEvent.focus(trigger);
    expect(tooltipIsOpen()).toBe(false);

    // In a real browser, pressing Enter on a focused button fires a click.
    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(true);
  });

  it("closes on an outside tap/click (mobile audit 2026-12-15)", () => {
    const trigger = renderTooltip();
    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(true);

    fireEvent.pointerDown(document.body);
    expect(tooltipIsOpen()).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("touch: synthesised hover does not pin it open (iOS sticky hover)", () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    try {
      const trigger = renderTooltip();
      // iOS Safari fires mouseenter on tap, with no mouseleave.
      fireEvent.mouseEnter(trigger);
      expect(tooltipIsOpen()).toBe(false);
      // The tap's click toggles it open...
      fireEvent.click(trigger);
      expect(tooltipIsOpen()).toBe(true);
      // ...and a second tap toggles it shut again (not pinned).
      fireEvent.click(trigger);
      expect(tooltipIsOpen()).toBe(false);
    } finally {
      window.matchMedia = original;
    }
  });

  it("trigger is a 44px hit area and the popup lets taps through", () => {
    const trigger = renderTooltip();
    expect(trigger.className).toContain("h-11");
    expect(trigger.className).toContain("w-11");
    fireEvent.click(trigger);
    expect(screen.getByRole("tooltip").className).toContain(
      "pointer-events-none",
    );
  });
});
