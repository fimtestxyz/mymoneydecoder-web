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
