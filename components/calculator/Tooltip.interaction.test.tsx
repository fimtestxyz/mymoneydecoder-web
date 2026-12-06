// @vitest-environment jsdom

/**
 * Tooltip — interaction test.
 *
 * Regression test for the 2026-12-06 first-click bug: the trigger used to
 * open on focus AND toggle on click, so a real mouse click focused the
 * button (opening the popup) and then toggled it shut again — a first
 * click could never leave the popup open. Focus alone must not open the
 * popup; the click toggle does the opening. Hover, Escape and keyboard
 * Enter are covered too. Runs in jsdom via @testing-library/react (see
 * devDependencies); the existing Tooltip.test.tsx stays SSR-only.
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
  it("opens on first click and closes on second click", () => {
    const trigger = renderTooltip();
    expect(tooltipIsOpen()).toBe(false);

    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(true);
    expect(screen.getByText(/annual retirement spending/)).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(trigger);
    expect(tooltipIsOpen()).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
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
});
