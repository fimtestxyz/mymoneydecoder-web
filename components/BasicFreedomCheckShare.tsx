"use client";

import { useState } from "react";
import Disclosure from "@/components/calculator/Disclosure";
import { formatSgd, formatWithdrawalRate } from "@/lib/freedom-number";
import {
  BASIC_FREEDOM_CHECK_RETIREMENT_AGE,
  type BasicFreedomCheckInput,
  type BasicFreedomCheckResult,
} from "@/lib/basic-freedom-check";
import { TOKENS } from "@/lib/tokens";
import { buttonClasses } from "@/lib/button-classes";
import GenericShareRow from "@/components/GenericShareRow";

/**
 * BasicFreedomCheckShare — share or save the check's results as a
 * photo. The image is drawn in the browser with the Canvas 2D API
 * only — no new dependencies, no server, nothing is ever sent
 * anywhere. "Share" uses the Web Share API with the PNG file where
 * the device supports it and falls back to a download; "Save as
 * photo" always downloads the PNG.
 *
 * The image carries the Freedom Number, wealth gap, FI progress,
 * projected age, projected wealth at 65, the key assumptions, an
 * "Illustrative estimate" disclaimer and MyMoneyDecoder branding.
 * The figures are the same values the results already show — this
 * component draws them, it never recalculates anything.
 */

const NAVY = TOKENS.navy;
const EMERALD = TOKENS.emerald;
const IVORY = TOKENS.ivory;
const SAGE = TOKENS.sage;
const GOLD = TOKENS.gold;
const SLATE = TOKENS.slate;

const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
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

function drawShareImage(
  result: BasicFreedomCheckResult,
  snapshot: BasicFreedomCheckInput,
): HTMLCanvasElement {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx === null) throw new Error("Canvas 2D is not available");

  const margin = 80;
  const contentWidth = width - margin * 2;

  // Background.
  ctx.fillStyle = IVORY;
  ctx.fillRect(0, 0, width, height);

  // Header band.
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, width, 470);
  ctx.textBaseline = "alphabetic";

  // Wordmark: "my money" ivory, "decoder" emerald.
  ctx.font = `800 62px ${FONT}`;
  const myMoneyWidth = ctx.measureText("my money ").width;
  ctx.fillStyle = IVORY;
  ctx.fillText("my money ", margin, 110);
  ctx.fillStyle = EMERALD;
  ctx.fillText("decoder", margin + myMoneyWidth, 110);

  ctx.font = `700 34px ${FONT}`;
  ctx.fillStyle = GOLD;
  ctx.fillText("Decode Money. Design Freedom.", margin, 168);

  // Headline figure.
  const freedomNumber = result.freedomNumber ?? 0;
  ctx.font = `700 30px ${FONT}`;
  ctx.fillStyle = "rgba(247, 246, 241, 0.7)";
  ctx.fillText("MY FREEDOM NUMBER", margin, 268);
  ctx.font = `800 118px ${FONT}`;
  ctx.fillStyle = IVORY;
  ctx.fillText(formatSgd(freedomNumber), margin, 388);
  ctx.font = `400 30px ${FONT}`;
  ctx.fillStyle = "rgba(247, 246, 241, 0.85)";
  ctx.fillText(
    `to fund ${formatSgd(snapshot.monthlyRetirementExpenses)} a month, every month, for life`,
    margin,
    436,
  );

  // FI progress.
  const ratio = result.fiProgressRatio ?? 0;
  const capped = Math.min(1, Math.max(0, ratio));
  const percent = ratio < 1 ? Math.min(99, Math.round(capped * 100)) : 100;
  let y = 560;
  ctx.font = `700 32px ${FONT}`;
  ctx.fillStyle = NAVY;
  ctx.fillText(
    ratio >= 1
      ? "You've reached your Freedom Number"
      : `You're ${percent}% of the way there`,
    margin,
    y,
  );
  y += 30;
  // Plain rectangles (not roundRect) so the image draws on older
  // iOS Safari too.
  ctx.fillStyle = SAGE;
  ctx.fillRect(margin, y, contentWidth, 26);
  ctx.fillStyle = EMERALD;
  ctx.fillRect(margin, y, Math.max(26, contentWidth * capped), 26);

  // Metric rows.
  const rows: Array<[string, string]> = [
    ["Current investable assets", formatSgd(snapshot.investableAssets)],
    [
      "Estimated wealth gap",
      result.wealthGap === 0
        ? "S$0 — already covered"
        : formatSgd(result.wealthGap ?? 0),
    ],
  ];
  if (result.projectedFreedom !== null) {
    rows.push([
      "Illustrative age to freedom",
      result.projectedFreedom.monthsToFreedom === 0
        ? "Already covered"
        : `Around age ${Math.round(result.projectedFreedom.ageAtFreedom)}`,
    ]);
  }
  rows.push([
    snapshot.age >= BASIC_FREEDOM_CHECK_RETIREMENT_AGE
      ? "Your investable assets today"
      : `Projected wealth at ${BASIC_FREEDOM_CHECK_RETIREMENT_AGE}`,
    formatSgd(result.projectedWealthNominal),
  ]);

  y += 110;
  for (const [label, value] of rows) {
    ctx.font = `400 30px ${FONT}`;
    ctx.fillStyle = SLATE;
    ctx.fillText(label, margin, y);
    ctx.font = `800 34px ${FONT}`;
    ctx.fillStyle = NAVY;
    const valueWidth = ctx.measureText(value).width;
    ctx.fillText(value, width - margin - valueWidth, y);
    y += 34;
    ctx.strokeStyle = SAGE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, y + 8);
    ctx.lineTo(width - margin, y + 8);
    ctx.stroke();
    y += 76;
  }

  // Assumptions + disclaimer.
  const assumptions =
    `Assumptions: withdrawal ${formatWithdrawalRate(snapshot.withdrawalRate)} · ` +
    `return ${formatWithdrawalRate(snapshot.annualReturn)} a year · ` +
    `inflation ${formatWithdrawalRate(snapshot.inflation)}`;
  ctx.font = `400 26px ${FONT}`;
  ctx.fillStyle = SLATE;
  for (const line of wrapText(ctx, assumptions, contentWidth)) {
    ctx.fillText(line, margin, y);
    y += 38;
  }
  y += 22;
  ctx.font = `400 26px ${FONT}`;
  for (const line of wrapText(
    ctx,
    "Illustrative estimate — not financial advice. Figures are indicative, from your inputs and assumptions.",
    contentWidth,
  )) {
    ctx.fillText(line, margin, y);
    y += 38;
  }
  y += 30;
  ctx.font = `700 28px ${FONT}`;
  ctx.fillStyle = NAVY;
  ctx.fillText("mymoneydecoder.com", margin, y);

  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const FILE_NAME = "mymoneydecoder-freedom-number.png";

export default function BasicFreedomCheckShare({
  result,
  snapshot,
}: {
  result: BasicFreedomCheckResult;
  snapshot: BasicFreedomCheckInput;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function makeImage(): Promise<Blob | null> {
    try {
      const canvas = drawShareImage(result, snapshot);
      return await canvasToBlob(canvas);
    } catch {
      return null;
    }
  }

  async function handleShare() {
    if (busy) return;
    setBusy(true);
    setStatus(null);
    const blob = await makeImage();
    if (blob === null) {
      setStatus("We couldn't create the image — try saving it instead.");
      setBusy(false);
      return;
    }
    const file = new File([blob], FILE_NAME, { type: "image/png" });
    const canShareFiles =
      typeof navigator !== "undefined" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] });
    if (canShareFiles) {
      try {
        await navigator.share({
          files: [file],
          title: "My Freedom Number — MyMoneyDecoder",
          text: "I just checked my Freedom Number on MyMoneyDecoder — see yours.",
        });
        setStatus("Shared.");
      } catch (error) {
        // The visitor cancelled the share sheet — not an error.
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          setBusy(false);
          return;
        }
        downloadBlob(blob, FILE_NAME);
        setStatus(
          "Sharing isn't available here — your photo was downloaded instead.",
        );
      }
    } else {
      downloadBlob(blob, FILE_NAME);
      setStatus(
        "Sharing isn't available on this device — your photo was downloaded instead.",
      );
    }
    setBusy(false);
  }

  async function handleSave() {
    if (busy) return;
    setBusy(true);
    setStatus(null);
    const blob = await makeImage();
    if (blob === null) {
      setStatus("We couldn't create the image — please try again.");
      setBusy(false);
      return;
    }
    downloadBlob(blob, FILE_NAME);
    setStatus("Photo saved.");
    setBusy(false);
  }

  return (
    <Disclosure
      title="Share or save"
      detail="Save your Freedom Number as a photo"
    >
      <h3 className="sr-only">Share your results</h3>
      <p className="leading-relaxed text-slate">
        Save your Freedom Number as a photo to keep or share. The image
        is made on this device. Nothing is sent unless you choose to
        share it.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleShare}
          disabled={busy}
          className={buttonClasses({ variant: "primary", size: "lg" })}
        >
          Share results
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={busy}
          className={buttonClasses({ variant: "outline", size: "lg" })}
        >
          Save as photo
        </button>
      </div>
      {status !== null && (
        <p className="mt-4 text-sm font-medium text-navy" role="status">
          {status}
        </p>
      )}
      <GenericShareRow
        text="I just checked my Freedom Number on MyMoneyDecoder — see yours"
        url="https://mymoneydecoder.com/#basic-freedom-check"
        location="freedom-check-result"
      />
    </Disclosure>
  );
}
