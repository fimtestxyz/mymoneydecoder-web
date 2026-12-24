"use client";

import type { ReactNode } from "react";
import TrackedLink, {
  type TrackedClickEvent,
} from "@/components/TrackedLink";
import {
  readBfcSessionResult,
  writeScoreCarryFromBfcSession,
} from "@/lib/freedom-score-carryforward";
import { buildBasicFreedomCheckCarryForwardPayload } from "@/lib/blueprint-questionnaire/carryforward";
import {
  CARRYFORWARD_KEY,
  removeStorage,
  writeStorage,
} from "@/lib/blueprint-questionnaire/storage";

/**
 * JourneyCarryLink — Step 2 / Step 3 links on the homepage strip
 * and stepper (PR B continuity). On click, if a Basic Freedom
 * Check result exists in this session, the real carry payload is
 * written before navigating, so "your figures carry over" is true
 * from here too — not only from the result button. With no result
 * in the session nothing is written and the reader enters figures
 * in the next step, which the surrounding copy says plainly.
 * Figures stay on this device; analytics gets slugs/locations only.
 */
export default function JourneyCarryLink({
  destination,
  href,
  events,
  className,
  children,
}: {
  destination: "score" | "blueprint";
  href: string;
  events: TrackedClickEvent[];
  className?: string;
  children: ReactNode;
}) {
  return (
    <TrackedLink
      href={href}
      events={events}
      className={className}
      onClick={() => {
        if (destination === "score") {
          writeScoreCarryFromBfcSession();
        } else {
          const result = readBfcSessionResult();
          if (result === null) {
            // No current BFC result: an older Blueprint payload
            // must not be consumed by this click.
            removeStorage(CARRYFORWARD_KEY);
          } else {
            const payload = buildBasicFreedomCheckCarryForwardPayload({
              currentAge: result.age,
              investableAssets: result.investableAssets,
              monthlyRetirementExpenses: result.monthlyExpenses,
              monthlySurplus: result.monthlySurplus,
              withdrawalRate: result.withdrawalRate,
              annualReturn: result.annualReturn,
              inflation: result.inflation,
              basicFreeResults: {
                freedomNumber:
                  result.basicFreeResults?.freedomNumber ?? null,
                projectedFreedomAge: null,
                fiProgressRatio: result.basicFreeResults?.fiProgress ?? null,
              },
            });
            if (!writeStorage(CARRYFORWARD_KEY, JSON.stringify(payload)))
              removeStorage(CARRYFORWARD_KEY);
          }
        }
      }}
    >
      {children}
    </TrackedLink>
  );
}
