// @vitest-environment jsdom

/**
 * CashRateComparison — IG carousel rendering + share fallback.
 *
 * Headless jsdom has no native share sheet and no canvas encoder,
 * so these tests stub the canvas blob + object URL and verify the
 * fallback paths: Share with no file-share support downloads all
 * ten slide PNGs, Download slides downloads ten, and Copy link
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
import CashRateComparison, {
  drawCashRateSlideImage,
} from "./CashRateComparison";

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
  it("renders ten IG slides with dots, controls and share actions", () => {
    const { container } = render(<CashRateComparison />);
    expect(
      container.querySelectorAll('[aria-roledescription="slide"]'),
    ).toHaveLength(10);
    expect(screen.getByText(/S\$500,000/)).toBeTruthy();
    expect(screen.getAllByText("OCBC 360")).toHaveLength(2);
    expect(screen.getAllByText("2.75% EIR")).toHaveLength(2);
    expect(screen.getAllByText(/Checked 10 Dec 2026/).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("tab")).toHaveLength(10);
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

  it("every slide carries its in-slide brand footer and counter", () => {
    const { container } = render(<CashRateComparison />);
    const slides = container.querySelectorAll(
      '[aria-roledescription="slide"]',
    );
    slides.forEach((slide, i) => {
      expect(slide.textContent).toContain("my money decoder");
      expect(slide.textContent).toContain(`${i + 1} / 10`);
    });
    // Slide 8 (cash management) keeps its full rate detail.
    expect(slides[7].textContent).toContain("Chocolate Finance");
    expect(slides[7].textContent).toContain("top-up support on first S$150k");
  });

  it("splits the two densest groups across continued slides, in order", () => {
    const { container } = render(<CashRateComparison />);
    const slides = container.querySelectorAll(
      '[aria-roledescription="slide"]',
    );
    // instant-access: slide 2 (rows 1–5) then slide 3 (rows 6–9, continued).
    expect(slides[1].textContent).toContain("OCBC 360");
    expect(slides[1].textContent).not.toContain("HSBC Everyday Global");
    expect(slides[1].textContent).not.toContain("(continued)");
    expect(slides[2].textContent).toContain("HSBC Everyday Global");
    expect(slides[2].textContent).toContain("Maybank SaveUp");
    expect(slides[2].textContent).not.toContain("OCBC 360");
    expect(slides[2].textContent).toContain("(continued)");
    expect(slides[2].getAttribute("aria-label")).toContain(
      "Slide 3 of 10: Big-bank savings — conditional bonus rates (continued)",
    );
    // digital-banks: slide 4 (rows 1–4) then slide 5 (rows 5–8, continued).
    expect(slides[3].textContent).toContain("GXS Saving Pockets");
    expect(slides[3].textContent).not.toContain("Citi MaxiGain");
    expect(slides[3].textContent).not.toContain("(continued)");
    expect(slides[4].textContent).toContain("Citi MaxiGain");
    expect(slides[4].textContent).toContain("Standard Chartered e$aver");
    expect(slides[4].textContent).not.toContain("GXS Saving Pockets");
    expect(slides[4].textContent).toContain("(continued)");
    expect(slides[4].getAttribute("aria-label")).toContain(
      "Slide 5 of 10: Digital banks & fresh-funds promos — no salary, no spend (continued)",
    );
  });

  it("exported slide 8 is 1080×1350 and draws its footer counter", () => {
    stubCanvasAndDownload();
    const canvas = drawCashRateSlideImage(7);
    expect(canvas.width).toBe(1080);
    expect(canvas.height).toBe(1350);
    const ctx = (
      HTMLCanvasElement.prototype.getContext as ReturnType<typeof vi.fn>
    ).mock.results[0].value as { fillText: ReturnType<typeof vi.fn> };
    const drawn = ctx.fillText.mock.calls.map((c) => String(c[0]));
    expect(drawn).toContain("8 / 10");
    expect(drawn.some((t) => t.includes("my money"))).toBe(true);
  });

  it("exported continued slide 3 draws its (continued) eyebrow and counter", () => {
    stubCanvasAndDownload();
    const canvas = drawCashRateSlideImage(2);
    expect(canvas.width).toBe(1080);
    expect(canvas.height).toBe(1350);
    const ctx = (
      HTMLCanvasElement.prototype.getContext as ReturnType<typeof vi.fn>
    ).mock.results[0].value as { fillText: ReturnType<typeof vi.fn> };
    const drawn = ctx.fillText.mock.calls.map((c) => String(c[0]));
    expect(drawn).toContain("3 / 10");
    expect(drawn.some((t) => t.includes("(CONTINUED)"))).toBe(true);
  });

  it("Share falls back to downloading all ten slides when unsupported", async () => {
    const { createObjectURL } = stubCanvasAndDownload();
    render(<CashRateComparison />);
    fireEvent.click(
      screen.getByRole("button", { name: "Share" }),
    );
    await waitFor(
      () =>
        expect(screen.getByText(/10 slides were downloaded instead/)).toBeTruthy(),
      { timeout: 9000 },
    );
    expect(createObjectURL).toHaveBeenCalledTimes(10);
  }, 10000);

  it("Download slides downloads ten 1080×1350 PNGs", async () => {
    const { createObjectURL } = stubCanvasAndDownload();
    render(<CashRateComparison />);
    fireEvent.click(screen.getByRole("button", { name: "Download slides" }));
    await waitFor(
      () =>
        expect(
          screen.getByText(/10 slides downloaded \(1080×1350 PNG each\)/),
        ).toBeTruthy(),
      { timeout: 9000 },
    );
    expect(createObjectURL).toHaveBeenCalledTimes(10);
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
