/**
 * Analytics — thin wrapper over the GTM dataLayer installed in
 * app/layout.tsx. Safe to call during render or in effects: it no-ops
 * on the server and when GTM has not loaded yet.
 *
 * V1 calculator events:
 * - calculator_opened: the calculator page was viewed.
 * - calculator_completed: the user reached the results dashboard.
 *   Carries fire_number, fire_age and lifestyle as parameters, so
 *   average Freedom Number, average FIRE age and the most-selected
 *   lifestyle can be read from GA4 event-parameter reports.
 *
 * Freedom Calculator (V1) events — same dataLayer, same conventions:
 * - calculator_started: the user began the Freedom Calculator from its
 *   intro step.
 * - step_completed: the user finished a step. Carries the step number.
 * - calculator_completed: the user reached the Freedom results. Carries
 *   freedom_score, freedom_number and freedom_age.
 * - freedom_score_generated: the Freedom Score was generated. Carries
 *   the same parameters as calculator_completed.
 * - paid_product_clicked: the user clicked "Build My Freedom Plan".
 * No financial inputs are ever sent with an event.
 */

export function trackEvent(
  event: string,
  params?: Record<string, string | number | boolean | null>,
): void {
  if (typeof window === "undefined") return;
  const dataLayer = (
    window as unknown as { dataLayer?: unknown[] }
  ).dataLayer;
  if (!Array.isArray(dataLayer)) return;
  dataLayer.push({ event, ...params });
}

export function trackCalculatorOpened(): void {
  trackEvent("calculator_opened");
}

export function trackCalculatorCompleted(params: {
  fire_number: number;
  fire_age: number | null;
  lifestyle: string;
}): void {
  trackEvent("calculator_completed", params);
}

export function trackFreedomCalculatorOpened(): void {
  trackEvent("calculator_opened");
}

export function trackFreedomCalculatorStarted(): void {
  trackEvent("calculator_started");
}

export function trackFreedomStepCompleted(step: number): void {
  trackEvent("step_completed", { step });
}

export function trackFreedomCalculatorCompleted(params: {
  freedom_score: number;
  freedom_number: number;
  freedom_age: number | null;
}): void {
  trackEvent("calculator_completed", params);
  trackEvent("freedom_score_generated", params);
}

export function trackFreedomPlanClicked(): void {
  trackEvent("paid_product_clicked");
}
