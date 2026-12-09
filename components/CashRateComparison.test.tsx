// @vitest-environment jsdom

/**
 * CashRateComparison — IG carousel rendering + share fallback.
 *
 * Headless jsdom has no native share sheet and no canvas encoder,
 * so these tests stub the canvas blob + object URL and verify the
 * fallback paths: Share with no file-share support downloads all
 * seven slide PNGs, Download slides downloads seven, and Copy link
 * copies the canonical article URL. The real share sheet needs a
 * real device.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import CashRateComparison from "./CashRateComparison";

function stubCanvasAndDownload() {
  const ctxStub = {
    fillRect: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn(() => ({ width: 100 })),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    font: "",
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    ctxStub as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
    (cb) => cb(new Blob(["png"], { type: "image/png" })),
  );
  const createObjectURL = vi.fn(() => "blob:stub");
  URL.createObjectURL = createObjectURL;
  URL.revokeObjectURL = vi.fn();
  const click = vi
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(() => {});
  return { createObjectURL, click };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("CashRateComparison", () => {
  it("renders seven IG slides with dots, controls and share actions", () => {
    const { container } = render(<CashRateComparison />);
    expect(
      container.querySelectorAll('[aria-roledescription="slide"]'),
    ).toHaveLength(7);
    expect(screen.getByText(/S\$500,000/)).toBeTruthy();
    expect(screen.getAllByText("OCBC 360")).toHaveLength(2);
    expect(screen.getAllByText("2.75% EIR")).toHaveLength(2);
    expect(screen.getAllByText(/Checked 10 Dec 2026/).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("tab")).toHaveLength(7);
    expect(
      screen.getByRole("button", { name: "Share" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Download slides" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeTruthy();
    // Accessible table equivalent carries the same rows.
    expect(screen.getByText("Read the comparison as a table")).toBeTruthy();
    expect(screen.getAllByText("HL Bank · 6 months").length).toBe(2);
  });

  it("Share falls back to downloading all seven slides when unsupported", async () => {
    const { createObjectURL } = stubCanvasAndDownload();
    render(<CashRateComparison />);
    fireEvent.click(
      screen.getByRole("button", { name: "Share" }),
    );
    await waitFor(
      () =>
        expect(screen.getByText(/7 slides were downloaded instead/)).toBeTruthy(),
      { timeout: 9000 },
    );
    expect(createObjectURL).toHaveBeenCalledTimes(7);
  }, 10000);

  it("Download slides downloads seven 1080×1350 PNGs", async () => {
    const { createObjectURL } = stubCanvasAndDownload();
    render(<CashRateComparison />);
    fireEvent.click(screen.getByRole("button", { name: "Download slides" }));
    await waitFor(
      () =>
        expect(
          screen.getByText(/7 slides downloaded \(1080×1350 PNG each\)/),
        ).toBeTruthy(),
      { timeout: 9000 },
    );
    expect(createObjectURL).toHaveBeenCalledTimes(7);
  }, 10000);

  it("Copy link copies the canonical article URL", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<CashRateComparison />);
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(screen.getByText("Link copied.")).toBeTruthy());
    expect(writeText).toHaveBeenCalledWith(
      "https://mymoneydecoder.com/articles/how-to-optimise-500k-cash-singapore",
    );
  });
});
