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

export function downloadText(filename: string, text: string): boolean {
  try {
    if (typeof Blob === "undefined") return false;
    if (typeof window === "undefined" || !document || !document.body)
      return false;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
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
    if (downloadText(spec.filename, buildExportText(spec))) {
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
