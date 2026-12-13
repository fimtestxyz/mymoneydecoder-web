import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { MAX_MONEY_INPUT } from "@/lib/money-limits";

/**
 * MoneyInput — a money / percent field with a per-field clear (×) button.
 *
 * Behaviour (mirrors the plain-HTML sister calculators):
 * - Money inputs are type="text" with inputMode="decimal" so thousands
 *   separators can be shown while typing; age fields stay type="number"
 *   and are not this component.
 * - Thousands separators appear as the user types (caret-safe), decimals
 *   are untouched ("5.5" stays "5.5", "5." stays "5."), and blur formats
 *   as a backstop. Entry is strict (see parseMoneyText): digits, commas,
 *   spaces, an "S$" prefix and one decimal point are accepted; anything
 *   else rejects the whole edit and restores the previous display, so a
 *   paste like "1e6" or "5k" never silently becomes a different number.
 * - The × sits inside the right end of the field and shows only while
 *   the field has a value. One tap empties the display, resets the value
 *   to 0 (the engine-neutral value), and focuses the field so the user
 *   can type their own number straight away. The × is 44×44px (Free
 *   Basic Freedom Score redesign Phase 2, spec Part 15 minimum touch
 *   target); the input reserves pr-14 so the button never covers the
 *   entered value — at right-2 the 44px button spans 52px from the
 *   field's right edge, so the old pr-11 (44px) would have let a long
 *   value run under its edge.
 * - The input is uncontrolled from React's point of view (defaultValue
 *   + imperative DOM updates, exactly like the plain-JS version): that
 *   keeps the caret where the user is typing, with no commit lag. The
 *   display state below only drives the × visibility.
 * - Sync rule: the display follows the `value` prop EXCEPT a just-cleared
 *   empty display must not snap back to "0" — the effect below only
 *   re-syncs when the parsed display value differs from the prop value
 *   (an empty display parses to 0, so after a clear the two agree and
 *   the display stays empty; a slider move afterwards still re-syncs).
 */

// Thousands separators for display, e.g. 1250000 -> "1,250,000".
// String-based so decimals survive untouched and empty / partial input
// is never mangled.
export function fmtInput(value: number | string): string {
  if (value === null || value === undefined) return "";
  const s = String(value).replace(/,/g, "").trim();
  if (s === "" || s === "-" || s === "." || s === "-.") return s;
  const m = s.match(/^(-?)(\d*)(?:\.(\d*))?$/);
  if (!m) return s;
  const intPart = m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return m[1] + intPart + (m[3] !== undefined ? "." + m[3] : "");
}

/**
 * Strict money-text grammar: optional surrounding spaces, an
 * optional "S$" prefix, an optional leading minus, digits with
 * thousands commas / spaces, and at most one decimal point.
 * Anything else ("1e6", "5k", "1.2.3", a stray minus or a unicode
 * minus) is invalid as a whole — it must never be stripped down
 * into a different, plausible-looking number. Partial entry that
 * is on the way to a number ("", "-", ".", "-.", "S$", "5.") is
 * valid and parses to 0 / its integer part. Returns null for
 * invalid text so callers can reject the edit outright.
 */
const MONEY_TEXT_RE =
  /^\s*(?:S\$\s*)?-?(?:\d[\d, ]*)?(?:\.\d*)?\s*$/i;

export function parseMoneyText(text: string): number | null {
  const raw = String(text ?? "");
  if (!MONEY_TEXT_RE.test(raw)) return null;
  const clean = raw.replace(/S\$/i, "").replace(/[\s,]/g, "");
  if (clean === "" || clean === "-" || clean === "." || clean === "-.") {
    return 0;
  }
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

export function parseDisplay(text: string): number {
  // Strict: invalid text parses to 0 (the blank-equivalent), never
  // to a mangled number such as "1e6" -> 16 or "1.2.3" -> 1.2.
  return parseMoneyText(text) ?? 0;
}

function numbersEqual(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-9;
}

const DEFAULT_INPUT_CLASS =
  "w-full rounded-lg border border-sage bg-white px-4 py-3.5 text-lg text-navy focus:border-emerald-dark focus:outline-none";

type MoneyInputProps = {
  id?: string;
  /** Canonical value (S$ for money; a fraction such as 0.06 for %). */
  value: number;
  onChange: (value: number) => void;
  /** Used for the input's aria-label and the × button's aria-label. */
  ariaLabel: string;
  /** Classes for the wrapper div (default: relative, fills the row). */
  className?: string;
  /** Classes for the input itself (default: the standard field look). */
  inputClassName?: string;
  /** Display-space conversion (identity for money; v => v * 100 for %). */
  toDisplay?: (value: number) => number;
  fromDisplay?: (value: number) => number;
  /** Floor for the value; the × and typing both respect it (default 0). */
  min?: number;
  /**
   * Passed through to the input when a shared CalculatorField wraps this
   * input: the id(s) of the description / error the field announces.
   * CalculatorField's cloneElement also sets these on the wrapper, which
   * a component child drops — so callers that need the association on
   * the input itself pass it here explicitly.
   */
  ariaDescribedBy?: string;
  /** Whether the field currently fails validation (wired by CalculatorField). */
  ariaInvalid?: boolean;
  placeholder?: string;
  /**
   * Optional in-box adornment, e.g. "S$" for money fields (WP4). The
   * adornment is aria-hidden and pointer-events-none so taps land in
   * the input; the input reserves pl-12 so the entered value never
   * runs under it. Non-money usages (dependants count, percent
   * fields) pass no prefix and render exactly as before.
   */
  prefix?: string;
  /**
   * Called after the blur formatting, for callers that need to enforce
   * bounds once typing is finished (e.g. a minimum or range that must
   * not be applied per keystroke, which would corrupt fresh entry).
   */
  onBlur?: () => void;
};

export default function MoneyInput({
  id,
  value,
  onChange,
  ariaLabel,
  className = "relative flex-1",
  inputClassName = DEFAULT_INPUT_CLASS,
  toDisplay = (v) => v,
  fromDisplay = (v) => v,
  min = 0,
  placeholder,
  onBlur,
  ariaDescribedBy,
  ariaInvalid,
  prefix,
}: MoneyInputProps) {
  // Display text, kept in step with the DOM value (see the note above).
  // It only drives the × visibility; the input itself is uncontrolled.
  const [text, setText] = useState(() => fmtInput(toDisplay(value)));
  const inputRef = useRef<HTMLInputElement>(null);

  // Re-sync the display when the prop value changes elsewhere (a slider
  // move, a preset, Clear all, the income period toggle). The parsed
  // display value is compared in canonical space, so a just-cleared
  // empty display (parses to 0) is left alone when the value is 0.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const parsed = fromDisplay(parseDisplay(input.value));
    if (!numbersEqual(parsed, value)) {
      const formatted = fmtInput(toDisplay(value));
      input.value = formatted;
      setText(formatted);
    }
    // toDisplay / fromDisplay are stable in behaviour; re-running on
    // their identity would re-sync on every parent render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const parsed = parseMoneyText(raw);
    if (parsed === null) {
      // Reject the edit as a whole (typed or pasted): restore the
      // previous valid display and leave the value untouched, so
      // invalid text can never silently become a different number.
      input.value = text;
      try {
        const pos = Math.min(caret, text.length);
        input.setSelectionRange(pos, pos);
      } catch {
        /* selection APIs are best-effort here */
      }
      return;
    }
    const clean = raw.replace(/S\$/i, "").replace(/[\s,]/g, "");
    const formatted = fmtInput(clean);
    if (formatted !== raw) {
      // Caret: count typed (non-comma) characters before the caret in
      // the raw text, then find the same count in the formatted text,
      // so editing in the middle of a number does not jump to the end.
      const before = raw.slice(0, caret).replace(/[^0-9.\-]/g, "");
      let pos = 0;
      let seen = 0;
      while (pos < formatted.length && seen < before.length) {
        if (formatted[pos] !== ",") seen++;
        pos++;
      }
      input.value = formatted;
      try {
        input.setSelectionRange(pos, pos);
      } catch {
        /* selection APIs are best-effort here */
      }
    }
    setText(formatted);
    // Negative entry floors at `min` (default 0) exactly as before;
    // the leading minus is part of the grammar, so "-5" can never
    // flip sign into +5.
    onChange(
      Math.min(MAX_MONEY_INPUT, Math.max(min, fromDisplay(parsed))),
    );
  }

  function handleBlur() {
    const input = inputRef.current;
    if (!input) return;
    const formatted =
      parseMoneyText(input.value) === null
        ? fmtInput(toDisplay(value))
        : fmtInput(
            input.value.replace(/S\$/i, "").replace(/[\s,]/g, ""),
          );
    if (formatted !== input.value) input.value = formatted;
    setText(formatted);
    onBlur?.();
  }

  function handleClear() {
    const input = inputRef.current;
    if (input) input.value = "";
    setText("");
    onChange(fromDisplay(0));
    input?.focus();
  }

  return (
    <div className={className}>
      {prefix !== undefined && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-navy"
        >
          {prefix}
        </span>
      )}
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="decimal"
        defaultValue={fmtInput(toDisplay(value))}
        placeholder={placeholder}
        onChange={handleChange}
        onBlur={handleBlur}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        className={`${inputClassName} pr-14${prefix !== undefined ? " pl-12" : ""}`}
      />
      {text !== "" && (
        <button
          type="button"
          onClick={handleClear}
          aria-label={`Clear ${ariaLabel}`}
          title="Clear this value"
          className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-sage/70 text-xl leading-none text-slate hover:bg-sage hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          ×
        </button>
      )}
    </div>
  );
}
