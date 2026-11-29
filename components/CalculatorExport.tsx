"use client";

import { useEffect, useRef, useState } from "react";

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
body{margin:0;background:#F7F6F1;color:#10233E;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.6}
header{background:#10233E;color:#fff;padding:28px 0}
.brand{font-size:26px;font-weight:800}
.tagline{font-size:15px;margin-top:2px;opacity:.92}
.site{font-size:13px;margin-top:6px;color:#C5A66A}
.wrap{max-width:680px;margin:0 auto;padding-left:20px;padding-right:20px}
main.wrap{padding-top:28px;padding-bottom:40px}
h1{font-size:26px;line-height:1.25;margin:0 0 4px}
.date{color:#334155;font-size:14px;margin:0 0 20px}
.card{background:#fff;border-left:4px solid #C5A66A;border-radius:8px;padding:8px 20px;margin:0 0 24px}
.card p{margin:10px 0}
.row{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-bottom:1px solid #E8E4DA}
.row:last-child{border-bottom:0}
.row .label{font-weight:700}
.row .value{flex:1;min-width:0;text-align:right}
h2{font-size:18px;margin:28px 0 8px}
ul{margin:0 0 8px;padding-left:20px}
li{margin:6px 0}
footer{margin-top:32px;padding-top:16px;border-top:1px solid #DCE9E1;font-size:13px;color:#334155}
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
}: {
  buildExport: () => ExportSpec | null;
  onClearAll: () => void;
}) {
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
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

  function handleClearAll() {
    onClearAll();
    showNote("Cleared ✓");
  }

  return (
    <div className="mt-4 rounded-xl border border-sage bg-white px-5 py-4">
      <h3 className="font-display text-lg font-bold text-navy">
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
          className="rounded-full bg-gold px-7 py-3 font-display text-base font-bold text-navy transition-colors hover:bg-gold/85"
        >
          Download summary
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-full border border-sage bg-white px-7 py-3 font-display text-base font-bold text-navy transition-colors hover:border-navy"
        >
          Copy summary
        </button>
        <button
          type="button"
          onClick={handleClearAll}
          title="Reset this calculator to its defaults"
          className="rounded-full border border-sage/60 bg-transparent px-7 py-3 font-display text-base font-bold text-slate transition-colors hover:border-slate hover:text-navy"
        >
          Clear all
        </button>
        <span
          role="status"
          aria-live="polite"
          className={`text-sm font-bold ${noteError ? "text-navy" : "text-emerald"}`}
        >
          {note}
        </span>
      </div>
      <p className="mt-3 text-xs text-slate">
        Your numbers stay in your browser — nothing is sent anywhere.
      </p>
    </div>
  );
}
