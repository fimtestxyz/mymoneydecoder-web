"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BLUEPRINT_DRAFT_KEY,
  isMeaningfulBlueprintDraft,
  parseBlueprintDraft,
} from "@/lib/freedom-blueprint-plan";
import {
  trackBlueprintResumeClick,
  trackBlueprintResumeShown,
} from "@/lib/analytics";

const DISMISS_KEY = "mmd_blueprint_resume_dismissed_v1";

/**
 * Resume banner — homepage + /tools (conversion PR 4). Renders
 * nothing unless a meaningful Freedom Blueprint draft
 * (mmd_blueprint_v1) is saved on this device: without email, the
 * saved draft is the one retention asset, and it was invisible
 * outside the questionnaire. Read-only — never writes the draft.
 * Step number only in copy/analytics, never figures. Dismiss is
 * session-only, so it returns on the next visit.
 */
export default function BlueprintResumeBanner({
  location,
}: {
  location: "homepage" | "tools";
}) {
  const [step, setStep] = useState<number | null>(null);
  const shownTracked = useRef(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY)) return;
      const draft = parseBlueprintDraft(
        window.localStorage.getItem(BLUEPRINT_DRAFT_KEY),
      );
      if (!draft || !isMeaningfulBlueprintDraft(draft)) return;
      setStep(draft.currentStep);
      if (!shownTracked.current) {
        shownTracked.current = true;
        trackBlueprintResumeShown({
          location,
          current_step: draft.currentStep,
        });
      }
    } catch {
      // Private mode / storage blocked — stay hidden.
    }
  }, [location]);

  if (step === null) return null;

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Dismiss still hides it for this render.
    }
    setStep(null);
  };

  const banner = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-emerald-dark/30 bg-emerald-dark/5 px-5 py-4">
      <p className="min-w-0 flex-1 text-sm leading-relaxed text-navy">
        <span className="font-display font-bold">Welcome back.</span> Your
        Freedom Blueprint is saved on this device
        {step <= 8 ? `, at Step ${step} of 8` : ", at your summary"}.
      </p>
      <Link
        href="/tools/freedom-blueprint"
        onClick={() =>
          trackBlueprintResumeClick({ location, current_step: step })
        }
        className="inline-flex min-h-11 items-center rounded-full bg-emerald-dark px-5 py-2 font-display text-sm font-bold text-white hover:bg-navy"
      >
        Continue my Freedom Blueprint →
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss resume reminder"
        className="inline-flex min-h-11 min-w-11 items-center justify-center font-bold text-slate hover:text-navy"
      >
        ×
      </button>
    </div>
  );

  if (location === "tools") {
    return <section aria-label="Resume your Freedom Blueprint">{banner}</section>;
  }

  return (
    <section aria-label="Resume your Freedom Blueprint" className="bg-ivory">
      <div className="mx-auto max-w-container-standard px-5 py-4 sm:px-6">
        {banner}
      </div>
    </section>
  );
}
