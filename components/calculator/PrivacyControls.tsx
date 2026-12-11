"use client";

import { useEffect, useState } from "react";
import {
  CARRYFORWARD_KEY,
  removeStorage,
} from "@/lib/blueprint-questionnaire/storage";
import { buttonClasses } from "@/lib/button-classes";

/**
 * PrivacyControls — the shared privacy control for calculator pages
 * (2.0 spec §6E: reset, privacy controls, disclosure of assumptions;
 * calculators-repo pattern: anonymous by default, "Clear my data"
 * wipes everything).
 *
 * The web calculators are stricter than the plain-HTML sisters: your
 * figures stay in this browser tab while you use the calculator and
 * are never written to storage and never sent to MyMoneyDecoder or to
 * analytics — so there is no "Remember my inputs" toggle to offer,
 * because there is nothing to opt into. The one thing this calculator
 * ever saves on your device is the Blueprint carry-forward, written
 * only when you tap "Continue to your Footprint" on the results page
 * (key `mmd-blueprint-carryforward-v1`). This control shows whether
 * that is stored and deletes it — "Clear my data" — alongside the
 * calculator's own Start again reset. Financial inputs are never put
 * in URLs, logs or analytics events.
 *
 * `blueprintCarryforward` is true for the Freedom Calculator, the only
 * calculator that writes the Blueprint carry-forward. Other calculators
 * pass false: their figures are never saved at all, so the Blueprint
 * sentence is left out — while the stored-state line and Clear my data
 * stay, because they describe what is on this device, whatever page
 * the reader is on.
 *
 * `draftKeys` lists the localStorage keys a calculator may have
 * written when the reader opted into "Save my entries on this device"
 * (the Net Worth and Passive Income drafts). When given, the
 * stored-state line reports a saved draft, and "Clear my data"
 * removes it alongside the Blueprint carry-forward. Without it, a
 * saved draft would be invisible here — the section would wrongly
 * report that nothing is saved.
 */

export default function PrivacyControls({
  blueprintCarryforward = true,
  draftKeys = [],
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
        The figures you enter stay in this browser tab while you use the
        calculator. They are not sent to MyMoneyDecoder and not sent to
        analytics.
        {draftKeys.length > 0
          ? " They are not saved on this device unless you switch on “Save my entries on this device” in the calculator above."
          : " They are not saved on this device."}
        {blueprintCarryforward &&
          draftKeys.length === 0 &&
          " The only thing this calculator ever saves is your answers for the Freedom Footprint — and only when you tap “Continue to your Footprint” on the results page."}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-slate sm:text-base">
        {stored === null || draftStored === null
          ? "Checking what is stored on this device…"
          : stored && draftStored
            ? "Your Blueprint answers and your saved entries for this calculator are currently saved on this device."
            : stored
              ? "Your Blueprint answers are currently saved on this device."
              : draftStored
                ? "Your saved entries for this calculator are currently saved on this device."
                : "Nothing of yours is currently saved on this device."}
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
          Cleared — nothing of yours is stored on this device. You can
          still use the calculator; your figures stay in this tab until
          you close it.
        </p>
      )}
    </section>
  );
}
