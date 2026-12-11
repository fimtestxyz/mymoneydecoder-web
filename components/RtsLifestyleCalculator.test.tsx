// @vitest-environment jsdom

/**
 * RtsLifestyleCalculator — preset maths.
 * Family: S$3,100 vs S$850 + S$264 commute = keep S$1,986/month.
 * Solo: S$800 vs S$615 + S$264 = S$79/month extra (never floored).
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import RtsLifestyleCalculator from "./RtsLifestyleCalculator";

afterEach(() => cleanup());

describe("RtsLifestyleCalculator", () => {
  it("family preset keeps S$1,986 a month", () => {
    render(<RtsLifestyleCalculator />);
    expect(screen.getByText(/S\$1,986/)).toBeTruthy();
    expect(screen.getByText(/S\$23,832 a year/)).toBeTruthy();
    expect(screen.getByText(/S\$595,800/)).toBeTruthy();
  });

  it("solo preset honestly goes negative", () => {
    render(<RtsLifestyleCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Solo renter" }));
    expect(screen.getByText(/It costs you extra/)).toBeTruthy();
    expect(screen.getByText(/S\$79/)).toBeTruthy();
    expect(screen.getByText(/S\$23,700/)).toBeTruthy();
  });
});
