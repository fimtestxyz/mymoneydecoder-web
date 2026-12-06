"use client";

import { useEffect, useState } from "react";
import {
  CARRYFORWARD_KEY,
  removeStorage,
} from "@/lib/blueprint-questionnaire/storage";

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
 * only when you tap "Continue to your Blueprint" on the results page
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
 */

export default function PrivacyControls({
  blueprintCarryforward = true,
}: {
  /**
   * Whether this calculator can write the Blueprint carry-forward
   * (only the Freedom Calculator does). False leaves the Blueprint
   * sentence out of the copy.
   */
  blueprintCarryforward?: boolean;
}) {
  const [stored, setStored] = useState<boolean | null>(null);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    try {
      setStored(window.localStorage.getItem(CARRYFORWARD_KEY) !== null);
    } catch {
      setStored(false);
    }
  }, []);

  function clearMyData() {
    removeStorage(CARRYFORWARD_KEY);
    setStored(false);
    setCleared(true);
  }

  return (
    <section
      aria-labelledby="privacy-controls-heading"
      className="mt-10 rounded-2xl border border-sage bg-white p-6 shadow-sm sm:p-8"
    >
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
        Privacy
      </p>
      <h2
        id="privacy-controls-heading"
        className="mt-2 font-display text-2xl font-extrabold text-navy"
      >
        Your figures stay yours
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate sm:text-base">
        The figures you enter stay in this browser tab while you use the
        calculator. They are not sent to MyMoneyDecoder, not sent to
        analytics, and not saved on this device.
        {blueprintCarryforward &&
          " The only thing this calculator ever saves is your answers for the Freedom Blueprint — and only when you tap “Continue to your Blueprint” on the results page."}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-slate sm:text-base">
        {stored === null
          ? "Checking what is stored on this device…"
          : stored
            ? "Your Blueprint answers are currently saved on this device."
            : "Nothing of yours is currently saved on this device."}
      </p>
      <button
        type="button"
        onClick={clearMyData}
        className="mt-4 rounded-full border border-sage bg-white px-7 py-3.5 font-display text-base font-bold text-navy hover:border-navy"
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
