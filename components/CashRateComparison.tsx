"use client";

import { useRef, useState } from "react";
import {
  CASH_RATE_GROUPS,
  CASH_RATE_SLIDES,
  CASH_RATES_ARTICLE_URL,
  CASH_RATES_CAVEAT,
  CASH_RATES_CHECKED_LABEL,
  CASH_RATES_SOURCE_LINE,
  IG_SLIDE_HEIGHT,
  IG_SLIDE_WIDTH,
  cashRateSlideFileName,
  type CashRateSlide,
} from "@/lib/cash-rate-comparison";
import { trackShareClick } from "@/lib/analytics";
import { chooseImageShareAction, copyTextToClipboard } from "@/lib/share";
import { TOKENS } from "@/lib/tokens";
import { buttonClasses } from "@/lib/button-classes";

/**
 * CashRateComparison — the dated Singapore cash-rate snapshot as an
 * Instagram-native carousel: ten 4:5 portrait slides (1080×1350
 * export), swipeable in the article, grouped like-for-like by
 * access and term, never ranked across groups.
 *
 * "Share" redraws each slide as a 1080×1350 PNG in the
 * browser (Canvas 2D, no dependencies, nothing uploaded) and shares
 * all ten files via the Web Share API where supported; otherwise
 * the ten PNGs download individually. Download slides and Copy
 * link are the explicit fallbacks. A cancelled share sheet is not
 * an error and fires no analytics.
 *
 * Slide text is real DOM text (crawlable), and a collapsed table
 * below the carousel carries the same data in table form for
 * screen readers and anyone who prefers it.
 *
 * Analytics reuse trackShareClick (share_click + article_share).
 * No financial inputs or PII are sent — only slug, title,
 * canonical URL, platform.
 */

const NAVY = TOKENS.navy;
const EMERALD = TOKENS.emerald;
const IVORY = TOKENS.ivory;
const SAGE = TOKENS.sage;
const GOLD = TOKENS.gold;
const SLATE = TOKENS.slate;
const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
export const SHARE_IMAGE_WIDTH = IG_SLIDE_WIDTH;
export const SHARE_IMAGE_HEIGHT = IG_SLIDE_HEIGHT;
const SLIDE_COUNT = CASH_RATE_SLIDES.length;
const ARTICLE_PATH =
  "mymoneydecoder.com/articles/how-to-optimise-500k-cash-singapore";

/* ------------------------------------------------------------------ */
/* Canvas export — mirrors the DOM slides below at 1080×1350.          */
/* ------------------------------------------------------------------ */

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line === "" ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== "") {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line !== "") lines.push(line);
  return lines;
}

function drawBrand(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.font = `800 ${size}px ${FONT}`;
  const w = ctx.measureText("my money ").width;
  ctx.fillStyle = IVORY;
  ctx.fillText("my money ", x, y);
  ctx.fillStyle = EMERALD;
  ctx.fillText("decoder", x + w, y);
}

/** Footer on every exported slide: brand, date, URL, progress. */
function drawSlideFooter(
  ctx: CanvasRenderingContext2D,
  index: number,
  dark: boolean,
) {
  const margin = 72;
  const y = IG_SLIDE_HEIGHT - 64;
  if (dark) {
    drawBrand(ctx, margin, y, 34);
  } else {
    ctx.font = `800 34px ${FONT}`;
    const w = ctx.measureText("my money ").width;
    ctx.fillStyle = NAVY;
    ctx.fillText("my money ", margin, y);
    ctx.fillStyle = EMERALD;
    ctx.fillText("decoder", margin + w, y);
  }
  ctx.font = `700 28px ${FONT}`;
  ctx.fillStyle = dark ? GOLD : SLATE;
  const counter = `${index + 1} / ${SLIDE_COUNT}`;
  ctx.fillText(
    counter,
    IG_SLIDE_WIDTH - margin - ctx.measureText(counter).width,
    y,
  );
  // Progress dots, centred.
  const dotR = 9;
  const gap = 34;
  const startX = IG_SLIDE_WIDTH / 2 - ((SLIDE_COUNT - 1) * gap) / 2;
  for (let i = 0; i < SLIDE_COUNT; i += 1) {
    ctx.beginPath();
    ctx.arc(startX + i * gap, y - 10, i === index ? dotR + 3 : dotR, 0, Math.PI * 2);
    ctx.fillStyle =
      i === index ? EMERALD : dark ? "rgba(247,246,241,0.35)" : SAGE;
    ctx.fill();
  }
  ctx.font = `400 21px ${FONT}`;
  ctx.fillStyle = dark ? "rgba(247,246,241,0.75)" : SLATE;
  ctx.fillText(
    `${CASH_RATES_CHECKED_LABEL} · ${ARTICLE_PATH}`,
    margin,
    y - 52,
  );
}

function drawCoverSlide(ctx: CanvasRenderingContext2D) {
  const margin = 72;
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, IG_SLIDE_WIDTH, IG_SLIDE_HEIGHT);
  ctx.fillStyle = GOLD;
  ctx.fillRect(margin, 150, 96, 10);
  ctx.font = `800 34px ${FONT}`;
  ctx.fillStyle = GOLD;
  ctx.fillText("SINGAPORE CASH RATES · DEC 2026", margin, 232);
  ctx.font = `800 158px ${FONT}`;
  ctx.fillStyle = IVORY;
  ctx.fillText("S$500,000", margin, 420);
  ctx.font = `800 88px ${FONT}`;
  let y = 540;
  for (const line of wrapText(ctx, "cash: where does it earn most?", 880)) {
    ctx.fillText(line, margin, y);
    y += 104;
  }
  ctx.font = `400 36px ${FONT}`;
  ctx.fillStyle = "rgba(247,246,241,0.85)";
  y += 36;
  for (const line of wrapText(
    ctx,
    "Big-bank and digital-bank savings, fixed deposits, T-bills, SSB, cash management and broker sweeps — grouped by access, not ranked.",
    880,
  )) {
    ctx.fillText(line, margin, y);
    y += 50;
  }
  ctx.font = `700 34px ${FONT}`;
  ctx.fillStyle = GOLD;
  ctx.fillText(`${CASH_RATES_CHECKED_LABEL} · swipe →`, margin, y + 56);
}

function drawGroupSlide(
  ctx: CanvasRenderingContext2D,
  slide: Extract<CashRateSlide, { kind: "group" }>,
) {
  const margin = 72;
  const contentWidth = IG_SLIDE_WIDTH - margin * 2;
  ctx.fillStyle = IVORY;
  ctx.fillRect(0, 0, IG_SLIDE_WIDTH, IG_SLIDE_HEIGHT);
  ctx.font = `800 32px ${FONT}`;
  ctx.fillStyle = EMERALD;
  ctx.fillText(slide.eyebrow.toUpperCase(), margin, 128);
  ctx.font = `800 76px ${FONT}`;
  ctx.fillStyle = NAVY;
  let y = 222;
  for (const line of wrapText(ctx, slide.headline, contentWidth)) {
    ctx.fillText(line, margin, y);
    y += 90;
  }
  ctx.font = `400 31px ${FONT}`;
  ctx.fillStyle = SLATE;
  for (const line of wrapText(ctx, slide.group.note, contentWidth)) {
    ctx.fillText(line, margin, y + 6);
    y += 42;
  }
  const rows = slide.group.rows;
  // No truncation: every row's detail is wrapped in full with
  // wrapText, like the DOM slides. That fits because the two
  // densest groups are split across two slides each (max 5 rows
  // per slide, 6 for fixed deposits, whose details are short) and
  // each row gets exactly the height its wrapped lines need
  // instead of an even share of a fixed band. Budgeted with real
  // measureText: the tallest slide (instant-access, 5 rows) ends
  // at 1018px, 142px above the footer band at 1160px; see the
  // height-budget notes in the fix report.
  const dense =
    rows.length >= 4 || rows.some((row) => row.detail.length > 100);
  const nameSize = dense ? 34 : 38;
  const detailSize = dense ? 24 : 29;
  const detailLineHeight = dense ? 30 : 36;
  // Row top -> name baseline; name baseline -> first detail line.
  const nameOffset = dense ? 40 : 52;
  const detailOffset = dense ? 28 : 32;
  const bottomPad = dense ? 12 : 16;
  ctx.font = `400 ${detailSize}px ${FONT}`;
  const detailLines = rows.map((row) =>
    wrapText(ctx, row.detail, contentWidth),
  );
  const rowHeights = detailLines.map(
    (lines) =>
      nameOffset +
      detailOffset +
      detailLineHeight * (lines.length - 1) +
      8 +
      bottomPad,
  );
  let rowY = y + 32;
  rows.forEach((row, i) => {
    const rowHeight = rowHeights[i];
    const baseline = rowY + nameOffset;
    let rateSize = dense ? 56 : 72;
    ctx.font = `800 ${rateSize}px ${FONT}`;
    ctx.font = `800 ${nameSize}px ${FONT}`;
    const nameWidth = ctx.measureText(row.name).width;
    ctx.font = `800 ${rateSize}px ${FONT}`;
    while (
      nameWidth + ctx.measureText(row.rate).width + 48 > contentWidth &&
      rateSize > 40
    ) {
      rateSize -= 4;
      ctx.font = `800 ${rateSize}px ${FONT}`;
    }
    ctx.fillStyle = EMERALD;
    const rateWidth = ctx.measureText(row.rate).width;
    ctx.fillText(row.rate, IG_SLIDE_WIDTH - margin - rateWidth, baseline);
    ctx.font = `800 ${nameSize}px ${FONT}`;
    ctx.fillStyle = NAVY;
    ctx.fillText(row.name, margin, baseline);
    ctx.font = `400 ${detailSize}px ${FONT}`;
    ctx.fillStyle = SLATE;
    let detailY = baseline + detailOffset;
    for (const line of detailLines[i]) {
      ctx.fillText(line, margin, detailY);
      detailY += detailLineHeight;
    }
    if (i < rows.length - 1) {
      ctx.strokeStyle = SAGE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      // Just below the last detail line's descenders, above the
      // next row — the old fixed offset struck through the name's
      // descenders once row heights varied.
      ctx.moveTo(margin, rowY + rowHeight - 6);
      ctx.lineTo(IG_SLIDE_WIDTH - margin, rowY + rowHeight - 6);
      ctx.stroke();
    }
    rowY += rowHeight;
  });
}

function drawTakeawaySlide(ctx: CanvasRenderingContext2D) {
  const margin = 72;
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, IG_SLIDE_WIDTH, IG_SLIDE_HEIGHT);
  ctx.font = `800 32px ${FONT}`;
  ctx.fillStyle = GOLD;
  ctx.fillText("THE LINE THAT MATTERS", margin, 150);
  ctx.font = `800 150px ${FONT}`;
  ctx.fillStyle = IVORY;
  ctx.fillText("S$100,000", margin, 330);
  ctx.font = `800 62px ${FONT}`;
  let y = 440;
  for (const line of wrapText(ctx, "SDIC cover per depositor, per bank", 880)) {
    ctx.fillText(line, margin, y);
    y += 78;
  }
  ctx.font = `400 36px ${FONT}`;
  ctx.fillStyle = "rgba(247,246,241,0.85)";
  y += 30;
  for (const line of wrapText(
    ctx,
    "Aggregated across eligible SGD accounts — DBS and POSB count as one bank. Cash management funds are investments and are not covered.",
    880,
  )) {
    ctx.fillText(line, margin, y);
    y += 50;
  }
  y += 44;
  ctx.font = `400 30px ${FONT}`;
  for (const line of wrapText(ctx, CASH_RATES_CAVEAT, 880)) {
    ctx.fillText(line, margin, y);
    y += 42;
  }
  for (const line of wrapText(ctx, CASH_RATES_SOURCE_LINE, 880)) {
    ctx.fillText(line, margin, y);
    y += 42;
  }
}

export function drawCashRateSlideImage(index: number): HTMLCanvasElement {
  const slide = CASH_RATE_SLIDES[index];
  const canvas = document.createElement("canvas");
  canvas.width = IG_SLIDE_WIDTH;
  canvas.height = IG_SLIDE_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (ctx === null) throw new Error("Canvas 2D is not available");
  if (slide.kind === "cover") drawCoverSlide(ctx);
  else if (slide.kind === "group") drawGroupSlide(ctx, slide);
  else drawTakeawaySlide(ctx);
  drawSlideFooter(ctx, index, slide.kind !== "group");
  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

async function makeSlideFiles(): Promise<File[] | null> {
  try {
    const files: File[] = [];
    for (let i = 0; i < SLIDE_COUNT; i += 1) {
      const blob = await canvasToBlob(drawCashRateSlideImage(i));
      if (blob === null) return null;
      files.push(
        new File([blob], cashRateSlideFileName(i), { type: "image/png" }),
      );
    }
    return files;
  } catch {
    return null;
  }
}

async function downloadFiles(files: File[]) {
  for (const file of files) {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    // Stagger so the browser does not swallow later downloads.
    await new Promise((resolve) => window.setTimeout(resolve, 350));
  }
}

/* ------------------------------------------------------------------ */
/* DOM slides — real text, 4:5, sized in container-query units so the  */
/* type scales with the slide exactly as it does in the PNG export.    */
/* ------------------------------------------------------------------ */

function SlideFooter({ index, dark }: { index: number; dark: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`mt-auto flex shrink-0 items-end justify-between pt-[2.5cqw] text-[3.4cqw] font-bold leading-none ${
        dark ? "text-ivory" : "text-navy"
      }`}
    >
      <span>
        my money <span className="text-emerald-dark">decoder</span>
      </span>
      <span className={dark ? "text-gold" : "text-slate"}>
        {index + 1} / {SLIDE_COUNT}
      </span>
    </div>
  );
}

function CoverSlide({ index }: { index: number }) {
  return (
    <div className="flex h-full flex-col bg-navy p-[7cqw]">
      <div aria-hidden="true" className="h-[1cqw] w-[10cqw] bg-gold" />
      <p className="mt-[6cqw] text-[3.4cqw] font-extrabold uppercase tracking-eyebrow text-gold">
        Singapore cash rates · Dec 2026
      </p>
      <p className="mt-[4cqw] font-display text-[15.5cqw] font-extrabold leading-none text-ivory">
        S$500,000
      </p>
      <p className="mt-[3cqw] font-display text-[8.6cqw] font-extrabold leading-[1.08] text-ivory">
        cash: where does it earn most?
      </p>
      <p className="mt-[5cqw] text-[3.9cqw] leading-relaxed text-ivory/85">
        Big-bank and digital-bank savings, fixed deposits, T-bills,
        SSB, cash management and broker sweeps — grouped by access, not ranked.
      </p>
      <p className="mt-[5cqw] text-[3.7cqw] font-bold text-gold">
        {CASH_RATES_CHECKED_LABEL} · swipe →
      </p>
      <SlideFooter index={index} dark />
    </div>
  );
}

function GroupSlide({
  slide,
  index,
}: {
  slide: Extract<CashRateSlide, { kind: "group" }>;
  index: number;
}) {
  // Compact type when there are many rows or long detail lines
  // (cash management / broker sweeps). Details are NEVER truncated
  // now: they wrap in full, which fits because the two densest
  // groups are split across two slides each (max 5 rows per slide,
  // 6 for fixed deposits, whose details are short). The rows list
  // is top-aligned with a fixed 2cqw gap — the old justify-between
  // spread a sparse slide's rows across the frame and left a weird
  // blank band in the middle. The footer stays pinned to the bottom
  // by mt-auto, so the spare room now sits between the last row and
  // the footer, where it reads as breathing room. Measured in
  // headless Chromium at 360/390/430px (DejaVu Sans, wider than
  // system sans, so conservative): every group slide fits with
  // 19.5–58.8cqw to spare inside the 125cqw frame and zero
  // overflow; the tightest is fixed deposits (6 rows) at ~20cqw
  // spare. The `min-h-0` on the slide <article> below is the
  // backstop that keeps the aspect-ratio frame from ever stretching
  // past its content.
  const dense =
    slide.group.rows.length >= 4 ||
    slide.group.rows.some((row) => row.detail.length > 100);
  return (
    <div
      className={`flex h-full flex-col bg-ivory ${
        dense ? "p-[5cqw]" : "p-[6cqw]"
      }`}
    >
      <p
        className={`font-extrabold uppercase leading-tight tracking-eyebrow text-emerald-dark ${
          dense ? "text-[clamp(11px,3.1cqw,17px)]" : "text-[3.3cqw]"
        }`}
      >
        {slide.eyebrow}
      </p>
      <p
        className={`font-display font-extrabold leading-[1.08] text-navy ${
          dense ? "mt-[1.5cqw] text-[4.8cqw]" : "mt-[2cqw] text-[7cqw]"
        }`}
      >
        {slide.headline}
      </p>
      <p
        className={`leading-snug text-slate ${
          dense ? "mt-[1.5cqw] text-[clamp(11px,2.7cqw,15px)]" : "mt-[2cqw] text-[3.3cqw]"
        }`}
      >
        {slide.group.note}
      </p>
      <ul
        className={`flex min-h-0 flex-1 flex-col justify-start gap-[2cqw] ${
          dense ? "mt-[1.5cqw]" : "mt-[2cqw]"
        }`}
      >
        {slide.group.rows.map((row) => (
          <li
            key={row.name}
            className={`border-b border-sage last:border-b-0 ${
              dense ? "py-[0.25cqw]" : "py-[1.5cqw]"
            }`}
          >
            <div className="flex items-baseline justify-between gap-[4cqw]">
              <p
                className={`font-bold leading-tight text-navy ${
                  dense ? "text-[clamp(12px,2.9cqw,16px)]" : "text-[4.3cqw]"
                }`}
              >
                <a
                  href={row.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-emerald-dark"
                >
                  {row.name}
                </a>
              </p>
              <p
                className={`shrink-0 font-display font-extrabold leading-none text-emerald-dark ${
                  dense
                    ? "text-[4.8cqw]"
                    : row.rate.length > 14
                      ? "text-[5.2cqw]"
                      : row.rate.length > 8
                        ? "text-[6.6cqw]"
                        : "text-[8.2cqw]"
                }`}
              >
                {row.rate}
              </p>
            </div>
            <p
              className={`max-w-[88%] leading-tight text-slate ${
                dense
                  ? "mt-[0.4cqw] text-[clamp(11px,2.5cqw,14px)]"
                  : "mt-[0.6cqw] text-[3.5cqw]"
              }`}
            >
              {row.detail}
            </p>
          </li>
        ))}
      </ul>
      <SlideFooter index={index} dark={false} />
    </div>
  );
}

function TakeawaySlide({ index }: { index: number }) {
  return (
    <div className="flex h-full flex-col bg-navy p-[7cqw]">
      <p className="text-[3.3cqw] font-extrabold uppercase tracking-eyebrow text-gold">
        The line that matters
      </p>
      <p className="mt-[5cqw] font-display text-[14.5cqw] font-extrabold leading-none text-ivory">
        S$100,000
      </p>
      <p className="mt-[3.5cqw] font-display text-[6.8cqw] font-extrabold leading-[1.12] text-ivory">
        SDIC cover per depositor, per bank
      </p>
      <p className="mt-[4.5cqw] text-[3.9cqw] leading-relaxed text-ivory/85">
        Aggregated across eligible SGD accounts — DBS and POSB count
        as one bank. Cash management funds are investments and are
        not covered.
      </p>
      <p className="mt-[4.5cqw] text-[3.4cqw] leading-relaxed text-ivory/75">
        {CASH_RATES_CAVEAT} {CASH_RATES_SOURCE_LINE}
      </p>
      <SlideFooter index={index} dark />
    </div>
  );
}

function slideLabel(slide: CashRateSlide): string {
  if (slide.kind === "cover") return "Cover: S$500,000 cash rates compared";
  if (slide.kind === "group")
    return slide.id.endsWith("-2")
      ? `${slide.group.title} (continued)`
      : slide.group.title;
  return "Takeaway: SDIC S$100,000 per bank";
}

export default function CashRateComparison({
  articleSlug = "how-to-optimise-500k-cash-singapore",
  articleTitle = "How to Optimise S$500,000 Cash in Singapore",
}: {
  articleSlug?: string;
  articleTitle?: string;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  function fireAnalytics(
    platform: "native_share" | "download_image" | "copy_link",
  ) {
    trackShareClick({
      platform,
      article_slug: articleSlug,
      article_title: articleTitle,
      content_url: CASH_RATES_ARTICLE_URL,
      location: "article-actions",
    });
  }

  function goToSlide(index: number) {
    const track = trackRef.current;
    if (track === null) return;
    const clamped = Math.max(0, Math.min(SLIDE_COUNT - 1, index));
    track.scrollTo({ left: clamped * track.clientWidth, behavior: "smooth" });
    setActive(clamped);
  }

  function handleScroll() {
    const track = trackRef.current;
    if (track === null || track.clientWidth === 0) return;
    setActive(
      Math.max(
        0,
        Math.min(
          SLIDE_COUNT - 1,
          Math.round(track.scrollLeft / track.clientWidth),
        ),
      ),
    );
  }

  async function handleShare() {
    if (busy) return;
    setBusy(true);
    setStatus(null);
    const files = await makeSlideFiles();
    if (files === null) {
      setStatus("We couldn't create the images — try Copy link instead.");
      setBusy(false);
      return;
    }
    const action = chooseImageShareAction({
      hasShare: typeof navigator !== "undefined" && "share" in navigator,
      canShareFiles:
        typeof navigator !== "undefined" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files }),
    });
    if (action === "share-file") {
      try {
        await navigator.share({
          files,
          title: "Singapore cash rates — MyMoneyDecoder",
          text: `Singapore cash rates compared fairly (${CASH_RATES_CHECKED_LABEL.toLowerCase()}). ${CASH_RATES_ARTICLE_URL}`,
        });
        fireAnalytics("native_share");
        setStatus("Shared.");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          setBusy(false);
          return;
        }
        await downloadFiles(files);
        fireAnalytics("download_image");
        setStatus(
          `Sharing isn't available here — the ${SLIDE_COUNT} slides were downloaded instead.`,
        );
      }
    } else {
      await downloadFiles(files);
      fireAnalytics("download_image");
      setStatus(
        `Sharing isn't available on this device — the ${SLIDE_COUNT} slides were downloaded instead.`,
      );
    }
    setBusy(false);
  }

  async function handleDownload() {
    if (busy) return;
    setBusy(true);
    setStatus(null);
    const files = await makeSlideFiles();
    if (files === null) {
      setStatus("We couldn't create the images — please try again.");
    } else {
      await downloadFiles(files);
      fireAnalytics("download_image");
      setStatus(`${SLIDE_COUNT} slides downloaded (1080×1350 PNG each).`);
    }
    setBusy(false);
  }

  async function handleCopyLink() {
    const ok = await copyTextToClipboard(CASH_RATES_ARTICLE_URL);
    if (ok) {
      fireAnalytics("copy_link");
      setStatus("Link copied.");
    } else {
      setStatus("Copy didn't work here — the link is in your address bar.");
    }
  }

  return (
    <section
      id="rate-comparison"
      aria-label="Singapore cash rate comparison"
      className="ig-carousel my-8 scroll-mt-24"
    >
      <div className="mx-auto max-w-[540px]">
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={`Singapore cash rates, ${SLIDE_COUNT} slides. Swipe or use the arrow keys.`}
          tabIndex={0}
          onScroll={handleScroll}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") goToSlide(active + 1);
            if (e.key === "ArrowLeft") goToSlide(active - 1);
          }}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-panel shadow-card [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {CASH_RATE_SLIDES.map((slide, i) => (
            <article
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${i + 1} of ${SLIDE_COUNT}: ${slideLabel(slide)}`}
              className="aspect-[3/4] w-full min-h-0 shrink-0 snap-center overflow-hidden min-[480px]:aspect-[4/5]"
              style={{ containerType: "inline-size" }}
            >
              {slide.kind === "cover" && <CoverSlide index={i} />}
              {slide.kind === "group" && <GroupSlide slide={slide} index={i} />}
              {slide.kind === "takeaway" && <TakeawaySlide index={i} />}
            </article>
          ))}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => goToSlide(active - 1)}
            disabled={active === 0}
            aria-label="Previous slide"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sage bg-white text-lg font-bold text-navy disabled:opacity-40"
          >
            ←
          </button>
          <div className="hidden items-center min-[480px]:flex" role="tablist" aria-label="Slides">
            {CASH_RATE_SLIDES.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`Go to slide ${i + 1}: ${slideLabel(slide)}`}
                onClick={() => goToSlide(i)}
                className="flex h-11 w-8 items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={`rounded-full transition-all ${
                    i === active
                      ? "h-2.5 w-2.5 bg-emerald"
                      : "h-2 w-2 bg-sage"
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => goToSlide(active + 1)}
            disabled={active === SLIDE_COUNT - 1}
            aria-label="Next slide"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sage bg-white text-lg font-bold text-navy disabled:opacity-40"
          >
            →
          </button>
        </div>
        <p aria-live="polite" className="text-center text-sm text-slate">
          Slide {active + 1} of {SLIDE_COUNT} · {CASH_RATES_CHECKED_LABEL}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleShare}
            disabled={busy}
            className={buttonClasses({ variant: "primary", size: "md", className: "min-h-11" })}
          >
            Share
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            className="inline-flex min-h-11 items-center rounded-full border border-emerald px-6 py-3 font-display text-base font-bold text-emerald-dark transition-colors hover:bg-emerald/10 disabled:opacity-60"
          >
            Download slides
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-11 items-center rounded-full border border-sage px-6 py-3 font-display text-base font-bold text-navy transition-colors hover:border-emerald-dark hover:text-emerald-dark"
          >
            Copy link
          </button>
        </div>
        {status !== null && (
          <p className="mt-4 text-center text-sm font-medium text-navy" role="status">
            {status}
          </p>
        )}

        <details className="mt-5 rounded-card border border-sage bg-white px-4 py-4 sm:px-5">
          <summary className="min-h-11 cursor-pointer py-2 font-display text-base font-bold text-navy">
            Read the comparison as a table
          </summary>
          {CASH_RATE_GROUPS.map((group) => (
            <div key={group.id} className="mt-4">
              <h4 className="font-display text-base font-extrabold text-navy">
                {group.title}
              </h4>
              <p className="mt-1 text-sm text-slate">{group.note}</p>
              <div className="overflow-x-auto"><table className="mt-2 w-full min-w-[30rem] text-left text-sm">
                <caption className="sr-only">{group.title}</caption>
                <thead>
                  <tr className="border-b border-sage text-slate">
                    <th scope="col" className="py-2 pr-3 font-bold">Product</th>
                    <th scope="col" className="py-2 pr-3 font-bold">Rate</th>
                    <th scope="col" className="py-2 font-bold">Cap / conditions</th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((row) => (
                    <tr key={row.name} className="border-b border-sage/60 align-top">
                      <th scope="row" className="py-2 pr-3 font-bold text-navy">
                        <a
                          href={row.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-emerald-dark"
                        >
                          {row.name}
                        </a>
                      </th>
                      <td className="py-2 pr-3 font-bold text-emerald-dark">{row.rate}</td>
                      <td className="py-2 text-slate">{row.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          ))}
          <p className="mt-4 text-sm leading-relaxed text-slate">
            {CASH_RATES_CAVEAT} {CASH_RATES_SOURCE_LINE}
          </p>
        </details>
      </div>
    </section>
  );
}
