// @vitest-environment jsdom

/**
 * Group C results panels — lever, what-if and next actions render
 * on each calculator, what-if controls update the scenario headline
 * live without moving the base verdict, and reset restores the
 * scenario default.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import RtsLifestyleCalculator from "./RtsLifestyleCalculator";
import SrsCalculator from "./SrsCalculator";
import CashAllocationPlanner from "./CashAllocationPlanner";

afterEach(() => cleanup());

describe("RTS results insights", () => {
  it("shows the second-commuter lever and break-even fare", () => {
    render(<RtsLifestyleCalculator />);
    expect(screen.getByText(/A second commuter swings the month by S\$264/)).toBeTruthy();
    expect(screen.getByText(/S\$51\.14 one way/)).toBeTruthy();
    expect(screen.getByText(/far above the S\$5–S\$7 ministerial estimate/)).toBeTruthy();
  });

  it("what-if defaults to the S$7 fare stress test and updates live", () => {
    render(<RtsLifestyleCalculator />);
    // Fare S$7: commute S$308, keep S$1,942 — base verdict untouched.
    expect(screen.getByText(/Keep S\$1,942\/month/)).toBeTruthy();
    expect(screen.getByText(/S\$1,986/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Commuters in the household"), {
      target: { value: "2" },
    });
    expect(screen.getByText(/Keep S\$1,634\/month/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Back to fare at/ }));
    expect(screen.getByText(/Keep S\$1,942\/month/)).toBeTruthy();
  });

  it("stepper buttons are keyboard-operable controls with labels", () => {
    render(<RtsLifestyleCalculator />);
    fireEvent.click(
      screen.getByRole("button", { name: "Increase Commuters in the household" }),
    );
    expect(screen.getByText(/Keep S\$1,634\/month/)).toBeTruthy();
  });

  it("next actions are ranked, at most three, with verified links", () => {
    render(<RtsLifestyleCalculator />);
    const links = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(links).toEqual([
      "/tools/freedom-calculator",
      "/articles/how-much-wealth-retire-singapore",
      "/articles/emergency-fund-size-singapore",
    ]);
  });
});

describe("SRS results insights", () => {
  it("shows the timing lever with qualifiers at default inputs", () => {
    render(<SrsCalculator />);
    expect(screen.getByText(/Timing is the lever/)).toBeTruthy();
    expect(screen.getAllByText(/illustrative 5% a year/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/not tax advice/).length).toBeGreaterThan(0);
  });

  it("what-if updates the scenario saving without moving the verdict", () => {
    render(<SrsCalculator />);
    // Scenario S$10,000 at chargeable S$90,000 saves S$1,150;
    // base S$15,300 saves S$1,521.
    expect(screen.getByText(/S\$1,150 estimated tax saving/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Scenario contribution"), {
      target: { value: "15300" },
    });
    expect(screen.getByText(/S\$1,521 estimated tax saving/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Back to your numbers/ }));
    expect(screen.getByText(/S\$1,521 estimated tax saving/)).toBeTruthy();
  });

  it("next actions link to the bridge and education, no products", () => {
    render(<SrsCalculator />);
    const links = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(links).toEqual([
      "/tools/fire",
      "/tools/net-worth",
      "/articles/multi-asset-portfolio-construction",
    ]);
  });
});

describe("cash results insights", () => {
  it("shows the idle-cash drag lever with rate qualifiers", () => {
    render(<CashAllocationPlanner />);
    expect(screen.getByText(/drags by about S\$820\/yr/)).toBeTruthy();
    expect(screen.getAllByText(/caps and conditions apply/).length).toBeGreaterThan(0);
  });

  it("what-if defaults to a 10-point shift and clears back to the split", () => {
    render(<CashAllocationPlanner />);
    expect(screen.getByText(/S\$11,130\/yr estimated/)).toBeTruthy();
    expect(screen.getByText(/\+S\$410\/yr vs your split/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear scenario" }));
    expect(screen.getByText(/S\$10,720\/yr estimated/)).toBeTruthy();
  });

  it("rate what-if shows the downside of a 1-point fall", () => {
    render(<CashAllocationPlanner />);
    fireEvent.click(screen.getByRole("button", { name: "Clear scenario" }));
    fireEvent.change(screen.getByLabelText("All assumed cash rates move by"), {
      target: { value: "-1" },
    });
    expect(screen.getByText(/S\$6,220\/yr estimated/)).toBeTruthy();
  });

  it("next actions are ranked with verified links", () => {
    render(<CashAllocationPlanner />);
    const links = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(links).toEqual([
      "/articles/emergency-fund-size-singapore",
      "/tools/net-worth",
      "/tools/passive-income",
    ]);
  });
});
