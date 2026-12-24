/**
 * Analytics — thin wrapper over the GTM dataLayer installed in
 * app/layout.tsx (container GTM-K3JZBXHX, GA4 G-NJZRTKCXQ8). Safe to
 * call during render or in effects: it no-ops on the server and when
 * GTM has not loaded yet. No second GTM/gtag snippet is added
 * anywhere — this file only pushes to the existing dataLayer.
 *
 * dataLayer stub (G3): app/layout.tsx initialises
 * `window.dataLayer = window.dataLayer || []` in an inline script
 * placed BEFORE the GTM script (the same stub sets the Consent Mode
 * v2 defaults). Events pushed before gtm.js runs are therefore
 * queued in the array, not dropped. trackEvent still guards against
 * a missing dataLayer as a safety net.
 *
 * Calculator identity (G5): every calculator event carries
 * `calculator_type` + `calculator_version` (+ `completion_status`
 * where it applies). Mapping:
 *   Freedom calculator  -> calculator_type "simple",       version "2.0" (v2 methodology; "1.0" was the v1 engine)
 *   FIRE calculator     -> calculator_type "comprehensive", version "1.0"
 *   Cash planner        -> calculator_type "cash-allocation", version "1.0"
 *                          (calculator_id "cash-allocation" kept alongside)
 *   SRS calculator      -> calculator_type "srs",          version "1.0"
 *   Net Worth Decoder   -> calculator_type "net-worth",    version "1.0"
 *   Passive Income Calc -> calculator_type "passive-income", version "1.0"
 * completion_status: "started" on calculator_start,
 * "in_progress" on calculator_step_complete, "completed" on
 * calculator_complete / calculator_result_view.
 *
 * Legacy names (transition dual-fire): during the GTM migration the
 * new GA4 standard name fires first and the legacy name fires
 * alongside, once each, so existing GTM tags keep working — e.g.
 * calculator_start + freedom_calculator_start + calculator_started.
 * The tester can assert the exact dual-fire set per event below.
 * One deliberate exception: `paid_product_clicked` is GONE. It
 * misnamed the free Blueprint CTA as a paid-product click; it is
 * replaced by `calculator_report_preview` (see
 * trackFreedomReportPreview) and must not be re-added — there is
 * still no paid product. Do not treat its absence as a missing event.
 *
 * Privacy (G7): NO exact dollar amount is sent any more. The old
 * params `freedom_number` / `fire_number` (exact rounded S$ values)
 * and `freedom_age` / `fire_age` (exact projected ages) are no
 * longer pushed by ANY event — legacy names included. They are
 * replaced by the coarse buckets below; the old names are recorded
 * here so historical GA4 data stays interpretable. No typed input
 * is ever sent with an event — only computed results, bucketed.
 *   calculator_amount_range: under-100k / 100k-500k / 500k-1m / over-1m
 *   *_age_decade: 20s / 30s / 40s / 50s / 60s / 70s / 80+
 * Scores are sent only as 10-point bands (for example "70-79"), and
 * the Footprint freedom date only as a five-year band. Lifestyle
 * (lean/comfortable/fat/custom) is a category, not a figure.
 *
 * Internal traffic (G12): a visit to any URL with `?internal=1`
 * sets a localStorage flag (see components/AnalyticsTrackers.tsx);
 * `?internal=0` clears it. trackEvent attaches
 * `internal_traffic: true` to every code-pushed event while the
 * flag is set. The GTM GA4 config tag's initial page_view cannot
 * carry this marker from code — the GA4-side IP/data filter is a
 * GTM/GA4-Admin step (see G14 in the implementation report).
 *
 * Monetisation (G9): report_preview / begin_checkout / purchase /
 * report_download exist as functions below, but they are DORMANT —
 * no checkout or paid product exists in the repo, so nothing calls
 * them. trackPurchase additionally requires a confirmed payment
 * (payment_confirmed: true + a non-empty transaction_id); it never
 * fires from a button click. Do not wire these to any UI until a
 * real checkout exists.
 *
 * Consent (G12): Consent Mode v2, defaults DENIED, set by the
 * inline stub in app/layout.tsx before GTM loads. The banner
 * (components/ConsentBanner.tsx) pushes the update via
 * pushConsentUpdate below. Accept grants analytics_storage only;
 * the three advertising consent types stay denied either way,
 * because the site runs no advertising product. Decline leaves
 * everything denied. The footer's "Cookie settings" control clears
 * the stored choice, pushes denied, and reopens the banner.
 *
 * GTM-side requirements this code cannot enforce (verify in GTM):
 * exactly ONE GA4 config tag and NO history-change pageview tag
 * (the code-side page_view in AnalyticsTrackers would otherwise
 * double-count); one GA4 event tag per dataLayer event name;
 * custom dimensions registered for every param used here.
 */

import type { ShareLocation, SharePlatform } from "./share";

/* ------------------------------------------------------------------ */
/* dataLayer plumbing                                                  */
/* ------------------------------------------------------------------ */

const INTERNAL_TRAFFIC_KEY = "mmd-internal";

/** Test-device marker: `?internal=1` sets it, `?internal=0` clears it. */
export function setInternalTrafficFlag(enabled: boolean): void {
  try {
    if (enabled) window.localStorage.setItem(INTERNAL_TRAFFIC_KEY, "1");
    else window.localStorage.removeItem(INTERNAL_TRAFFIC_KEY);
  } catch {
    // Storage unavailable (private mode) — marker simply not set.
  }
}

export function isInternalTraffic(): boolean {
  try {
    return window.localStorage.getItem(INTERNAL_TRAFFIC_KEY) === "1";
  } catch {
    return false;
  }
}

export function trackEvent(
  event: string,
  params?: Record<string, string | number | boolean | null>,
): void {
  if (typeof window === "undefined") return;
  const dataLayer = (
    window as unknown as { dataLayer?: unknown[] }
  ).dataLayer;
  if (!Array.isArray(dataLayer)) return;
  // The internal-traffic marker rides on every code-pushed event.
  // (The GTM config tag's initial page_view cannot carry it — see
  // the header note; that half is a GA4-Admin filter.)
  const extra =
    isInternalTraffic() && !params?.internal_traffic
      ? { internal_traffic: true }
      : {};
  dataLayer.push({ event, ...params, ...extra });
}


/* Funnel ordering guard (GA fix 2026-12-23): completes exceeded starts
 * in GA4 because complete could fire on recalculation/result render
 * without a start in the same page session, and could repeat.
 * Session-scoped flags guarantee: start fires at most once per tool
 * per page load, complete fires only after start (synthesising the
 * start first if the call site missed it), complete at most once
 * until a new start resets it. No financial inputs, bands only. */
const funnelStarted = new Set<string>();
const funnelCompleted = new Set<string>();
export function ensureFunnelStart(key: string, fire: () => void): void {
  if (funnelStarted.has(key)) return;
  funnelStarted.add(key);
  funnelCompleted.delete(key);
  fire();
}
export function ensureFunnelComplete(key: string, fireStart: () => void, fireComplete: () => void): void {
  ensureFunnelStart(key, fireStart);
  if (funnelCompleted.has(key)) return;
  funnelCompleted.add(key);
  fireComplete();
}
/** Canonical GA4 event inventory for GTM tag verification. */
export const GA4_FUNNEL_EVENTS = [
  "freedom_check_start","freedom_check_complete","freedom_score_start","freedom_score_complete",
  "calculator_start","calculator_complete","cta_click",
  "blueprint_entry","blueprint_started","blueprint_step_completed","blueprint_completed","blueprint_cta_click","blueprint_report_view",
] as const;

/* ------------------------------------------------------------------ */
/* Consent Mode v2 (G12)                                               */
/* ------------------------------------------------------------------ */

export type ConsentChoice = "granted" | "denied";

const CONSENT_STORAGE_KEY = "mmd-consent";

export function getStoredConsentChoice(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function storeConsentChoice(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Storage unavailable — the banner will ask again next visit.
  }
}

export function clearStoredConsentChoice(): void {
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Storage unavailable — there is no stored choice to clear.
  }
}

/**
 * Expire the Google Analytics cookies (`_ga`, `_gid` and the
 * per-property `_ga_*`) so withdrawing consent actually removes the
 * identifier already set, not just future storage. GA sets them on
 * the registrable domain, so each name is expired host-only and
 * with the `.mymoneydecoder.com` domain (plus the current hostname
 * with a leading dot, which covers preview hosts). Cookie names
 * are read from document.cookie because the `_ga_*` suffix varies
 * by property.
 */
export function deleteAnalyticsCookies(): void {
  if (typeof document === "undefined") return;
  const names = document.cookie
    .split(";")
    .map((part) => part.split("=")[0]?.trim() ?? "")
    .filter(
      (name) =>
        name === "_ga" || name === "_gid" || name.startsWith("_ga_"),
    );
  const domains = ["", "; domain=.mymoneydecoder.com"];
  try {
    if (window.location.hostname.includes(".")) {
      domains.push(`; domain=.${window.location.hostname}`);
    }
  } catch {
    // No readable hostname — host-only + site domain still apply.
  }
  for (const name of names) {
    for (const domain of domains) {
      document.cookie =
        `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; ` +
        `path=/${domain}; SameSite=Lax`;
    }
  }
}

/** Footer "Cookie settings" -> ConsentBanner reopen signal. */
export const OPEN_COOKIE_SETTINGS_EVENT = "mmd:open-cookie-settings";

/**
 * Push a Consent Mode v2 default/update through the `gtag` stub
 * defined by the inline script in app/layout.tsx (the stub queues
 * onto window.dataLayer). If the stub is somehow absent, define it
 * here first so the consent signal is never lost.
 */
export function pushConsent(
  command: "default" | "update",
  state: {
    analytics_storage: ConsentChoice;
    ad_storage: ConsentChoice;
    ad_user_data: ConsentChoice;
    ad_personalization: ConsentChoice;
  },
): void {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };
  if (typeof w.gtag !== "function") {
    w.dataLayer = w.dataLayer || [];
    w.gtag = (...args: unknown[]) => {
      (w.dataLayer as unknown[]).push(args);
    };
  }
  w.gtag("consent", command, state);
}

/**
 * Banner choice -> consent update. Accept grants analytics_storage
 * only. The advertising consent types stay denied on both choices:
 * the site runs no advertising product, so there is nothing for a
 * reader to grant there, and the banner copy says exactly that.
 */
export function pushConsentUpdate(choice: ConsentChoice): void {
  pushConsent("update", {
    analytics_storage: choice === "granted" ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

/* ------------------------------------------------------------------ */
/* Standard GA4 events (G1, G4, G10, G11)                              */
/* ------------------------------------------------------------------ */

/**
 * page_view on App Router soft navigation (G1). Fired by
 * components/AnalyticsTrackers.tsx on pathname/search change,
 * SKIPPING the initial mount — the initial load's page_view comes
 * from the GTM GA4 config tag. GTM must therefore have exactly one
 * GA4 config tag and NO history-change pageview tag, or soft-nav
 * page_views will double-count.
 */
export function trackPageView(params: {
  page_location: string;
  page_title: string;
}): void {
  trackEvent("page_view", params);
}

/** GA4 standard scroll event — site-wide, at 90% of the page (G4).
 *  Article pages ALSO fire the article-scoped article_scroll_90;
 *  both are kept on purpose (page scope vs article-body scope). */
export function trackScroll(params: {
  percent_scrolled: number;
  page_location: string;
}): void {
  trackEvent("scroll", params);
}

/**
 * GA4 standard click event — generic outbound links (G4/G11).
 * Fired by a delegated document listener in AnalyticsTrackers for
 * external <a href="http..."> links, excluding this site's own
 * domain. Code-side, not GTM: one mechanism, not both.
 */
export function trackOutboundClick(params: {
  link_url: string;
  link_domain: string;
}): void {
  trackEvent("click", params);
}

/**
 * GA4 standard file_download (G4/G10). Calculator exports are Blob
 * downloads with no real URL, so link_url is omitted there and the
 * file_name is the download filename. External file links (e.g. a
 * .pdf in an article) pass their href as link_url.
 */
export function trackFileDownload(params: {
  file_name: string;
  file_extension: string;
  link_url?: string;
  /** Calculator exports only — which calculator the file came from. */
  calculator_type?: CalculatorType;
}): void {
  trackEvent("file_download", params);
}

/** GA4 standard form_submit. form_id values in use: "article-comment",
 *  "contact" (mailto — see ContactForm: the click opens the
 *  visitor's own email app; delivery is UNVERIFIED, the event only
 *  means the form was submitted). */
export function trackFormSubmit(params: {
  form_id: string;
  article_slug?: string;
  article_title?: string;
}): void {
  trackEvent("form_submit", params);
}

/* ------------------------------------------------------------------ */
/* Calculator identity + privacy buckets (G5, G7)                      */
/* ------------------------------------------------------------------ */

export type CalculatorType =
  | "simple"
  | "comprehensive"
  | "cash-allocation"
  | "srs"
  | "net-worth"
  | "passive-income"
  | "basic-freedom-check";

export const FREEDOM_CALCULATOR_TYPE: CalculatorType = "simple";
export const FIRE_CALCULATOR_TYPE: CalculatorType = "comprehensive";
export const CASH_ALLOCATION_CALCULATOR_TYPE: CalculatorType =
  "cash-allocation";
export const SRS_CALCULATOR_TYPE: CalculatorType = "srs";
export const NET_WORTH_CALCULATOR_TYPE: CalculatorType = "net-worth";
export const PASSIVE_INCOME_CALCULATOR_TYPE: CalculatorType =
  "passive-income";

export const BASIC_FREEDOM_CHECK_TYPE: CalculatorType =
  "basic-freedom-check";
export const BASIC_FREEDOM_CHECK_VERSION = "1.0";

export const FREEDOM_CALCULATOR_VERSION = "2.0";
export const FIRE_CALCULATOR_VERSION = "1.0";
export const CASH_ALLOCATION_CALCULATOR_VERSION = "1.0";
export const SRS_CALCULATOR_VERSION = "1.0";
export const NET_WORTH_CALCULATOR_VERSION = "1.0";

export type CalculatorCompletionStatus =
  | "started"
  | "in_progress"
  | "completed"
  | "completed_without_number";

/** Coarse bucket for a computed dollar amount — never the exact amount. */
export type CalculatorAmountRange =
  | "under-100k"
  | "100k-500k"
  | "500k-1m"
  | "over-1m";

export function calculatorAmountRange(
  amount: number,
): CalculatorAmountRange {
  if (!Number.isFinite(amount) || amount < 100_000) return "under-100k";
  if (amount < 500_000) return "100k-500k";
  if (amount < 1_000_000) return "500k-1m";
  return "over-1m";
}

/** Coarse decade bucket for a projected age — never the exact age. */
export type ProjectedAgeDecade =
  | "20s"
  | "30s"
  | "40s"
  | "50s"
  | "60s"
  | "70s"
  | "80+";

export function projectedAgeDecade(
  age: number | null,
): ProjectedAgeDecade | null {
  if (age === null || !Number.isFinite(age)) return null;
  if (age < 30) return "20s";
  if (age < 40) return "30s";
  if (age < 50) return "40s";
  if (age < 60) return "50s";
  if (age < 70) return "60s";
  if (age < 80) return "70s";
  return "80+";
}

/** Coarse 10-point band for a 0-100 score — never the exact score. */
export function scoreBand(score: number): string {
  const clamped = Math.min(100, Math.max(0, Math.floor(score)));
  if (clamped >= 90) return "90-100";
  const lower = Math.floor(clamped / 10) * 10;
  return `${lower}-${lower + 9}`;
}

/**
 * Coarse five-year band for a projected freedom date label
 * ("YYYY-MM") — never the exact month or year. Returns null when
 * the label carries no readable year.
 */
export function freedomDateBand(label: string): string | null {
  const match = /^(\d{4})/.exec(label);
  if (!match) return null;
  const year = Number(match[1]);
  const lower = Math.floor(year / 5) * 5;
  return `${lower}-${lower + 4}`;
}

/* ------------------------------------------------------------------ */
/* Standard calculator events (G5)                                     */
/* ------------------------------------------------------------------ */

export function trackCalculatorView(params: {
  calculator_type: CalculatorType;
  calculator_version: string;
}): void {
  trackEvent("calculator_view", params);
}

export function trackCalculatorStart(params: {
  calculator_type: CalculatorType;
  calculator_version: string;
}): void {
  trackEvent("calculator_start", {
    ...params,
    completion_status: "started" satisfies CalculatorCompletionStatus,
  });
}

export function trackCalculatorStepComplete(params: {
  calculator_type: CalculatorType;
  calculator_version: string;
  step: number;
  /** "forward" on Continue, "back" on Back — both count as a step move. */
  step_direction?: "forward" | "back";
}): void {
  trackEvent("calculator_step_complete", {
    ...params,
    completion_status: "in_progress" satisfies CalculatorCompletionStatus,
  });
}

export function trackCalculatorResultView(params: {
  calculator_type: CalculatorType;
  calculator_version: string;
}): void {
  trackEvent("calculator_result_view", {
    ...params,
    completion_status: "completed" satisfies CalculatorCompletionStatus,
  });
}

export function trackCalculatorReportPreview(params: {
  calculator_type: CalculatorType;
  calculator_version: string;
}): void {
  trackEvent("calculator_report_preview", params);
}

/* ------------------------------------------------------------------ */
/* FIRE calculator                                                     */
/* ------------------------------------------------------------------ */

/** Calculator view: new name first, legacy `calculator_opened` alongside. */
export function trackCalculatorOpened(): void {
  trackCalculatorView({
    calculator_type: FIRE_CALCULATOR_TYPE,
    calculator_version: FIRE_CALCULATOR_VERSION,
  });
  trackEvent("calculator_opened");
}

/** Start: fires once, when the user leaves step 1 (see FireCalculator). */
export function trackFireCalculatorStarted(): void {
  trackCalculatorStart({
    calculator_type: FIRE_CALCULATOR_TYPE,
    calculator_version: FIRE_CALCULATOR_VERSION,
  });
  // Legacy names alongside — each exactly once.
  trackEvent("fire_calculator_start");
  trackEvent("calculator_started");
}

export function trackFireStepCompleted(
  step: number,
  stepDirection: "forward" | "back" = "forward",
): void {
  trackCalculatorStepComplete({
    calculator_type: FIRE_CALCULATOR_TYPE,
    calculator_version: FIRE_CALCULATOR_VERSION,
    step,
    step_direction: stepDirection,
  });
  trackEvent("step_completed", { step });
}

export function isValidFireResult(params: {
  fire_number: number;
  fire_age: number | null;
}): boolean {
  return (
    Number.isFinite(params.fire_number) &&
    params.fire_number >= 0 &&
    (params.fire_age === null ||
      (Number.isFinite(params.fire_age) &&
        params.fire_age >= 18 &&
        params.fire_age <= 100))
  );
}

/**
 * FIRE completion. Strict success-only gate (mirrors Freedom's):
 * a non-finite result never counts as a completion.
 *
 * PRIVACY: the exact values are bucketed BEFORE sending — the
 * legacy param names `fire_number` / `fire_age` are NOT sent any
 * more (they carried exact rounded S$ / exact ages before this
 * change). The legacy event name `calculator_completed` fires with
 * the same bucketed params as the new name.
 */
export function trackCalculatorCompleted(params: {
  fire_number: number;
  fire_age: number | null;
  lifestyle: string;
}): void {
  if (!isValidFireResult(params)) return;
  const bucketed = {
    calculator_type: FIRE_CALCULATOR_TYPE,
    calculator_version: FIRE_CALCULATOR_VERSION,
    completion_status: "completed" satisfies CalculatorCompletionStatus,
    calculator_amount_range: calculatorAmountRange(params.fire_number),
    fire_age_decade: projectedAgeDecade(params.fire_age),
    lifestyle: params.lifestyle,
  };
  trackEvent("calculator_complete", bucketed);
  trackEvent("calculator_completed", bucketed);
}

export function trackFireCalculatorResultViewed(): void {
  trackCalculatorResultView({
    calculator_type: FIRE_CALCULATOR_TYPE,
    calculator_version: FIRE_CALCULATOR_VERSION,
  });
}

/* ------------------------------------------------------------------ */
/* Freedom calculator                                                  */
/* ------------------------------------------------------------------ */

/** Calculator view: new name first, legacy `calculator_opened` alongside. */
export function trackFreedomCalculatorOpened(): void {
  trackCalculatorView({
    calculator_type: FREEDOM_CALCULATOR_TYPE,
    calculator_version: FREEDOM_CALCULATOR_VERSION,
  });
  trackEvent("calculator_opened");
}

export function trackFreedomCalculatorStarted(): void {
  ensureFunnelStart("freedom-score", () => trackFreedomCalculatorStartedInner());
}
function trackFreedomCalculatorStartedInner(): void {
  trackCalculatorStart({
    calculator_type: FREEDOM_CALCULATOR_TYPE,
    calculator_version: FREEDOM_CALCULATOR_VERSION,
  });
  // Canonical + legacy names alongside — each exactly once.
  // freedom_score_start is the article brief's name for the same
  // genuine start; it is not a second start.
  trackEvent("freedom_calculator_start");
  trackEvent("calculator_started");
  trackEvent("freedom_score_start", {
    calculator_type: FREEDOM_CALCULATOR_TYPE,
    calculator_version: FREEDOM_CALCULATOR_VERSION,
    completion_status: "started" satisfies CalculatorCompletionStatus,
  });
}

export function trackFreedomStepCompleted(
  step: number,
  stepDirection: "forward" | "back" = "forward",
): void {
  trackCalculatorStepComplete({
    calculator_type: FREEDOM_CALCULATOR_TYPE,
    calculator_version: FREEDOM_CALCULATOR_VERSION,
    step,
    step_direction: stepDirection,
  });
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

/**
 * Freedom completion. Strict success-only gate (see
 * isValidFreedomResult): an invalid / non-finite result fires
 * nothing, legacy events included.
 *
 * A valid score with no Freedom Number (retirement spending was
 * left blank) still counts as a completion, but with
 * `completion_status: "completed_without_number"` and no
 * `calculator_amount_range` — there is no number to bucket, and
 * sending the NaN through the bucketer would wrongly land in
 * "under-100k". The "completed" status still requires a finite
 * Freedom Number, exactly as before.
 *
 * PRIVACY: the exact values are bucketed BEFORE sending — the
 * legacy param names `freedom_number` / `freedom_age` are NOT sent
 * any more (they carried exact rounded S$ / exact ages before this
 * change). All four event names below carry the same bucketed params.
 */
export function trackFreedomCalculatorCompleted(params: {
  freedom_score: number;
  freedom_number: number;
  freedom_age: number | null;
}): void {
  // A valid score with no Freedom Number is a real completion
  // (the score itself is valid) — it fires with the
  // "completed_without_number" status and no amount bucket. An
  // invalid score or age fires nothing at all.
  const scoreValid =
    Number.isFinite(params.freedom_score) &&
    params.freedom_score >= 0 &&
    params.freedom_score <= 100;
  const ageValid =
    params.freedom_age === null ||
    (Number.isFinite(params.freedom_age) &&
      params.freedom_age >= 18 &&
      params.freedom_age <= 100);
  if (!scoreValid || !ageValid) return;
  const withoutNumber = !isValidFreedomResult(params);
  const bucketed = {
    calculator_type: FREEDOM_CALCULATOR_TYPE,
    calculator_version: FREEDOM_CALCULATOR_VERSION,
    completion_status: (withoutNumber
      ? "completed_without_number"
      : "completed") satisfies CalculatorCompletionStatus,
    freedom_score_band: scoreBand(params.freedom_score),
    // No amount bucket when there is no Freedom Number to bucket.
    ...(withoutNumber
      ? {}
      : {
          calculator_amount_range: calculatorAmountRange(
            params.freedom_number,
          ),
        }),
    freedom_age_decade: projectedAgeDecade(params.freedom_age),
  };
  ensureFunnelComplete("freedom-score", trackFreedomCalculatorStartedInner, () => {
  trackEvent("calculator_complete", bucketed);
  trackEvent("freedom_calculator_complete", bucketed);
  trackEvent("calculator_completed", bucketed);
  trackEvent("freedom_score_generated", bucketed);
  // Article-brief alias for the same valid completion, with the
  // same bucketed parameters and success-only gate.
  trackEvent("freedom_score_complete", bucketed);
  });
}

export function trackFreedomCalculatorResultViewed(): void {
  trackCalculatorResultView({
    calculator_type: FREEDOM_CALCULATOR_TYPE,
    calculator_version: FREEDOM_CALCULATOR_VERSION,
  });
}

/**
 * Freedom results CTA — "Build my Freedom Blueprint — Step 3".
 * This opens the FREE Blueprint
 * questionnaire, not a purchase: the event is
 * `calculator_report_preview`, and the old misleading name
 * `paid_product_clicked` is deliberately NOT fired any more. The
 * generic cta_click fires alongside, as before.
 */
export function trackFreedomReportPreview(params: {
  /** Which Step 3 CTA was clicked — compact under tiles vs end card. */
  placement?: "compact" | "end";
  /** Whether the carry-forward payload actually landed on device. */
  carry_forward_status?: "written" | "failed" | "no_payload";
} = {}): void {
  trackCalculatorReportPreview({
    calculator_type: FREEDOM_CALCULATOR_TYPE,
    calculator_version: FREEDOM_CALCULATOR_VERSION,
  });
  trackCtaClick({
    cta_id: "build-freedom-blueprint",
    cta_label: "Build my Freedom Blueprint — Step 3",
    destination: "/tools/freedom-blueprint",
    location:
      params.placement === "end"
        ? "freedom-calculator-results-end"
        : "freedom-calculator-results-compact",
  });
  trackEvent("blueprint_cta_click", {
    placement: params.placement ?? "compact",
    carry_forward_status: params.carry_forward_status ?? "written",
  });
}

/**
 * Freedom Footprint questionnaire events (Phase 2). Same pattern as
 * the free-calculator helpers above: thin dataLayer pushes, no
 * financial inputs in any event — only step numbers and banded
 * computed results (freedom_date_band, score_band). These are NEW GA4 event
 * names; a GTM tag/trigger mapping for them is a follow-up (the
 * existing freedom_calculator_* triggers will not catch them).
 *
 * Deliberately left out of the calculator_* standardisation: the
 * Blueprint is a questionnaire, not a calculator, so its step
 * events keep their own names.
 */
export function trackBlueprintStarted(params: {
  entry_source?: "full_score" | "basic_check" | "fire_planner" | "direct" | "resumed";
  prefilled?: boolean;
} = {}): void {
  trackEvent("blueprint_started", params);
}

/**
 * Blueprint entry (conversion PR 1): how the reader arrived and how
 * much carried forward — enums/bands only, never an exact figure.
 * Headline funnel: cta_click → blueprint_entry (full_score) →
 * blueprint_step_completed 1…8 → blueprint_completed.
 */
export function trackBlueprintEntry(params: {
  source: "full_score" | "basic_check" | "fire_planner" | "direct" | "resumed";
  entry_state: "fresh" | "prefilled" | "resumed" | "collision_prompt";
  carried_field_band: "none" | "1-5" | "6-10" | "11+";
}): void {
  trackEvent("blueprint_entry", params);
}

/**
 * Resume banner (homepage/tools, conversion PR 4): shown only when
 * a meaningful Blueprint draft is saved on this device. Location
 * + step only — never figures. New event names need GTM GA4 tags
 * before they reach GA4 (same follow-up as other Blueprint events).
 */
export function trackBlueprintResumeShown(params: {
  location: "homepage" | "tools";
  current_step: number;
}): void {
  trackEvent("blueprint_resume_shown", params);
}

export function trackBlueprintResumeClick(params: {
  location: "homepage" | "tools";
  current_step: number;
}): void {
  trackEvent("blueprint_resume_click", params);
  trackCtaClick({
    cta_id: "blueprint-resume",
    cta_label: "Continue my Freedom Blueprint",
    destination: "/tools/freedom-blueprint",
    location:
      params.location === "homepage"
        ? "homepage-resume-banner"
        : "tools-resume-banner",
  });
}

export function trackBlueprintStepCompleted(step: number): void {
  trackEvent("blueprint_step_completed", { step });
}

/**
 * Blueprint Report price interest (conversion PR 3): optional
 * no-email tap on Step 9 — not a waitlist, no signup, nothing is
 * collected. Enum price point only; no financial inputs or PII.
 */
export function trackBlueprintInterestClick(params: {
  price_point: "S$29" | "S$39" | "S$49";
}): void {
  trackEvent("blueprint_interest_click", params);
}

/** Step 9 matched next step. Target enum only, never figures. */
export function trackBlueprintNextStep(params: {
  target: "passive-income" | "property-loan-article" | "cpf-frs-article";
}): void {
  trackEvent("blueprint_next_step_click", params);
}

export function trackBlueprintReviewed(params: {
  freedom_date_label: string;
  score_total: number;
}): void {
  // Fire only on a genuine ok:true engine result, mirroring
  // trackFreedomCalculatorCompleted's success-only gate. A result
  // whose freedom date is not reached within the projection (the
  // engine's NOT_REACHED label, which carries no year) is still a
  // genuine completion: it fires with
  // freedom_date_band "not_reached" rather than not firing at all.
  if (
    !Number.isFinite(params.score_total) ||
    params.score_total < 0 ||
    params.score_total > 100
  ) {
    return;
  }
  const dateBand =
    typeof params.freedom_date_label === "string"
      ? freedomDateBand(params.freedom_date_label)
      : null;
  trackEvent("blueprint_reviewed", {
    freedom_date_band: dateBand ?? "not_reached",
    score_band: scoreBand(params.score_total),
  });
}

/**
 * Freedom Blueprint 8-step flow events. Banded/enum payloads only —
 * never an exact figure a visitor typed.
 */
export function trackBlueprintStepViewed(params: {
  step: number;
  mode: "individual" | "household";
}): void {
  trackEvent("blueprint_step_viewed", params);
}

export function trackBlueprintStepDone(params: {
  step: number;
  prefilled: boolean;
}): void {
  trackEvent("blueprint_step_completed", params);
}

export function trackBlueprintCompleted(params: {
  freedom_age_band: "<45" | "45-54" | "55-64" | "65+";
}): void {
  trackEvent("blueprint_completed", params);
}

export function trackBlueprintLeverToggled(params: {
  lever: "save_500" | "spend_minus_10" | "return_plus_1";
}): void {
  trackEvent("blueprint_lever_toggled", params);
}

export function trackBlueprintSummaryExported(params: {
  format: "print_pdf" | "copy_text" | "csv_report" | "html_report";
}): void {
  trackEvent("blueprint_summary_exported", params);
}

/* ------------------------------------------------------------------ */
/* Articles (G2, G6)                                                   */
/* ------------------------------------------------------------------ */

export function trackArticleView(params: {
  article_slug: string;
  article_title: string;
  article_category: string;
}): void {
  trackEvent("article_view", params);
}

/**
 * article_engaged — the reader has spent 30s on the article with
 * the tab visible (cumulative visible time; see ArticleAnalytics).
 */
export function trackArticleEngaged(params: {
  article_slug: string;
  article_title: string;
  article_category: string;
}): void {
  trackEvent("article_engaged", params);
}

export function trackArticleScroll75(params: {
  article_slug: string;
  article_title: string;
  article_category: string;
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
    cta_label: "Get your Full Freedom Score",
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
    cta_label: "Explore your Freedom Blueprint",
    destination: "/tools/freedom-blueprint",
    location: params.cta_placement,
  });
}

/**
 * Interactive retirement article events. These carry only the
 * article identity, section and the reader's selected illustrative
 * scenario/assumption — never personal financial inputs or PII.
 * Each new name needs its own GTM GA4 Event tag before it reaches
 * GA4 (see docs/analytics.md §1.11/§3.3).
 */
export function trackHouseholdScenarioSelect(params: {
  article_slug: string;
  article_title: string;
  section: string;
  household_scenario: string;
}): void {
  trackEvent("household_scenario_select", params);
}

export function trackInflationAssumptionChange(params: {
  article_slug: string;
  article_title: string;
  section: string;
  inflation_assumption_percent: number;
}): void {
  trackEvent("inflation_assumption_change", params);
}

/** Primary in-article Freedom Score CTA. Also preserves the existing
 * article-calculator and generic CTA funnels, once each. */
export function trackFreedomScoreCtaClick(params: {
  article_slug: string;
  article_title: string;
  section: string;
}): void {
  trackEvent("freedom_score_cta_click", params);
  trackFreedomCalculatorClick({
    article_slug: params.article_slug,
    article_title: params.article_title,
    cta_placement: params.section,
  });
}

export function trackRelatedArticleClick(params: {
  article_slug: string;
  article_title: string;
  related_article_slug: string;
  related_article_title: string;
  section: string;
}): void {
  trackEvent("related_article_click", params);
}

/* ------------------------------------------------------------------ */
/* Homepage Freedom Score section (spec §11)                           */
/* ------------------------------------------------------------------ */

/**
 * The homepage Freedom Score section shows an ILLUSTRATIVE example
 * (72/100) and computes no personal score, so there is deliberately
 * no calculator_type / calculator_version on these events — this is
 * not a calculator. Full-calculator starts and completions are
 * already tracked by trackFreedomCalculatorStarted /
 * trackFreedomCalculatorCompleted in the calculator itself; the
 * section only tracks reaching it.
 *
 * Privacy (G7): the explorer events send the input NAME only — never
 * the typed expenses value or the selected rate.
 */

/** Section impression — fires once, when the section enters the viewport. */
export function trackHomepageFreedomScoreSectionView(): void {
  trackEvent("freedom_score_section_view", {
    section: "homepage-freedom-score",
  });
}

/** Primary CTA "Take the Full Freedom Score" — dual-fires cta_click. */
export function trackHomepageFreedomScoreCtaClick(): void {
  trackCtaClick({
    cta_id: "homepage-freedom-score-calculate",
    cta_label: "Get your Full Freedom Score",
    destination: "/tools/freedom-calculator",
    location: "homepage-freedom-score-section",
  });
}

/** Any methodology link in the section — `label` is the link text. */
export function trackHomepageFreedomScoreMethodologyClick(
  label: string,
): void {
  trackCtaClick({
    cta_id: "homepage-freedom-score-methodology",
    cta_label: label,
    destination: "/freedom-score-methodology",
    location: "homepage-freedom-score-section",
  });
}

/** First interaction with the Freedom Number explorer, once per load. */
export function trackFreedomNumberExplorerUsed(): void {
  trackEvent("freedom_number_explorer_used", {
    section: "homepage-freedom-score",
  });
}

/** An explorer input changed — `input` is the field name, never the value. */
export function trackFreedomNumberExplorerChange(
  input: "monthly_expenses" | "withdrawal_rate",
): void {
  trackEvent("freedom_number_explorer_change", {
    section: "homepage-freedom-score",
    input,
  });
}

/**
 * Blueprint Report sales page view (paid journey, 2026-12-24).
 * Enum-only: no price paid, no figures, no PII. New GA4 event
 * name — needs one GTM event tag before it lands in GA4
 * (human GTM step, docs/analytics.md); until then the existing
 * cta_click tag still measures sales-page CTA demand.
 */
export function trackBlueprintReportView(): void {
  trackEvent("blueprint_report_view", { location: "blueprint-report" });
}

export function trackCtaClick(params: {
  cta_id: string;
  cta_label: string;
  destination: string;
  location: string;
}): void {
  trackEvent("cta_click", params);
}

/* ------------------------------------------------------------------ */
/* Website Enhancement §6.4 events                                     */
/*                                                                     */
/* The eight canonical events from the Enhancement spec §6.4 table.    */
/* Privacy: the three Basic Freedom Check lifecycle events carry ZERO  */
/* parameters — the check's figures never leave the page (see          */
/* components/BasicFreedomCheck.tsx). The click events carry only      */
/* slugs / titles / locations — no financial inputs, no PII, ever.     */
/* These are NEW GA4 event names; one GTM event tag per name is a      */
/* human GTM/GA4-Admin step (see docs/analytics.md §3.3).              */
/* Free Basic Freedom Score redesign Phase 5 (spec Part 16, §1.9)     */
/* adds six more event names for the Basic Freedom Check below; the    */
/* same GTM-tag rule applies to each of them.                          */
/* ------------------------------------------------------------------ */

/**
 * homepage_view — the homepage mounted (once per mount). The funnel
 * denominator for the homepage → Basic Freedom Check start rate.
 * Distinct from the GTM Google tag's initial-load `page_view` and
 * from the code-side soft-nav `page_view` — this is a separate code
 * event, so it does not double-count with Enhanced Measurement's
 * page_view.
 */
export function trackHomepageView(): void {
  trackEvent("homepage_view");
}

/**
 * Basic Freedom Check lifecycle — freedom_check_* zero parameters;
 * calculator_start/complete dual-fire carries enum identity/status only. Start is
 * the first Recalculate / Calculate click (the calculation action);
 * complete is a calculation that passed validation; result view is
 * the results rendering. No figure, no identifier, no PII is ever
 * attached — the check's inputs stay in the page's React state.
 */
function fireFreedomCheckStart(): void {
  trackEvent("freedom_check_start");
  // GTM v4 tags calculator_start/complete; homepage BFC previously
  // pushed only freedom_check_*, so calculator funnel stayed zero.
  // Enum identity/status only — no figure, age or input, ever.
  trackCalculatorStart({
    calculator_type: BASIC_FREEDOM_CHECK_TYPE,
    calculator_version: BASIC_FREEDOM_CHECK_VERSION,
  });
}

export function trackFreedomCheckStart(): void {
  ensureFunnelStart("freedom-check", fireFreedomCheckStart);
}

export function trackFreedomCheckComplete(): void {
  ensureFunnelComplete("freedom-check", fireFreedomCheckStart, () => {
    trackEvent("freedom_check_complete");
    trackEvent("calculator_complete", {
      calculator_type: BASIC_FREEDOM_CHECK_TYPE,
      calculator_version: BASIC_FREEDOM_CHECK_VERSION,
      completion_status: "completed" satisfies CalculatorCompletionStatus,
    });
  });
}

export function trackFreedomCheckResultView(): void {
  trackEvent("freedom_check_result_view");
}

/**
 * Free Basic Freedom Score redesign Phase 5 (spec Part 16): the
 * remaining check events. (a) calculator_view is the existing
 * generic helper (trackCalculatorView) with the new
 * "basic-freedom-check" type — decision 9's default; the type and
 * version identify the tool only, never the visitor or any figure.
 * (b), (c), (f) and (g) below carry ZERO parameters, like
 * freedom_check_start / complete / result_view. (h) and (i) carry
 * the selected educational preference only — never a figure, age,
 * amount or identifier.
 */
export function trackFreedomCheckFirstInput(): void {
  trackEvent("freedom_check_first_input");
}

export function trackFreedomCheckInputsComplete(): void {
  trackEvent("freedom_check_inputs_complete");
}

export function trackFreedomCheckAssumptionsExpanded(): void {
  trackEvent("freedom_check_assumptions_expanded");
}

export function trackFreedomCheckPathwayView(): void {
  trackEvent("freedom_check_pathway_view");
}

/**
 * freedom_check_funding_selected — a funding approach was picked in
 * the Basic Freedom Check (spec Part 10). `funding_approach` is one
 * of "portfolio" | "passive-income" | "hybrid" | "flexible-work":
 * an educational preference, not a financial input. Fires on every
 * selection; clearing a selection fires nothing.
 */
export function trackFreedomCheckFundingSelected(params: {
  funding_approach: string;
}): void {
  trackEvent("freedom_check_funding_selected", params);
}

/**
 * freedom_check_lifestyle_selected — a desired lifestyle was picked
 * (spec Part 11). Callers pass the display value ("Lean" |
 * "Comfortable" | "Affluent"); it is normalised to lowercase here so
 * the `lifestyle` param matches the FIRE calculator's lowercase
 * values (lean/comfortable/fat/custom) in GA4. An educational
 * preference, not a financial input. Fires on every selection;
 * clearing a selection fires nothing.
 */
export function trackFreedomCheckLifestyleSelected(params: {
  lifestyle: string;
}): void {
  trackEvent("freedom_check_lifestyle_selected", {
    lifestyle: params.lifestyle.toLowerCase(),
  });
}

/**
 * freedom_blueprint_click from the Basic Freedom Check's own
 * Blueprint CTA (spec Part 12). The article helper
 * trackFreedomBlueprintClick cannot be reused here: its parameters
 * are article_slug / article_title / cta_placement, and there is no
 * article in this call site. This sibling fires the same event name
 * with `location` only, and dual-fires the same cta_click shape with
 * a BFC-specific cta_id.
 */
export function trackBasicFreedomCheckBlueprintClick(params: {
  location: string;
}): void {
  trackEvent("freedom_blueprint_click", params);
  trackCtaClick({
    cta_id: "freedom-blueprint-basic-freedom-check",
    cta_label: "Build my Freedom Blueprint",
    destination: "/tools/freedom-blueprint",
    location: params.location,
  });
}

/**
 * full_freedom_score_click — a click on a link to the full Freedom
 * Score calculator. `location` is where the click happened
 * ("basic-freedom-check-results" | "tools-page" | "homepage-tools" |
 * "pillar-next-steps" | "calculator-next-steps" | "article-cta").
 * No financial inputs, no PII.
 */
export function trackFullFreedomScoreClick(params: {
  location: string;
}): void {
  trackEvent("full_freedom_score_click", params);
}

/**
 * wealth_tool_click — a click on a tool card. `tool` is the tool's
 * path segment from its href (e.g. "freedom-calculator",
 * "net-worth", "fire", "passive-income", "freedom-blueprint").
 */
export function trackWealthToolClick(params: {
  tool: string;
  location: string;
}): void {
  trackEvent("wealth_tool_click", params);
}

/**
 * pillar_click — a click on a pillar card. `pillar` is the pillar
 * slug (e.g. "fire-and-freedom").
 */
export function trackPillarClick(params: {
  pillar: string;
  location: string;
}): void {
  trackEvent("pillar_click", params);
}

/**
 * article_click — a click on an article card. `article_title` is
 * optional; the slug is the stable identifier.
 */
export function trackArticleClick(params: {
  article_slug: string;
  location: string;
  article_title?: string;
}): void {
  trackEvent("article_click", params);
}

/* ------------------------------------------------------------------ */
/* Homepage Featured Articles (Enhancement v1.0 §9)                    */
/*                                                                     */
/* Three events for the fixed editorial section that replaced the      */
/* dynamic Top 3 (PR #34 section rebuild; this PR adds the tracking   */
/* and retires the ranking system). Privacy: these carry only          */
/* titles / positions / paths / the page URL — no financial inputs,    */
/* no PII, ever. Like every other custom event they still need a GTM   */
/* event tag each (§3.3) before they reach GA4 — the container still   */
/* has zero GA4 Event tags, so today they land in the dataLayer only.  */
/* ------------------------------------------------------------------ */

/** Section impression — fires once, when the section enters the viewport. */
export function trackFeaturedSectionView(): void {
  trackEvent("featured_section_view", {
    section: "homepage-featured-articles",
  });
}

/**
 * featured_article_click — a click on a homepage featured article
 * card. Replaces article_click on these cards only (user decision 8):
 * pillar hubs and Related Reading keep firing article_click.
 * `article_title` is the DISPLAYED title (the spec override, e.g.
 * "Financially Independent Without A Salary"); `article_position`
 * is 1, 2 or 3 in the fixed section order; `article_url` is the
 * article path; `page_location` is the full page URL, computed here
 * (same pattern as trackShareClick's article_share alias).
 */
export function trackFeaturedArticleClick(params: {
  article_title: string;
  article_position: number;
  article_url: string;
}): void {
  trackEvent("featured_article_click", {
    ...params,
    page_location:
      typeof window !== "undefined" ? window.location.href : "",
  });
}

/** "Explore All Articles →" CTA below the featured cards. */
export function trackExploreAllArticlesClick(): void {
  trackEvent("explore_all_articles_click");
}

/* ------------------------------------------------------------------ */
/* Newsletter (G8)                                                     */
/* ------------------------------------------------------------------ */

/**
 * Newsletter signup — DORMANT since email signup was disabled
 * (owner decision 2026-12-22, PR #117): no form renders and
 * /api/newsletter returns 410, so this cannot fire. Kept only for a
 * deliberate re-enable decision. When live it fired ONLY on a
 * successful /api/newsletter response (res.ok), never on an error.
 * Fires the GA4 recommended `sign_up` (method "kit_double_optin":
 * the API creates the subscriber as inactive so Kit sends the
 * double opt-in confirmation email — verified in
 * app/api/newsletter/route.ts) alongside the legacy
 * `newsletter_signup`.
 */
export function trackNewsletterSignup(params: {
  source: string;
  already_subscribed: boolean;
}): void {
  trackEvent("newsletter_signup", params);
  trackEvent("sign_up", {
    method: "kit_double_optin",
    source: params.source,
    already_subscribed: params.already_subscribed,
  });
}

/* ------------------------------------------------------------------ */
/* Sharing (G6)                                                        */
/* ------------------------------------------------------------------ */

export function trackShareClick(params: {
  platform: SharePlatform;
  article_slug: string | null;
  article_title: string;
  article_category?: string;
  content_url: string;
  location: ShareLocation;
}): void {
  trackEvent("share_click", {
    platform: params.platform,
    article_slug: params.article_slug,
    article_title: params.article_title,
    content_url: params.content_url,
    location: params.location,
  });
  // GA4 standard alias: article_share, with the required params
  // (article_title, article_category, page_location). Fires
  // alongside share_click until GTM tags are migrated.
  trackEvent("article_share", {
    article_title: params.article_title,
    article_category: params.article_category ?? "",
    page_location:
      typeof window !== "undefined" ? window.location.href : "",
    platform: params.platform,
    article_slug: params.article_slug,
    content_url: params.content_url,
  });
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

/* ------------------------------------------------------------------ */
/* S$500K Cash Allocation Planner (G5)                                 */
/* ------------------------------------------------------------------ */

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
 * calculatorAmountRange), alongside article_slug.
 * All three events now also carry calculator_type
 * ("cash-allocation") + calculator_version so the planner shares
 * the same param shape as the FIRE / Freedom calculators.
 */
export const CASH_ALLOCATION_CALCULATOR_ID = "cash-allocation";

export type CashAllocationAmountRange = CalculatorAmountRange;

/** Coarse bucket for a cash total — never the user's exact amount. */
export function cashAllocationAmountRange(
  amount: number,
): CashAllocationAmountRange {
  return calculatorAmountRange(amount);
}

export function trackCashAllocationStarted(params: {
  article_slug: string;
}): void {
  trackEvent("calculator_start", {
    calculator_id: CASH_ALLOCATION_CALCULATOR_ID,
    calculator_type: CASH_ALLOCATION_CALCULATOR_TYPE,
    calculator_version: CASH_ALLOCATION_CALCULATOR_VERSION,
    completion_status: "started" satisfies CalculatorCompletionStatus,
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
    calculator_type: CASH_ALLOCATION_CALCULATOR_TYPE,
    calculator_version: CASH_ALLOCATION_CALCULATOR_VERSION,
    completion_status: "completed" satisfies CalculatorCompletionStatus,
    article_slug: params.article_slug,
    calculator_amount_range: params.calculator_amount_range,
  });
}

export function trackCashAllocationReset(params: {
  article_slug: string;
}): void {
  trackEvent("calculator_reset", {
    calculator_id: CASH_ALLOCATION_CALCULATOR_ID,
    calculator_type: CASH_ALLOCATION_CALCULATOR_TYPE,
    calculator_version: CASH_ALLOCATION_CALCULATOR_VERSION,
    ...params,
  });
}

/* ------------------------------------------------------------------ */
/* Monetisation — DORMANT (G9)                                         */
/*                                                                     */
/* These functions exist so a future paid-reports checkout can call   */
/* them, but NOTHING calls them today: there is no checkout, no paid   */
/* product and no payment provider in the repo. Do not wire them to    */
/* any button or page until a real checkout exists, and never fire     */
/* `purchase` from a click — only after a confirmed successful         */
/* payment (trackPurchase enforces this: payment_confirmed must be    */
/* true and transaction_id non-empty, or nothing fires).               */
/* ------------------------------------------------------------------ */

export function trackReportPreview(params: {
  item_id: string;
  item_name: string;
}): void {
  trackEvent("report_preview", params);
}

export function trackBeginCheckout(params: {
  item_id: string;
  item_name: string;
  value: number;
  currency: "SGD";
}): void {
  trackEvent("begin_checkout", params);
}

export function trackPurchase(params: {
  transaction_id: string;
  value: number;
  currency: "SGD";
  item_name: string;
  item_id: string;
  /**
   * MUST be true, set only after the payment provider confirms the
   * payment succeeded. Passing false (or omitting it) fires nothing.
   */
  payment_confirmed: boolean;
}): void {
  if (!params.payment_confirmed) return;
  if (
    typeof params.transaction_id !== "string" ||
    params.transaction_id === "" ||
    !Number.isFinite(params.value)
  ) {
    return;
  }
  const { payment_confirmed: _confirmed, ...ga4Params } = params;
  void _confirmed;
  trackEvent("purchase", ga4Params);
}

export function trackReportDownload(params: {
  item_id: string;
  item_name: string;
  transaction_id?: string;
}): void {
  trackEvent("report_download", params);
}
