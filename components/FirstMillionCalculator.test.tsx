// @vitest-environment jsdom

/**
 * FirstMillionCalculator — verdict maths on screen.
 * Defaults: age 32, S$20,000 invested, S$3,000/mo, illustrative
 * 5% (not guaranteed) → about 16.9 years, age about 49.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import FirstMillionCalculator from "./FirstMillionCalculator";

afterEach(() => cleanup());

describe("FirstMillionCalculator", () => {
  it("default verdict: years, age, split and lever", () => {
    render(<FirstMillionCalculator />);
    expect(screen.getAllByText(/16\.9 years/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Age 49/)).toBeTruthy();
    expect(screen.getAllByText(/not guaranteed/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/S\$500 a month more/).length).toBeGreaterThan(0);
  });

  it("preset S$5,000/mo arrives sooner", () => {
    render(<FirstMillionCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "S$5,000/mo" }));
    expect(screen.getAllByText(/11\.8 years/).length).toBeGreaterThan(0);
  });

  it("zero monthly and zero return honestly shows no arrival", () => {
    render(<FirstMillionCalculator />);
    fireEvent.change(
      screen.getByLabelText("Kept and invested every month (number)"),
      { target: { value: "0" } },
    );
    fireEvent.change(
      screen.getByLabelText(
        "Illustrative return a year — not guaranteed (number)",
      ),
      { target: { value: "0" } },
    );
    expect(screen.getByText(/No arrival date/)).toBeTruthy();
  });
});
