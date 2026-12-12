/**
 * Wizard — shared stepper + step navigation.
 *
 * Extracted from the wizard pattern in components/FreedomCalculator.tsx
 * (step union type, numbered `<ol>` stepper, Back/Continue) so the
 * Blueprint questionnaire is the second user of the pattern, not a
 * third inline copy. The free calculators are NOT refactored onto it
 * — their behaviour is left untouched.
 *
 * Preserved from the free calculator, verbatim in look and behaviour:
 * numbered circles (7×7, rounded-full), completed/current =
 * bg-emerald text-ivory, upcoming = bg-sage/60 text-navy, `›`
 * separators, `aria-label` on the list, `aria-live="polite"` progress
 * text, Back/Continue button classes and chevron icons. Stepper items
 * are not clickable — navigation is only via Back/Continue.
 *
 * Parametrised (the free calculator hard-codes these): step count and
 * labels, the final-step label, the time estimate, the Continue
 * label per step, and — unlike the free calculator, which never
 * validates — whether Continue is allowed (`canContinue` + an
 * `onNextBlocked` hook so the parent can show inline errors).
 */

import type { ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { buttonClasses } from "@/lib/button-classes";

export interface WizardProps {
  /** Step labels in order, e.g. ["Profile", "Assets", …]. */
  steps: string[];
  /** Current step, 1-based. */
  currentStep: number;
  /** Label for the step after the last one (e.g. "Review"), or null for none. */
  finalStepLabel?: string | null;
  /** Time estimate shown in the progress line, e.g. "About 5–8 minutes". */
  estimate?: string;
  /** Called when Back is pressed. Null/undefined hides the Back button (first step). */
  onBack?: (() => void) | null;
  /** Called when Continue is pressed and `canContinue` is true. */
  onNext: () => void;
  /** Label for the forward button. */
  nextLabel: string;
  /** When false, Continue still renders but calls `onNextBlocked` instead of `onNext`. */
  canContinue?: boolean;
  /** Called instead of `onNext` when Continue is pressed while blocked (show errors). */
  onNextBlocked?: () => void;
  /** Hide the forward button entirely (e.g. the review step, the last step of the flow). */
  hideNext?: boolean;
  children: ReactNode;
}

export default function Wizard({
  steps,
  currentStep,
  finalStepLabel = null,
  estimate,
  onBack,
  onNext,
  nextLabel,
  canContinue = true,
  onNextBlocked,
  hideNext = false,
  children,
}: WizardProps) {
  const totalSteps = steps.length + (finalStepLabel ? 1 : 0);
  const inFinalStep =
    finalStepLabel !== null && currentStep === totalSteps;
  const progressText = inFinalStep
    ? finalStepLabel
    : `Step ${currentStep} of ${steps.length} — ${steps[currentStep - 1] ?? ""}`;

  function handleNext(): void {
    if (canContinue) {
      onNext();
    } else if (onNextBlocked) {
      onNextBlocked();
    }
  }

  return (
    <div>
      <p className="text-sm font-bold text-slate" aria-live="polite">
        {progressText}
        {estimate ? (
          <>
            {" · "}
            {estimate}
          </>
        ) : null}
      </p>
      <ol
        aria-label="Questionnaire steps"
        className="mt-3 hidden flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate sm:flex"
      >
        {steps.map((label, index) => {
          const n = index + 1;
          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  currentStep >= n
                    ? "bg-emerald-dark text-ivory"
                    : "bg-sage/60 text-navy"
                }`}
              >
                {n}
              </span>
              <span className={currentStep >= n ? "text-navy" : ""}>
                {label}
              </span>
              {n < totalSteps && (
                <span aria-hidden="true" className="text-slate/40">
                  ›
                </span>
              )}
            </li>
          );
        })}
        {finalStepLabel ? (
          <li className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full ${
                inFinalStep ? "bg-emerald-dark text-ivory" : "bg-sage/60 text-navy"
              }`}
            >
              {totalSteps}
            </span>
            <span className={inFinalStep ? "text-navy" : ""}>
              {finalStepLabel}
            </span>
          </li>
        ) : null}
      </ol>

      {children}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={buttonClasses({ variant: "secondary", size: "lg", fullWidth: true, className: "pressable sm:w-auto" })}
          >
            <ChevronLeftIcon className="mr-2 inline-block align-[-3px]" />
            Back
          </button>
        ) : null}
        {hideNext ? null : (
          <button
            type="button"
            onClick={handleNext}
            className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true, className: "pressable sm:ml-auto sm:w-auto" })}
          >
            {nextLabel}
            <ChevronRightIcon className="ml-2 inline-block align-[-3px]" />
          </button>
        )}
      </div>
    </div>
  );
}
