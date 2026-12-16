"use client";

import { useState } from "react";
import { formatSgd } from "@/lib/freedom-number";
import type { FreedomScoreV2Result } from "@/lib/freedom-score-v2";
import { TOKENS } from "@/lib/tokens";
import { buttonClasses } from "@/lib/button-classes";
import GenericShareRow from "@/components/GenericShareRow";

/**
 * FreedomScoreShare — share or save the Freedom Score results as a
 * photo. The image is drawn in the browser with the Canvas 2D API
 * only — no new dependencies, no server, nothing is ever sent
 * anywhere. "Share" uses the Web Share API with the PNG file where
 * the device supports it and falls back to a download; "Save as
 * photo" always downloads the PNG.
 *
 * The image carries the Freedom Score, its band, the Freedom Number
 * (or "Not set yet" when retirement spending was left blank), FI
 * progress, projected freedom age, accessible assets, the key
 * assumptions, an "Illustrative estimate" disclaimer and
 * MyMoneyDecoder branding. The figures are the same values the
 * results already show — this component draws them, it never
 * recalculates anything.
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
  result: FreedomScoreV2Result,
  nominalReturn: number,
  inflation: number,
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

  // Headline figure: the score.
  ctx.font = `700 30px ${FONT}`;
  ctx.fillStyle = "rgba(247, 246, 241, 0.7)";
  ctx.fillText("MY FREEDOM SCORE", margin, 268);
  ctx.font = `800 118px ${FONT}`;
  ctx.fillStyle = IVORY;
  ctx.fillText(`${result.score.total} / 100`, margin, 388);
  ctx.font = `400 30px ${FONT}`;
  ctx.fillStyle = "rgba(247, 246, 241, 0.85)";
  ctx.fillText(result.score.band.label, margin, 436);

  // FI progress.
  const ratio = result.fiStatus.freedomRatio;
  let y = 560;
  ctx.font = `700 32px ${FONT}`;
  ctx.fillStyle = NAVY;
  if (ratio !== null) {
    const capped = Math.min(1, Math.max(0, ratio));
    const percent = Math.round(capped * 100);
    ctx.fillText(
      ratio >= 1
        ? "You've covered your Freedom Number"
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
  } else {
    ctx.fillText("Add retirement spending to see your target", margin, y);
    y += 30;
  }

  // Metric rows.
  const freedomNumber =
    result.freedomNumber.value !== null
      ? formatSgd(result.freedomNumber.value)
      : "Not set yet";
  const rows: Array<[string, string]> = [
    ["Freedom Number", freedomNumber],
    [
      "Accessible assets",
      result.accessibleInvestableAssets !== null
        ? formatSgd(result.accessibleInvestableAssets)
        : "Not provided",
    ],
  ];
  if (result.projectedFreedomAge.age !== null) {
    rows.push([
      "Illustrative age to freedom",
      `Around age ${result.projectedFreedomAge.age}`,
    ]);
  }
  rows.push([
    "Withdrawal rate",
    `${Number((result.freedomNumber.withdrawalRate * 100).toFixed(1))}%`,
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
  const realReturn =
    (1 + nominalReturn) / (1 + inflation) - 1;
  const assumptions =
    `Assumptions: withdrawal ${Number((result.freedomNumber.withdrawalRate * 100).toFixed(1))}% · ` +
    `return ${Number((nominalReturn * 100).toFixed(1))}% a year · ` +
    `inflation ${Number((inflation * 100).toFixed(1))}% a year · ` +
    `real return ${Number((realReturn * 100).toFixed(1))}% a year`;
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

const FILE_NAME = "mymoneydecoder-freedom-score.png";

export default function FreedomScoreShare({
  result,
  nominalReturn,
  inflation,
}: {
  result: FreedomScoreV2Result;
  nominalReturn: number;
  inflation: number;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function makeImage(): Promise<Blob | null> {
    try {
      const canvas = drawShareImage(result, nominalReturn, inflation);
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
          title: "My Freedom Score — MyMoneyDecoder",
          text: "I just checked my Freedom Score on MyMoneyDecoder — see yours.",
        });
        setStatus("Shared.");
      } catch (error) {
        // The visitor cancelled the share sheet — not an error.
        if (error instanceof DOMException && error.name === "AbortError") {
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
    <div className="border-b border-sage/70 pb-6">
      <h3 className="font-display text-lg font-bold text-navy">
        Share your score as a photo
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-slate">
        Save your Freedom Score as a photo to keep or share. The image
        is made on this device. Nothing is sent unless you choose to
        share it.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleShare}
          disabled={busy}
          className={buttonClasses({ variant: "primary", size: "md" })}
        >
          Share results
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={busy}
          className={buttonClasses({ variant: "outline", size: "md" })}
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
        text="I just checked my Freedom Score on MyMoneyDecoder — see yours"
        url="https://mymoneydecoder.com/tools/freedom-calculator"
        location="freedom-calculator-result"
      />
    </div>
  );
}
