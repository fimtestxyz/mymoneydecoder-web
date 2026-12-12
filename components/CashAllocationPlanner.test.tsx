// @vitest-environment jsdom

/**
 * CashAllocationPlanner — interaction regressions.
 *
 * The reported bug: clearing a percentage field to type a new value
 * instantly zeroed that category (Number("") === 0), so amounts,
 * bar and summary all jumped before the user typed anything. Also
 * covered: blur restoring the committed value, the over-100%
 * summary, and reset.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import CashAllocationPlanner from "./CashAllocationPlanner";

function savingsField(): HTMLInputElement {
  // Slider and number field share the aria-label; the number field
  // is the one with type=number.
  const fields = screen.getAllByLabelText("Instant-access savings (incl. digital banks) percentage");
  const number = fields.find(
    (f) => (f as HTMLInputElement).type === "number",
  ) as HTMLInputElement;
  return number;
}

afterEach(() => cleanup());

describe("CashAllocationPlanner percentage editing", () => {
  it("shows default outcome", () => {
    render(<CashAllocationPlanner />);
    expect(screen.getByText(/S\$10,720/)).toBeTruthy();
    expect(screen.getByText(/2.14% blended assumed return/)).toBeTruthy();
    expect(screen.getByText(/Rate gap check/)).toBeTruthy();
  });
  it("clearing a field does not zero the category mid-edit", () => {
    render(<CashAllocationPlanner />);
    const field = savingsField();
    expect(field.value).toBe("20");
    fireEvent.change(field, { target: { value: "" } });
    // Amount and completeness must be untouched while editing.
    expect(screen.getByText(/adds up to 100%/)).toBeTruthy();
    expect(screen.getAllByText("S$100,000").length).toBeGreaterThan(0);
  });

  it("typing a new value commits it; blur restores text to match", () => {
    render(<CashAllocationPlanner />);
    const field = savingsField();
    fireEvent.change(field, { target: { value: "" } });
    fireEvent.change(field, { target: { value: "25" } });
    expect(screen.getByText(/5 points over 100%/)).toBeTruthy();
    fireEvent.change(field, { target: { value: "" } });
    fireEvent.blur(field);
    expect(field.value).toBe("25");
  });

  it("over-100% summary names the excess dollars, not 'unallocated'", () => {
    render(<CashAllocationPlanner />);
    fireEvent.change(savingsField(), { target: { value: "40" } });
    expect(screen.getByText(/20 points over 100%/)).toBeTruthy();
    expect(screen.getByText(/allocated S\$100,000 more/)).toBeTruthy();
    expect(screen.queryByText(/still unallocated/)).toBeNull();
  });

  it("reset restores defaults", () => {
    render(<CashAllocationPlanner />);
    fireEvent.change(savingsField(), { target: { value: "40" } });
    fireEvent.click(screen.getByRole("button", { name: /Reset/ }));
    expect(savingsField().value).toBe("20");
    expect(screen.getByText(/adds up to 100%/)).toBeTruthy();
  });
});
