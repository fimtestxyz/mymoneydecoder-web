// @vitest-environment jsdom

/**
 * RtsLifestyleCalculator — preset maths.
 * Family: S$3,100 vs S$850 + ~S$259 commute = keep ~S$1,991/month.
 * Solo: S$800 vs S$617 + ~S$259 = ~S$76/month extra (never floored).
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import RtsLifestyleCalculator from "./RtsLifestyleCalculator";

afterEach(() => cleanup());

describe("RtsLifestyleCalculator", () => {
  it("family preset keeps S$1,991 a month", () => {
    render(<RtsLifestyleCalculator />);
    expect(screen.getByText(/S\$1,991/)).toBeTruthy();
    expect(screen.getByText(/S\$23,887 a year/)).toBeTruthy();
    expect(screen.getByText(/S\$597,186/)).toBeTruthy();
  });

  it("solo preset honestly goes negative", () => {
    render(<RtsLifestyleCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Solo renter" }));
    expect(screen.getByText(/It costs you extra/)).toBeTruthy();
    expect(screen.getByText(/S\$76/)).toBeTruthy();
    expect(screen.getByText(/S\$22,914/)).toBeTruthy();
  });
});
