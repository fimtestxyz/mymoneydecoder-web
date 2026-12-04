/**
 * Site feature flags — one place to switch homepage sections on and off.
 * These are build-time constants; flipping one and redeploying is the
 * whole change.
 */

/**
 * Show the newsletter signup section on the homepage. When true, the
 * signup form appears after the founder section on the homepage only
 * (article pages and /my-story do not mount it — the footer carries
 * the compact variant site-wide instead). The form posts to
 * /api/newsletter (Kit); if the Kit keys are not configured in Vercel
 * it shows "coming soon" instead of pretending the signup worked.
 */
export const SHOW_NEWSLETTER_ON_HOMEPAGE = true;
