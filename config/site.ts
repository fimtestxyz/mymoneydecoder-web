/**
 * Site feature flags — one place to switch homepage sections on and off.
 * These are build-time constants; flipping one and redeploying is the
 * whole change.
 */

/**
 * Email signup (Kit newsletter + Blueprint Report notify/waitlist)
 * is disabled by owner decision (2026-12-22). While false, no signup
 * form renders anywhere on the site and /api/newsletter returns 410
 * without contacting Kit. The form components stay in the codebase,
 * dormant, so re-enabling later is a deliberate change here plus
 * restoring the API route — never a silent side effect.
 */
export const EMAIL_SIGNUP_ENABLED = false;

/**
 * Show the newsletter signup section on the homepage. Kept false
 * while EMAIL_SIGNUP_ENABLED is false; the homepage section does
 * not render at all, so no empty space remains.
 */
export const SHOW_NEWSLETTER_ON_HOMEPAGE = false;
