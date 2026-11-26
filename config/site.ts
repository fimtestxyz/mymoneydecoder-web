/**
 * Site feature flags — one place to switch homepage sections on and off.
 * These are build-time constants; flipping one and redeploying is the
 * whole change.
 */

/**
 * Show the newsletter signup section on the homepage. When false, the
 * newsletter section is hidden and the hero shows the FIRE calculator
 * call-to-action instead (the calculator is the primary homepage
 * conversion). The newsletter itself still works on article pages.
 */
export const SHOW_NEWSLETTER_ON_HOMEPAGE = false;
