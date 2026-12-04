/**
 * Analytics — thin wrapper over the GTM dataLayer installed in
 * app/layout.tsx (container GTM-MFWKD462, GA4 G-ST8N6D4NQ6). Safe to
 * call during render or in effects: it no-ops on the server and when
 * GTM has not loaded yet. No second GTM/gtag snippet is added
 * anywhere — this file only pushes to the existing dataLayer.
 *
 * Canonical GA4 event names (see docs/ga4-linkedin.md for the
 * GTM → GA4 mapping and the strict trigger for each):
 * - freedom_calculator_start / freedom_calculator_complete — the
 *   Freedom Calculator journey. Legacy names calculator_started /
 *   calculator_completed (and freedom_score_generated) still fire
 *   alongside, once each, so existing GTM tags keep working.
 *   freedom_calculator_complete fires ONLY on genuine success
 *   (results are finite and valid — see
 *   trackFreedomCalculatorCompleted); it is never fired twice for
 *   one run (completedTracked ref in FreedomCalculator.tsx).
 * - article_view — once per article per page load.
 * - scroll_75 — once per article per page load, at >=75% of the
 *   article body (ArticleAnalytics). article_scroll_50 and
 *   article_scroll_90 fire the same way at their marks.
 * - article_feedback — "Was this article helpful?" (once per load).
 * - article_comment_start / article_comment_submit — the reader
 *   discussion form (start once per load; submit only on a 201).
 * - freedom_calculator_click / freedom_blueprint_click — article
 *   CTA clicks, each also firing the generic cta_click alongside.
 * - cta_click — a call-to-action click. Carries cta_id, cta_label,
 *   destination and location.
 * - newsletter_signup — ONLY on a successful /api/newsletter
 *   response (res.ok). Never on 503 (coming soon) or on an error.
 * - share_click — a share action. Carries platform, article_slug,
 *   article_title, content_url and location. Fires at most once per
 *   platform per page view (shouldFireShareClick in lib/share.ts).
 * - share_mymoneydecoder_click — the "Share the Freedom" homepage
 *   section. Carries share_method, page_location and page_section.
 *   Fires once per interaction with NO once-per-platform guard
 *   (see trackShareFreedom): repeat shares are real distribution.
 * - blueprint_started / blueprint_step_completed /
 *   blueprint_reviewed — the Freedom Blueprint questionnaire
 *   (Phase 2). Carries step numbers and computed results only
 *   (freedom_date_label, score_total); never financial inputs.
 * - calculator_start / calculator_complete / calculator_reset —
 *   the S$500K Cash Allocation Planner (MDX-embedded). Carries
 *   calculator_id ("cash-allocation") and article_slug on every
 *   event; calculator_complete also carries a coarse
 *   calculator_amount_range bucket (under-100k / 100k-500k /
 *   500k-1m / over-1m) — NEVER the user's exact amount.
 *   calculator_complete fires ONLY on a genuine valid allocation
 *   (percentages sum to 100 and all amounts finite), once per page
 *   load, after the user has interacted (see
 *   trackCashAllocationCompleted and the completedTracked ref in
 *   CashAllocationPlanner.tsx).
 *
 * No financial inputs are ever sent with an event — only computed
 * results (freedom_score, freedom_number, freedom_age).
 */

import type { ShareLocation, SharePlatform } from "./share";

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
  // Canonical name first, legacy name alongside — each exactly once.
  trackEvent("freedom_calculator_start");
  trackEvent("calculator_started");
}

export function trackFreedomStepCompleted(step: number): void {
  trackEvent("step_completed", { step });
}

export function isValidFreedomResult(params: {
  freedom_score: number;
  freedom_number: number;
  freedom_age: number | null;
}): boolean {
  return (
    Number.isFinite(params.freedom_score) &&
    params.freedom_score >= 0 &&
    params.freedom_score <= 100 &&
    Number.isFinite(params.freedom_number) &&
    params.freedom_number >= 0 &&
    (params.freedom_age === null ||
      (Number.isFinite(params.freedom_age) &&
        params.freedom_age >= 18 &&
        params.freedom_age <= 100))
  );
}

export function trackFreedomCalculatorCompleted(params: {
  freedom_score: number;
  freedom_number: number;
  freedom_age: number | null;
}): void {
  // Strict success-only gate: an invalid / non-finite result (a
  // calculation that did not actually complete) must never count as
  // a completion — in GA4 or in the legacy events either.
  if (!isValidFreedomResult(params)) return;
  trackEvent("freedom_calculator_complete", params);
  trackEvent("calculator_completed", params);
  trackEvent("freedom_score_generated", params);
}

export function trackFreedomPlanClicked(): void {
  trackEvent("paid_product_clicked");
  trackCtaClick({
    cta_id: "build-freedom-plan",
    cta_label: "Continue to your Blueprint",
    destination: "/tools/freedom-calculator",
    location: "freedom-calculator-results",
  });
}

/**
 * Freedom Blueprint questionnaire events (Phase 2). Same pattern as
 * the free-calculator helpers above: thin dataLayer pushes, no
 * financial inputs in any event — only step numbers and computed
 * results (freedom_date_label, score_total). These are NEW GA4 event
 * names; a GTM tag/trigger mapping for them is a follow-up (the
 * existing freedom_calculator_* triggers will not catch them).
 */
export function trackBlueprintStarted(): void {
  trackEvent("blueprint_started");
}

export function trackBlueprintStepCompleted(step: number): void {
  trackEvent("blueprint_step_completed", { step });
}

export function trackBlueprintReviewed(params: {
  freedom_date_label: string;
  score_total: number;
}): void {
  // Fire only on a genuine ok:true engine result, mirroring
  // trackFreedomCalculatorCompleted's success-only gate.
  if (
    typeof params.freedom_date_label !== "string" ||
    params.freedom_date_label === "" ||
    !Number.isFinite(params.score_total) ||
    params.score_total < 0 ||
    params.score_total > 100
  ) {
    return;
  }
  trackEvent("blueprint_reviewed", params);
}

export function trackArticleView(params: {
  article_slug: string;
  article_title: string;
}): void {
  trackEvent("article_view", params);
}

export function trackArticleScroll75(params: {
  article_slug: string;
  article_title: string;
}): void {
  trackEvent("scroll_75", params);
}

/**
 * Article scroll-depth events (Article Development Specification §8).
 * Same once-per-load pattern as scroll_75; the 50% and 90% marks are
 * separate events so GTM can map them independently. All three carry
 * the article title and category — no PII, ever.
 */
export function trackArticleScroll50(params: {
  article_slug: string;
  article_title: string;
  article_category: string;
}): void {
  trackEvent("article_scroll_50", params);
}

export function trackArticleScroll90(params: {
  article_slug: string;
  article_title: string;
  article_category: string;
}): void {
  trackEvent("article_scroll_90", params);
}

/** "Was this article helpful?" — fires once per page load. */
export function trackArticleFeedback(params: {
  article_slug: string;
  article_title: string;
  article_category: string;
  helpful: boolean;
}): void {
  trackEvent("article_feedback", params);
}

/** Reader discussion — start fires once per page load, on first focus. */
export function trackArticleCommentStart(params: {
  article_slug: string;
  article_title: string;
}): void {
  trackEvent("article_comment_start", params);
}

/** Reader discussion — only on a 201 accepted submission. */
export function trackArticleCommentSubmit(params: {
  article_slug: string;
  article_title: string;
}): void {
  trackEvent("article_comment_submit", params);
}

/** Article CTA clicks (Specification §7/§8) — distinct from the
    generic cta_click so the calculator and Blueprint funnels can be
    measured per article. Both also fire cta_click for the existing
    generic funnel. */
export function trackFreedomCalculatorClick(params: {
  article_slug: string;
  article_title: string;
  cta_placement: string;
}): void {
  trackEvent("freedom_calculator_click", params);
  trackCtaClick({
    cta_id: "freedom-calculator-article",
    cta_label: "Calculate Your Freedom Score",
    destination: "/tools/freedom-calculator",
    location: params.cta_placement,
  });
}

export function trackFreedomBlueprintClick(params: {
  article_slug: string;
  article_title: string;
  cta_placement: string;
}): void {
  trackEvent("freedom_blueprint_click", params);
  trackCtaClick({
    cta_id: "freedom-blueprint-article",
    cta_label: "Explore the Freedom Blueprint",
    destination: "/tools/freedom-blueprint",
    location: params.cta_placement,
  });
}

export function trackCtaClick(params: {
  cta_id: string;
  cta_label: string;
  destination: string;
  location: string;
}): void {
  trackEvent("cta_click", params);
}

export function trackNewsletterSignup(params: {
  source: string;
  already_subscribed: boolean;
}): void {
  trackEvent("newsletter_signup", params);
}

export function trackShareClick(params: {
  platform: SharePlatform;
  article_slug: string | null;
  article_title: string;
  content_url: string;
  location: ShareLocation;
}): void {
  trackEvent("share_click", params);
}

export type ShareFreedomMethod =
  | "native_share"
  | "fallback"
  | "copy_link"
  | "linkedin"
  | "whatsapp"
  | "email";

/**
 * "Share the Freedom" homepage section (ShareFreedom.tsx).
 *
 * Deliberately NOT guarded by lib/share.ts's shouldFireShareClick:
 * that guard exists because one article carries several share
 * buttons for the same platform, and a top + bottom click would
 * double-count one share. This section has a single CTA, so every
 * interaction is a real share attempt and repeat shares are real
 * distribution — each one fires exactly once. A cancelled native
 * sheet fires nothing (the component never calls this for it).
 * This is a separate event from share_click, not a reuse of it.
 */
export function trackShareFreedom(params: {
  share_method: ShareFreedomMethod;
  page_location: string;
  page_section: string;
}): void {
  trackEvent("share_mymoneydecoder_click", params);
}

/**
 * S$500K Cash Allocation Planner events (MDX-embedded).
 *
 * Same thin dataLayer-push pattern as the other calculators, with the
 * strict once-per-run discipline: `calculator_start` fires once per
 * page load on the user's first edit; `calculator_complete` fires
 * once per page load, only on a genuine valid allocation (see
 * isValidCashAllocationCompletion — percentages sum to 100 and all
 * amounts finite); `calculator_reset` fires on each Reset click.
 * No exact financial amount is ever sent — the completion carries
 * only a coarse amount-range bucket (see
 * cashAllocationAmountRange), alongside article_slug.
 */
export const CASH_ALLOCATION_CALCULATOR_ID = "cash-allocation";

export type CashAllocationAmountRange =
  | "under-100k"
  | "100k-500k"
  | "500k-1m"
  | "over-1m";

/** Coarse bucket for a cash total — never the user's exact amount. */
export function cashAllocationAmountRange(
  amount: number,
): CashAllocationAmountRange {
  if (!Number.isFinite(amount) || amount < 100_000) return "under-100k";
  if (amount < 500_000) return "100k-500k";
  if (amount < 1_000_000) return "500k-1m";
  return "over-1m";
}

export function trackCashAllocationStarted(params: {
  article_slug: string;
}): void {
  trackEvent("calculator_start", {
    calculator_id: CASH_ALLOCATION_CALCULATOR_ID,
    ...params,
  });
}

export function isValidCashAllocationCompletion(params: {
  article_slug: string;
  calculator_amount_range: CashAllocationAmountRange;
  /** Sum of the user's percentages; must be exactly 100. */
  percentage_total: number;
}): boolean {
  return (
    typeof params.article_slug === "string" &&
    params.article_slug !== "" &&
    (params.calculator_amount_range === "under-100k" ||
      params.calculator_amount_range === "100k-500k" ||
      params.calculator_amount_range === "500k-1m" ||
      params.calculator_amount_range === "over-1m") &&
    Number.isFinite(params.percentage_total) &&
    Math.abs(params.percentage_total - 100) < 1e-9
  );
}

export function trackCashAllocationCompleted(params: {
  article_slug: string;
  calculator_amount_range: CashAllocationAmountRange;
  /** Sum of the user's percentages; must be exactly 100. */
  percentage_total: number;
}): void {
  // Strict success-only gate: an incomplete or invalid allocation
  // (percentages not summing to 100) must never count as a
  // completion. percentage_total is a gate input only — it is not
  // forwarded to GA4.
  if (!isValidCashAllocationCompletion(params)) return;
  trackEvent("calculator_complete", {
    calculator_id: CASH_ALLOCATION_CALCULATOR_ID,
    article_slug: params.article_slug,
    calculator_amount_range: params.calculator_amount_range,
  });
}

export function trackCashAllocationReset(params: {
  article_slug: string;
}): void {
  trackEvent("calculator_reset", {
    calculator_id: CASH_ALLOCATION_CALCULATOR_ID,
    ...params,
  });
}
