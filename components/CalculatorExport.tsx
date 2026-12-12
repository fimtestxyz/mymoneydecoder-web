"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CopyIcon,
  DownloadIcon,
  ImageIcon,
  ResetIcon,
} from "./icons";
import {
  trackFileDownload,
  type CalculatorType,
} from "@/lib/analytics";
import { TOKENS } from "@/lib/tokens";
import { buttonClasses } from "@/lib/button-classes";

/**
 * Shared export helpers + ExportCard for the native calculators.
 *
 * Everything is generated locally in the browser: the text is built in
 * JS, the download is a Blob + temporary anchor, and copy uses the
 * Clipboard API with a textarea fallback. No server, no new dependency.
 * The file format is identical on every calculator — and identical to
 * the sister plain-HTML calculators — so the two cannot drift apart:
 * brand header, calculator title, date, the lines, then the disclaimer.
 * Download is a self-contained branded HTML page (buildExportHtml);
 * Copy stays plain text (buildExportText) so it pastes cleanly.
 * Download PNG renders the same summary onto a canvas at 2x scale
 * (renderExportPng / downloadExportPng) — Canvas 2D only, no library.
 * Both builders parse the same `lines` shape with the same rules as
 * the plain-HTML calculators' buildSummaryHtml — keep them in sync.
 */

export const EXPORT_DISCLAIMER =
  "These calculators are educational tools, not financial advice. Figures are estimates based on the assumptions you enter — consider speaking to a licensed adviser before acting on them.";

export interface ExportSpec {
  title: string;
  filename: string;
  lines: string[];
}

export function buildExportText(spec: ExportSpec): string {
  const date = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    "MyMoneyDecoder — Decode Money. Design Freedom.\n" +
    "mymoneydecoder.com\n\n" +
    `${spec.title}\n${date}\n\n` +
    spec.lines.join("\n") +
    `\n\n---\n${EXPORT_DISCLAIMER}`
  );
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Inline CSS for the HTML export — deliberately small, print-friendly,
// and byte-identical to the plain-HTML calculators' copy in app.js.
const EXPORT_HTML_CSS = `*{box-sizing:border-box}
body{margin:0;background:${TOKENS.ivory};color:${TOKENS.navy};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.6}
header{background:${TOKENS.navy};color:#fff;padding:28px 0}
.brand{font-size:26px;font-weight:800}
.tagline{font-size:15px;margin-top:2px;opacity:.92}
.site{font-size:13px;margin-top:6px;color:${TOKENS.gold}}
.wrap{max-width:680px;margin:0 auto;padding-left:20px;padding-right:20px}
main.wrap{padding-top:28px;padding-bottom:40px}
h1{font-size:26px;line-height:1.25;margin:0 0 4px}
.date{color:${TOKENS.slate};font-size:14px;margin:0 0 20px}
.card{background:#fff;border-left:4px solid ${TOKENS.gold};border-radius:8px;padding:8px 20px;margin:0 0 24px}
.card p{margin:10px 0}
.row{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-bottom:1px solid #E8E4DA}
.row:last-child{border-bottom:0}
.row .label{font-weight:700}
.row .value{flex:1;min-width:0;text-align:right}
h2{font-size:18px;margin:28px 0 8px}
ul{margin:0 0 8px;padding-left:20px}
li{margin:6px 0}
footer{margin-top:32px;padding-top:16px;border-top:1px solid ${TOKENS.sage};font-size:13px;color:${TOKENS.slate}}
footer p{margin:0 0 8px}
@media print{body{background:#fff}header{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;

type ExportRow = { label: string; value: string } | { text: string };
type ExportBlock =
  | { kind: "results"; rows: ExportRow[] }
  | { kind: "section"; heading: string; items: ExportRow[] };

function splitLabelValue(line: string): { label: string; value: string } | null {
  const idx = line.indexOf(": ");
  if (idx === -1) return null;
  return { label: line.slice(0, idx), value: line.slice(idx + 2) };
}

// Parse the export `lines` into blocks. Rules (same as app.js):
// - "" separates blocks; the first block is the results block.
// - A line ending with ":" (and not starting with "- ") opens a section.
// - A "- " line is a bullet of the current section (label/value split on
//   the first ": " when present, else plain text).
// - Any other line is a result row in the results block, or a plain item
//   of the current section (e.g. a numbered line under a heading, or a
//   trailing "Assumptions: …" sentence on the plain-HTML pages).
function parseExportLines(lines: string[]): ExportBlock[] {
  const blocks: ExportBlock[] = [];
  let current: ExportBlock | null = null;
  for (const line of lines) {
    if (line === "") {
      current = null;
      continue;
    }
    if (line.endsWith(":") && !line.startsWith("- ")) {
      current = { kind: "section", heading: line.slice(0, -1), items: [] };
      blocks.push(current);
      continue;
    }
    if (line.startsWith("- ")) {
      const body = line.slice(2);
      if (body === "") continue;
      let section: Extract<ExportBlock, { kind: "section" }>;
      if (current && current.kind === "section") {
        section = current;
      } else {
        section = { kind: "section", heading: "", items: [] };
        blocks.push(section);
        current = section;
      }
      const split = splitLabelValue(body);
      section.items.push(split ?? { text: body });
      continue;
    }
    const split = splitLabelValue(line);
    if (current && current.kind === "section") {
      current.items.push(split ?? { text: line });
    } else {
      let results: Extract<ExportBlock, { kind: "results" }>;
      if (current && current.kind === "results") {
        results = current;
      } else {
        results = { kind: "results", rows: [] };
        blocks.push(results);
        current = results;
      }
      results.rows.push(split ?? { text: line });
    }
  }
  return blocks;
}

function renderExportBlocks(blocks: ExportBlock[]): string {
  let html = "";
  for (const block of blocks) {
    if (block.kind === "results") {
      const hasRows = block.rows.some((row) => "label" in row);
      if (hasRows) {
        html += '<div class="card">';
        for (const row of block.rows) {
          if ("label" in row) {
            html += `<div class="row"><span class="label">${escapeHtml(row.label)}</span><span class="value">${escapeHtml(row.value)}</span></div>`;
          } else {
            html += `<p>${escapeHtml(row.text)}</p>`;
          }
        }
        html += "</div>";
      } else {
        for (const row of block.rows) {
          if ("text" in row) html += `<p>${escapeHtml(row.text)}</p>`;
        }
      }
      continue;
    }
    if (block.heading !== "") html += `<h2>${escapeHtml(block.heading)}</h2>`;
    if (block.items.length > 0) {
      html += "<ul>";
      for (const item of block.items) {
        if ("label" in item) {
          html += `<li><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.value)}</li>`;
        } else {
          html += `<li>${escapeHtml(item.text)}</li>`;
        }
      }
      html += "</ul>";
    }
  }
  return html;
}

// Branded HTML export: a single self-contained page (inline CSS only,
// no external assets, no scripts) with the user's results and the
// brand header/footer. Built fresh on every download, like the text.
export function buildExportHtml(spec: ExportSpec): string {
  const date = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    `<title>${escapeHtml(spec.title)} — MyMoneyDecoder</title>` +
    `<style>${EXPORT_HTML_CSS}</style></head><body>` +
    "<header><div class=\"wrap\">" +
    "<div class=\"brand\">MyMoneyDecoder</div>" +
    "<div class=\"tagline\">Decode Money. Design Freedom.</div>" +
    "<div class=\"site\">mymoneydecoder.com</div>" +
    "</div></header>" +
    "<main class=\"wrap\">" +
    `<h1>${escapeHtml(spec.title)}</h1>` +
    `<p class="date">${escapeHtml(date)}</p>` +
    renderExportBlocks(parseExportLines(spec.lines)) +
    "<footer>" +
    `<p>${escapeHtml(EXPORT_DISCLAIMER)}</p>` +
    `<p>Generated on ${escapeHtml(date)} · mymoneydecoder.com</p>` +
    "</footer></main></body></html>"
  );
}

// ---- PNG export (Canvas 2D, no dependencies) ---------------------------
// The same summary as buildExportHtml, drawn onto a canvas at 2x scale
// with the same brand tokens. Layout is a single pass over the parsed
// blocks: wrapping uses ctx.measureText, ops are collected with absolute
// positions, the canvas is then sized to the measured height, and the
// ops are drawn. Reuses parseExportLines, so PNG and HTML render
// identical blocks — keep in sync with the plain-HTML calculators'
// buildSummaryPng in app.js.
export const PNG_EXPORT_WIDTH = 960;
export const PNG_EXPORT_SCALE = 2;

const PNG_FONT_FAMILY =
  '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const PNG_NAVY = TOKENS.navy;
const PNG_IVORY = TOKENS.ivory;
const PNG_GOLD = TOKENS.gold;
const PNG_SLATE = TOKENS.slate;
const PNG_WHITE = TOKENS.white;
const PNG_SEPARATOR = "#E8E4DA";
const PNG_FOOTER_LINE = TOKENS.sage;
const PNG_PAD_X = 48;
const PNG_CONTENT_W = 864;
const PNG_CONTENT_RIGHT = PNG_PAD_X + PNG_CONTENT_W;
const PNG_HEADER_H = 150;

type PngOp =
  | { kind: "rect"; x: number; y: number; w: number; h: number; fill: string }
  | {
      kind: "text";
      x: number;
      y: number;
      text: string;
      font: string;
      fill: string;
      alpha?: number;
    };
type PngRun = { text: string; bold: boolean };

function pngFont(size: number, bold: boolean): string {
  return `${bold ? "700 " : ""}${size}px ${PNG_FONT_FAMILY}`;
}

function pngMeasure(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
): number {
  ctx.font = font;
  return ctx.measureText(text).width;
}

// Greedy word wrap with bold-aware runs; a single word wider than the
// line is hard-split by characters so nothing can overflow the canvas.
function pngWrapRich(
  ctx: CanvasRenderingContext2D,
  runs: PngRun[],
  fontSize: number,
  maxWidth: number,
): PngRun[][] {
  const words: PngRun[] = [];
  for (const run of runs) {
    for (const w of run.text.split(/\s+/)) {
      if (w !== "") words.push({ text: w, bold: run.bold });
    }
  }
  const lines: PngRun[][] = [];
  let line: PngRun[] = [];
  let width = 0;
  let wi = 0;
  while (wi < words.length) {
    const word = words[wi];
    const font = pngFont(fontSize, word.bold);
    const ww = pngMeasure(ctx, word.text, font);
    if (line.length === 0 && ww > maxWidth) {
      let rest = word.text;
      while (rest !== "") {
        let take = 0;
        for (let k = 1; k <= rest.length; k++) {
          if (pngMeasure(ctx, rest.slice(0, k), font) <= maxWidth) take = k;
          else break;
        }
        if (take === 0) take = 1;
        lines.push([{ text: rest.slice(0, take), bold: word.bold }]);
        rest = rest.slice(take);
      }
      wi++;
      continue;
    }
    const gap = line.length === 0 ? 0 : pngMeasure(ctx, " ", font);
    if (line.length > 0 && width + gap + ww > maxWidth) {
      lines.push(line);
      line = [];
      width = 0;
      continue;
    }
    line.push(word);
    width += (line.length === 1 ? 0 : gap) + ww;
    wi++;
  }
  if (line.length > 0) lines.push(line);
  return lines;
}

// Single-style wrap: one fillText per line.
function pngWrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontSize: number,
  bold: boolean,
  maxWidth: number,
): string[] {
  return pngWrapRich(ctx, [{ text, bold }], fontSize, maxWidth).map((line) =>
    line.map((w) => w.text).join(" "),
  );
}

// Draw one wrapped rich line, grouping same-bold words into one fillText
// per segment (bold label, then regular value).
function pngDrawRichLine(
  ctx: CanvasRenderingContext2D,
  ops: PngOp[],
  line: PngRun[],
  x: number,
  baselineY: number,
  fontSize: number,
  fill: string,
): void {
  let cx = x;
  let i = 0;
  while (i < line.length) {
    const bold = line[i].bold;
    let j = i;
    let text = "";
    while (j < line.length && line[j].bold === bold) {
      text += (text === "" ? "" : " ") + line[j].text;
      j++;
    }
    const font = pngFont(fontSize, bold);
    if (text !== "") {
      ops.push({ kind: "text", x: cx, y: baselineY, text, font, fill });
    }
    cx += pngMeasure(ctx, text, font);
    if (j < line.length) {
      cx += pngMeasure(ctx, " ", pngFont(fontSize, line[j].bold));
    }
    i = j;
  }
}

// Lay out the summary into draw ops (rects + texts with absolute
// positions) and the total height in logical pixels. The background and
// header-band rects are prepended once the height is known.
function buildPngOps(
  ctx: CanvasRenderingContext2D,
  title: string,
  lines: string[],
  date: string,
): { ops: PngOp[]; height: number } {
  const ops: PngOp[] = [];
  const blocks = parseExportLines(lines);

  // Header text (navy band + ivory page rects prepended at the end).
  ops.push({
    kind: "text",
    x: PNG_PAD_X,
    y: 62,
    text: "MyMoneyDecoder",
    font: pngFont(40, true),
    fill: PNG_WHITE,
  });
  ops.push({
    kind: "text",
    x: PNG_PAD_X,
    y: 94,
    text: "Decode Money. Design Freedom.",
    font: pngFont(20, false),
    fill: PNG_WHITE,
    alpha: 0.92,
  });
  ops.push({
    kind: "text",
    x: PNG_PAD_X,
    y: 124,
    text: "mymoneydecoder.com",
    font: pngFont(17, false),
    fill: PNG_GOLD,
  });

  let y = PNG_HEADER_H + 36;

  // Title + date.
  ops.push({
    kind: "text",
    x: PNG_PAD_X,
    y: y + 34,
    text: title,
    font: pngFont(34, true),
    fill: PNG_NAVY,
  });
  y += 46;
  ops.push({
    kind: "text",
    x: PNG_PAD_X,
    y: y + 17,
    text: date,
    font: pngFont(17, false),
    fill: PNG_SLATE,
  });
  y += 26;
  y += 24;

  for (const block of blocks) {
    if (block.kind === "results") {
      const hasRows = block.rows.some((row) => "label" in row);
      if (hasRows) {
        const cardTop = y;
        const cardOpIndex = ops.length;
        const innerX = PNG_PAD_X + 24;
        const innerRight = PNG_CONTENT_RIGHT - 24;
        const innerW = innerRight - innerX;
        y += 16;
        for (let r = 0; r < block.rows.length; r++) {
          const row = block.rows[r];
          if ("label" in row) {
            const labelLines = pngWrap(ctx, row.label, 20, true, 408);
            let labelW = 0;
            for (const l of labelLines) {
              labelW = Math.max(
                labelW,
                pngMeasure(ctx, l, pngFont(20, true)),
              );
            }
            const valueMaxW = Math.max(200, innerW - labelW - 24);
            const valueLines = pngWrap(ctx, row.value, 20, false, valueMaxW);
            const rowH =
              Math.max(labelLines.length, valueLines.length) * 30;
            for (let i = 0; i < labelLines.length; i++) {
              if (labelLines[i] !== "") {
                ops.push({
                  kind: "text",
                  x: innerX,
                  y: y + 20 + i * 30,
                  text: labelLines[i],
                  font: pngFont(20, true),
                  fill: PNG_NAVY,
                });
              }
            }
            for (let i = 0; i < valueLines.length; i++) {
              if (valueLines[i] !== "") {
                const w = pngMeasure(ctx, valueLines[i], pngFont(20, false));
                ops.push({
                  kind: "text",
                  x: innerRight - w,
                  y: y + 20 + i * 30,
                  text: valueLines[i],
                  font: pngFont(20, false),
                  fill: PNG_NAVY,
                });
              }
            }
            y += rowH;
          } else {
            const paraLines = pngWrap(ctx, row.text, 20, false, innerW);
            for (let i = 0; i < paraLines.length; i++) {
              if (paraLines[i] !== "") {
                ops.push({
                  kind: "text",
                  x: innerX,
                  y: y + 20 + i * 30,
                  text: paraLines[i],
                  font: pngFont(20, false),
                  fill: PNG_NAVY,
                });
              }
            }
            y += paraLines.length * 30;
          }
          if (r < block.rows.length - 1) {
            y += 8;
            ops.push({
              kind: "rect",
              x: innerX,
              y,
              w: innerW,
              h: 1,
              fill: PNG_SEPARATOR,
            });
            y += 8;
          }
        }
        y += 16;
        ops.splice(
          cardOpIndex,
          0,
          {
            kind: "rect",
            x: PNG_PAD_X,
            y: cardTop,
            w: PNG_CONTENT_W,
            h: y - cardTop,
            fill: PNG_WHITE,
          },
          {
            kind: "rect",
            x: PNG_PAD_X,
            y: cardTop,
            w: 6,
            h: y - cardTop,
            fill: PNG_GOLD,
          },
        );
        y += 28;
      } else {
        for (const row of block.rows) {
          if (!("text" in row) || row.text === "") continue;
          const paraLines = pngWrap(ctx, row.text, 20, false, PNG_CONTENT_W);
          for (let i = 0; i < paraLines.length; i++) {
            if (paraLines[i] !== "") {
              ops.push({
                kind: "text",
                x: PNG_PAD_X,
                y: y + 20 + i * 30,
                text: paraLines[i],
                font: pngFont(20, false),
                fill: PNG_NAVY,
              });
            }
          }
          y += paraLines.length * 30 + 6;
        }
        y += 28;
      }
      continue;
    }
    // Section.
    if (block.heading !== "") {
      y += 12;
      ops.push({
        kind: "text",
        x: PNG_PAD_X,
        y: y + 24,
        text: block.heading,
        font: pngFont(24, true),
        fill: PNG_NAVY,
      });
      y += 34;
    }
    for (const item of block.items) {
      const runs: PngRun[] =
        "label" in item
          ? [
              { text: `${item.label}:`, bold: true },
              { text: ` ${item.value}`, bold: false },
            ]
          : [{ text: item.text, bold: false }];
      const wrapped = pngWrapRich(ctx, runs, 19, PNG_CONTENT_W - 24);
      for (let li = 0; li < wrapped.length; li++) {
        const baselineY = y + 19 + li * 28;
        if (li === 0) {
          ops.push({
            kind: "text",
            x: PNG_PAD_X,
            y: baselineY,
            text: "•",
            font: pngFont(19, false),
            fill: PNG_NAVY,
          });
        }
        pngDrawRichLine(ctx, ops, wrapped[li], PNG_PAD_X + 24, baselineY, 19, PNG_NAVY);
      }
      y += wrapped.length * 28 + 8;
    }
    y += 20;
  }

  // Footer.
  y += 32;
  ops.push({
    kind: "rect",
    x: PNG_PAD_X,
    y,
    w: PNG_CONTENT_W,
    h: 1,
    fill: PNG_FOOTER_LINE,
  });
  y += 20;
  const disclaimerLines = pngWrap(ctx, EXPORT_DISCLAIMER, 16, false, PNG_CONTENT_W);
  for (let i = 0; i < disclaimerLines.length; i++) {
    if (disclaimerLines[i] !== "") {
      ops.push({
        kind: "text",
        x: PNG_PAD_X,
        y: y + 16 + i * 24,
        text: disclaimerLines[i],
        font: pngFont(16, false),
        fill: PNG_SLATE,
      });
    }
  }
  y += disclaimerLines.length * 24;
  y += 10;
  ops.push({
    kind: "text",
    x: PNG_PAD_X,
    y: y + 16,
    text: `Generated on ${date} · mymoneydecoder.com`,
    font: pngFont(16, false),
    fill: PNG_SLATE,
  });
  y += 16;
  y += 40;

  ops.unshift(
    {
      kind: "rect",
      x: 0,
      y: 0,
      w: PNG_EXPORT_WIDTH,
      h: y,
      fill: PNG_IVORY,
    },
    {
      kind: "rect",
      x: 0,
      y: 0,
      w: PNG_EXPORT_WIDTH,
      h: PNG_HEADER_H,
      fill: PNG_NAVY,
    },
  );
  return { ops, height: y };
}

// Render the summary onto a caller-supplied canvas at 2x scale.
// Returns false (never throws) when there is no 2D context.
export function renderExportPng(
  spec: ExportSpec,
  canvas: HTMLCanvasElement,
): boolean {
  try {
    if (!canvas || typeof canvas.getContext !== "function") return false;
    const measureCtx = canvas.getContext("2d");
    if (!measureCtx) return false;
    const date = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const { ops, height } = buildPngOps(
      measureCtx,
      spec.title,
      spec.lines,
      date,
    );
    canvas.width = PNG_EXPORT_WIDTH * PNG_EXPORT_SCALE;
    canvas.height = Math.ceil(height) * PNG_EXPORT_SCALE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.scale(PNG_EXPORT_SCALE, PNG_EXPORT_SCALE);
    for (const op of ops) {
      if (op.kind === "rect") {
        ctx.fillStyle = op.fill;
        ctx.fillRect(op.x, op.y, op.w, op.h);
      } else {
        ctx.font = op.font;
        ctx.fillStyle = op.fill;
        ctx.globalAlpha = op.alpha ?? 1;
        ctx.fillText(op.text, op.x, op.y);
        ctx.globalAlpha = 1;
      }
    }
    return true;
  } catch {
    return false;
  }
}

// Download the summary as a PNG file (same Blob + anchor pattern as
// downloadText). The filename is the HTML filename with .html → .png.
export function downloadExportPng(spec: ExportSpec): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      if (typeof document === "undefined" || typeof Blob === "undefined") {
        resolve(false);
        return;
      }
      const canvas = document.createElement("canvas");
      if (!renderExportPng(spec, canvas)) {
        resolve(false);
        return;
      }
      if (typeof canvas.toBlob !== "function") {
        resolve(false);
        return;
      }
      canvas.toBlob((blob) => {
        try {
          if (!blob) {
            resolve(false);
            return;
          }
          if (typeof window === "undefined") {
            resolve(false);
            return;
          }
          const filename = spec.filename.replace(/\.html$/, ".png");
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.setTimeout(() => window.URL.revokeObjectURL(url), 500);
          resolve(true);
        } catch {
          resolve(false);
        }
      }, "image/png");
    } catch {
      resolve(false);
    }
  });
}

export function downloadText(
  filename: string,
  text: string,
  mime = "text/plain;charset=utf-8",
): boolean {
  try {
    if (typeof Blob === "undefined") return false;
    if (typeof window === "undefined" || !document || !document.body)
      return false;
    const blob = new Blob([text], { type: mime });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => window.URL.revokeObjectURL(url), 500);
    return true;
  } catch {
    return false;
  }
}

export async function copyText(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard?.writeText
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
  try {
    if (typeof document === "undefined" || !document.body) return false;
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * "Take your plan with you" — the same card on every calculator's
 * results step. The export is built fresh on every click, so it always
 * reflects the numbers on screen right now. Clear all resets the page's
 * fields to their defaults; the inline note confirms each action and
 * clears after a few seconds (never alert()).
 */
export function ExportCard({
  buildExport,
  onClearAll,
  calculatorType,
  plain = false,
}: {
  buildExport: () => ExportSpec | null;
  onClearAll: () => void;
  /**
   * Which calculator this card belongs to (e.g. "comprehensive" for
   * FIRE, "simple" for Freedom) — carried on the file_download event
   * so exports are attributable. The cash planner has no ExportCard.
   */
  calculatorType?: CalculatorType;
  /** Render without card/visible heading, inside a disclosure. */
  plain?: boolean;
}) {
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState(false);
  const timer = useRef<number | null>(null);
  // Clear all is two-tap: the first tap arms it, the second (within
  // a few seconds) clears. A stray tap never wipes the visitor's
  // figures.
  const [confirmClear, setConfirmClear] = useState(false);
  const clearTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      if (clearTimer.current !== null)
        window.clearTimeout(clearTimer.current);
    };
  }, []);

  function showNote(message: string, isError = false) {
    setNote(message);
    setNoteError(isError);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setNote("");
      setNoteError(false);
    }, 3500);
  }

  /** file_download fires only when the download actually started. */
  function trackExportDownload(spec: ExportSpec, extension: string) {
    trackFileDownload({
      file_name: spec.filename,
      file_extension: extension,
      ...(calculatorType ? { calculator_type: calculatorType } : {}),
    });
  }

  function handleDownload() {
    const spec = buildExport();
    if (!spec) return;
    if (
      downloadText(
        spec.filename,
        buildExportHtml(spec),
        "text/html;charset=utf-8",
      )
    ) {
      trackExportDownload(spec, "html");
      showNote("Downloaded ✓");
    } else {
      showNote("Download did not start — try Copy instead.", true);
    }
  }

  async function handleCopy() {
    const spec = buildExport();
    if (!spec) return;
    const ok = await copyText(buildExportText(spec));
    showNote(
      ok ? "Copied ✓" : "Copy failed — select the text manually.",
      !ok,
    );
  }

  async function handleDownloadPng() {
    const spec = buildExport();
    if (!spec) return;
    const ok = await downloadExportPng(spec);
    if (ok) trackExportDownload(spec, "png");
    showNote(
      ok ? "Downloaded ✓" : "Download did not start — try Download instead.",
      !ok,
    );
  }

  function handleClearAll() {
    if (!confirmClear) {
      setConfirmClear(true);
      showNote("Tap Clear all again to confirm — this erases all your figures.");
      if (clearTimer.current !== null)
        window.clearTimeout(clearTimer.current);
      clearTimer.current = window.setTimeout(
        () => setConfirmClear(false),
        5000,
      );
      return;
    }
    if (clearTimer.current !== null) window.clearTimeout(clearTimer.current);
    setConfirmClear(false);
    onClearAll();
    showNote("Cleared ✓");
  }

  return (
    <div
      className={
        plain ? "" : "mt-4 rounded-xl border border-sage bg-white px-5 py-4"
      }
    >
      <h3
        className={
          plain ? "sr-only" : "font-display text-lg font-bold text-navy"
        }
      >
        Take your plan with you
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-slate">
        Want to keep this? Your summary has your inputs, your results and
        the assumptions behind them — download it or copy it. It&apos;s made
        right here in your browser.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className={buttonClasses({ variant: "gold", size: "md", className: "pressable" })}
        >
          <DownloadIcon className="mr-2 inline-block align-[-3px]" />
          Download summary
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className={buttonClasses({ variant: "secondary", size: "md", className: "pressable" })}
        >
          <CopyIcon className="mr-2 inline-block align-[-3px]" />
          Copy summary
        </button>
        <button
          type="button"
          onClick={handleDownloadPng}
          className={buttonClasses({ variant: "secondary", size: "md", className: "pressable" })}
        >
          <ImageIcon className="mr-2 inline-block align-[-3px]" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={handleClearAll}
          title="Reset this calculator to its defaults"
          className="rounded-full border border-sage/60 bg-transparent px-7 py-3 font-display text-base font-bold text-slate pressable hover:border-slate hover:text-navy"
        >
          <ResetIcon className="mr-2 inline-block align-[-3px]" />
          {confirmClear ? "Tap again to clear" : "Clear all"}
        </button>
        <span
          role="status"
          aria-live="polite"
          className={`text-sm font-bold ${noteError ? "text-navy" : "text-emerald-dark"}`}
        >
          {note}
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-slate">
        Your inputs stay in your browser and are never sent to us, and
        your typed figures, name and email are never included in
        analytics. Analytics records usage events (such as starting and
        finishing a tool) and, for some calculators, a banded result —
        such as a score band or a broad range, never exact figures. Accepting analytics cookies ties that record to a
 cookie identifier; if you decline, Google may still receive
        limited cookieless signals, and Vercel Analytics records page
        views either way. See our{" "}
        <Link
          href="/legal/privacy"
          className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
