import {
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import Tooltip from "@/components/calculator/Tooltip";

/**
 * CalculatorField — the shared input wrapper for every calculator
 * (2.0 spec §6E: clear input descriptions and grouping, tooltips,
 * accessible labels, validation messages).
 *
 * Every field gets the same shape: a label, an optional plain-language
 * description, an optional tooltip for the term, and an error message
 * when validation fails. The error is wired to the input with
 * aria-describedby and aria-invalid, so it is announced with the field.
 * A slider field can also pass `trailing` — its live display value,
 * shown to the right of the label (the value itself is not part of the
 * label, so the accessible name never changes as the slider moves).
 * An empty field is never auto-zeroed by this wrapper — it only
 * presents the input; the calculator decides what an empty field means.
 * The tooltip sits beside the label, not inside it: a button inside a
 * <label> can activate the label on click, focusing the input and
 * closing the popup via blur. Token classes only; no new colours.
 */

export default function CalculatorField({
  id,
  label,
  description,
  tooltipTerm,
  tooltip,
  error,
  optional = false,
  trailing,
  badge,
  children,
}: {
  /** The input's id; the label points at it. */
  id: string;
  /** The field label. */
  label: string;
  /** Plain-language description of what to enter and why. */
  description?: string;
  /** Term explained by the tooltip next to the label. */
  tooltipTerm?: string;
  /** The tooltip explanation (shown only with tooltipTerm). */
  tooltip?: ReactNode;
  /** Validation message; shown with role="alert" when present. */
  error?: string;
  /** Whether the field may be left empty. */
  optional?: boolean;
  /** Content shown to the right of the label, e.g. a slider's live value. */
  trailing?: ReactNode;
  /** Optional small label rendered beside the field label, e.g. the
      "From your homepage check" badge for carried-forward values. */
  badge?: ReactNode;
  /** The input element. */
  children: ReactNode;
}) {
  const describedBy = [
    description ? `${id}-description` : null,
    error ? `${id}-error` : null,
  ]
    .filter((part): part is string => part !== null)
    .join(" ");

  const input = isValidElement(children)
    ? cloneElement(children as ReactElement<HTMLAttributes<HTMLElement>>, {
        "aria-describedby": describedBy === "" ? undefined : describedBy,
        "aria-invalid": error !== undefined,
      })
    : children;

  const labelElement = (
    <span className="inline-flex flex-wrap items-baseline">
      <label
        htmlFor={id}
        className="font-display text-base font-bold text-navy"
      >
        {label}
        {optional && (
          <span className="ml-2 rounded-full bg-sage/60 px-2 py-0.5 text-xs font-bold text-navy">
            Optional
          </span>
        )}
      </label>
      {badge}
      {tooltipTerm !== undefined && tooltip !== undefined && (
        <Tooltip term={tooltipTerm}>{tooltip}</Tooltip>
      )}
    </span>
  );

  return (
    <div>
      {trailing !== undefined ? (
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          {labelElement}
          {trailing}
        </div>
      ) : (
        labelElement
      )}
      {description !== undefined && (
        <p id={`${id}-description`} className="mt-1 text-sm text-slate">
          {description}
        </p>
      )}
      <div className="mt-2">{input}</div>
      {error !== undefined && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-sm font-bold text-navy"
        >
          {error}
        </p>
      )}
    </div>
  );
}
