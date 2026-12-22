/**
 * BlueprintMoneyField — a money / percent field that can tell "empty"
 * apart from "0".
 *
 * MoneyInput (components/MoneyInput.tsx) cannot do this: an empty
 * field parses to 0 and the × button *sets* 0, so a required field
 * left blank silently arrives as 0 and passes validation. This
 * wrapper keeps its own display text and commits `number | null` —
 * `null` while the field is empty — reusing MoneyInput's exported
 * `fmtInput` / `parseDisplay` helpers so the formatting (thousands
 * separators, caret-safe typing) matches the rest of the site.
 *
 * It also renders its own inline error text and wires
 * `aria-invalid` / `aria-describedby`, which MoneyInput has no slot
 * for. A negative value is committed as-is and rejected by the
 * questionnaire's validation with a named error — never silently
 * stripped to 0.
 */

"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { fmtInput, parseDisplay } from "@/components/MoneyInput";

export interface BlueprintMoneyFieldProps {
  id: string;
  label: string;
  /** `null` = not entered yet. */
  value: number | null;
  onChange: (value: number | null) => void;
  hint?: string;
  error?: string | null;
  /** Display-space conversion (identity for money; v => v * 100 for %). */
  toDisplay?: (value: number) => number;
  fromDisplay?: (value: number) => number;
  /** Prefix shown before the field ("S$" for money, none for %). */
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  /** Show S$0 as an empty field (placeholder only) so readers can
   *  type straight away instead of clearing a literal "0" first. */
  emptyWhenZero?: boolean;
}

export default function BlueprintMoneyField({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  toDisplay = (v) => v,
  fromDisplay = (v) => v,
  prefix = "S$",
  suffix,
  placeholder,
  emptyWhenZero = false,
}: BlueprintMoneyFieldProps) {
  const [text, setText] = useState(() =>
    value === null || (emptyWhenZero && value === 0)
      ? "" : fmtInput(toDisplay(value)),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  // Re-sync the display when the value changes elsewhere (prefill,
  // carry-forward, Clear all). A just-cleared empty display stays
  // empty while the value is null.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    if (value === null
        || (emptyWhenZero && value === 0
            && document.activeElement !== input)) {
      if (input.value !== "") {
        input.value = "";
        setText("");
      }
      return;
    }
    const formatted = fmtInput(toDisplay(value));
    if (input.value !== formatted) {
      input.value = formatted;
      setText(formatted);
    }
    // toDisplay / fromDisplay are stable in behaviour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const clean = raw.replace(/[^0-9.\-]/g, "");
    const formatted = fmtInput(clean);
    if (formatted !== raw) {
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
    if (formatted === "" || formatted === "-" || formatted === ".") {
      onChange(null);
      return;
    }
    const parsed = fromDisplay(parseDisplay(formatted));
    if (!Number.isFinite(parsed)) {
      onChange(null);
      return;
    }
    // Commit the parsed number as-is — including a negative, which
    // the questionnaire's validation rejects with a named error
    // ("must not be negative") rather than silently stripping it.
    onChange(parsed);
  }

  function handleBlur() {
    const input = inputRef.current;
    if (!input) return;
    const formatted = fmtInput(input.value.replace(/[^0-9.\-]/g, ""));
    if (formatted !== input.value) input.value = formatted;
    setText(formatted);
  }

  function handleClear() {
    const input = inputRef.current;
    if (input) input.value = "";
    setText("");
    onChange(null);
    input?.focus();
  }

  const describedBy = [
    hint ? hintId : null,
    error ? errorId : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label
        htmlFor={id}
        className="font-display text-base font-bold text-navy"
      >
        {label}
      </label>
      {hint ? (
        <p id={hintId} className="mt-1 text-sm text-slate">
          {hint}
        </p>
      ) : null}
      <div className="mt-3 flex items-center gap-2">
        {prefix ? (
          <span aria-hidden="true" className="text-lg font-bold text-navy">
            {prefix}
          </span>
        ) : null}
        <div className="relative flex-1">
          <input
            ref={inputRef}
            id={id}
            type="text"
            inputMode="decimal"
            defaultValue={value === null || (emptyWhenZero && value === 0)
              ? "" : fmtInput(toDisplay(value))}
            placeholder={placeholder}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-label={label}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy || undefined}
            className={`w-full rounded-lg border bg-white px-4 py-3.5 pr-11 text-lg text-navy focus:outline-none ${
              error
                ? "border-error focus:border-error"
                : "border-sage focus:border-emerald-dark"
            }`}
          />
          {text !== "" && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={`Clear ${label}`}
              title="Clear this value"
              className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-sage/70 text-lg leading-none text-slate hover:bg-sage hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              ×
            </button>
          )}
        </div>
        {suffix ? (
          <span aria-hidden="true" className="text-lg font-bold text-navy">
            {suffix}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-sm font-bold text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
