/**
 * Client storage for the Blueprint questionnaire.
 *
 * First localStorage use in this repo (no existing key convention —
 * see PHASE2-MAPPING.md §3.3). Two namespaced keys:
 *
 * - `mmd-blueprint-carryforward-v1`: written once by the free
 *   calculator's "Continue to your Blueprint" offer, read once by
 *   the questionnaire on entry. The questionnaire owns the data
 *   after that and never re-reads the key.
 * - `mmd-blueprint-draft-v1`: the questionnaire draft, saved on
 *   every change so a refresh does not lose progress; cleared on
 *   submit for generation (Phase 3) and by the explicit "delete my
 *   draft" / "start fresh" controls.
 *
 * Everything here is defensive: storage may be unavailable (private
 * mode, disabled cookies) and payloads are untrusted input — a
 * corrupt or wrong-shaped payload reads as `null`, never a crash.
 * No financial data goes in URLs, logs, or analytics — only these
 * two browser-local keys.
 */

export const CARRYFORWARD_KEY = "mmd-blueprint-carryforward-v1";
export const DRAFT_KEY = "mmd-blueprint-draft-v1";

export function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* Storage unavailable — nothing to remove. */
  }
}

/** Parse a stored JSON payload, or `null` when it is missing/corrupt/not an object. */
export function parseStoredJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}
