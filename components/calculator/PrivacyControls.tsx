"use client";

import { useEffect, useState } from "react";
import {
  CARRYFORWARD_KEY,
  removeStorage,
} from "@/lib/blueprint-questionnaire/storage";
import { buttonClasses } from "@/lib/button-classes";

/**
 * "Clear my data" broadcast. A calculator with a debounced draft
 * save (the Freedom Calculator) listens for this and cancels any
 * pending write, so a clear cannot be undone a fraction of a second
 * later by a save that was already queued.
 */
export const CLEAR_SAVED_DATA_EVENT = "mmd:clear-saved-data";

/**
 * PrivacyControls — the shared privacy control for calculator pages.
 *
 * Typed figures are processed in the browser and never sent to
 * MyMoneyDecoder or included in analytics. Analytics records usage
 * events and banded results (score band / amount range / age decade)
 * regardless of the banner; accepting analytics cookies only ties
 * that record to a cookie identifier — declining leaves Google with
 * limited cookieless signals, and Vercel Analytics records page
 * views either way. The copy below says exactly that. Saving
 * differs by tool and the copy says which: the Freedom Calculator
 * saves a draft automatically (`automaticDraft` + its draft key),
 * Net Worth / Passive Income only after the reader switches saving
 * on, and the Footprint carry-forward is written when the reader
 * taps "Continue to your Footprint". This control shows what is
 * stored on this device and deletes it — "Clear my data".
 *
 * `draftKeys` lists the localStorage draft keys for the calculator
 * on the page; without it a saved draft would be invisible here and
 * the section would wrongly report that nothing is saved.
 */

export default function PrivacyControls({
  blueprintCarryforward = true,
  draftKeys = [],
  automaticDraft = false,
  plain = false,
}: {
  /**
   * Whether this calculator can write the Blueprint carry-forward
   * (only the Freedom Calculator does). False leaves the Blueprint
   * sentence out of the copy.
   */
  blueprintCarryforward?: boolean;
  /**
   * localStorage keys this calculator may have written when the reader
   * opted into "Save my entries on this device". When given, the
   * stored-state line reports a saved draft and "Clear my data"
   * removes it. Pages that never save a draft leave this out.
   */
  draftKeys?: string[];
  /**
   * True when the calculator saves its draft on this device
   * automatically as the reader types (the Freedom Calculator), as
   * opposed to only after an opt-in toggle (Net Worth, Passive
   * Income). The copy must say which one actually happens.
   */
  automaticDraft?: boolean;
  /** Render without card/visible heading, for use inside a disclosure. */
  plain?: boolean;
}) {
  const [stored, setStored] = useState<boolean | null>(null);
  const [draftStored, setDraftStored] = useState<boolean | null>(null);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    try {
      setStored(window.localStorage.getItem(CARRYFORWARD_KEY) !== null);
      setDraftStored(
        draftKeys.some(
          (key) => window.localStorage.getItem(key) !== null,
        ),
      );
    } catch {
      setStored(false);
      setDraftStored(false);
    }
    // draftKeys is a static prop per page; the check runs once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function clearMyData() {
    // Cancel any debounced draft save already queued by the
    // calculator above before removing the keys it would rewrite.
    window.dispatchEvent(new Event(CLEAR_SAVED_DATA_EVENT));
    removeStorage(CARRYFORWARD_KEY);
    draftKeys.forEach((key) => removeStorage(key));
    setStored(false);
    setDraftStored(false);
    setCleared(true);
  }

  return (
    <section
      aria-labelledby="privacy-controls-heading"
      className={
        plain
          ? ""
          : "mt-10 rounded-card border border-sage bg-white p-6 shadow-card sm:p-8"
      }
    >
      {!plain && (
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          Privacy
        </p>
      )}
      <h2
        id="privacy-controls-heading"
        className={
          plain
            ? "sr-only"
            : "mt-2 font-display text-2xl font-extrabold text-navy"
        }
      >
        Your figures stay yours
      </h2>
      <p
        className={`${plain ? "" : "mt-3"} text-sm leading-relaxed text-slate sm:text-base`}
      >
        The figures you type stay in your browser. They are never sent
        to MyMoneyDecoder, and your typed figures, name and email are
        never included in analytics. Analytics records usage events
        (such as starting and finishing a tool) and, for some
        calculators, a banded result — such as a score band or a broad
        amount range, never exact figures. A few events record a
        category you selected, such as a funding or lifestyle
        option, rather than a figure. Accepting analytics cookies
        ties that record to a cookie identifier; if you
        decline, Google may still receive limited cookieless signals,
        and Vercel Analytics records page views either way.
        {automaticDraft
          ? " This calculator saves a draft of your entries on this device automatically, so you can come back to them. It stays saved on this device, with no expiry, until you delete it with “Clear my data” below or clear your browser storage."
          : draftKeys.length > 0
            ? " Your entries are not saved on this device unless you switch on “Save my entries on this device” in the calculator above."
            : " They are not saved on this device."}
        {blueprintCarryforward &&
          " When you continue to your Freedom Blueprint from the results page, your answers are also saved on this device for the Blueprint, where they stay until you clear them there."}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-slate sm:text-base">
        {stored === null || draftStored === null
          ? "Checking what is stored on this device…"
          : stored && draftStored
            ? "Your Freedom Blueprint carry-forward answers and your saved entries for this calculator are currently saved on this device, until you clear them."
            : stored
              ? "Your Freedom Blueprint carry-forward answers are currently saved on this device, until you clear them."
              : draftStored
                ? "Your saved entries for this calculator are currently saved on this device, until you clear them."
                : "No saved draft for this calculator is currently stored on this device."}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        “Clear my data” deletes this calculator&apos;s saved draft
        and any Blueprint carry-forward answers on this device. It
        does not erase figures still on screen, your cookie choice,
        or analytics already recorded.
      </p>
      <button
        type="button"
        onClick={clearMyData}
        className={buttonClasses({ variant: "secondary", size: "lg", className: "mt-4" })}
      >
        Clear my data
      </button>
      {cleared && (
        <p className="mt-3 text-sm leading-relaxed text-slate" role="status">
          Cleared — the saved draft and Blueprint carry-forward
          answers for this calculator have been deleted from this
          device. Figures still on screen were not erased, and
          editing them may save a fresh draft. This does not change
          your cookie choice or analytics already recorded.
        </p>
      )}
    </section>
  );
}
