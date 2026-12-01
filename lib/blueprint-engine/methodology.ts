/**
 * Methodology versioning (MVP-PLAN §3.1).
 *
 * `METHODOLOGY_VERSION` is stamped on every calculation result and every
 * report. Changing a default, a formula or an assumption bumps the
 * version, so "PDF values match calculator outputs" stays auditable
 * after the fact. See CHANGELOG.md next to this file.
 */
export const METHODOLOGY_VERSION = "1.0.0";

/**
 * Exact outcome string when financial independence is not reached
 * within the projection horizon (PRD §4E). Never a fabricated date.
 */
export const NOT_REACHED = "Not reached within current projection";

/**
 * Simplified MVP CPF accessibility ages (see METHODOLOGY.md).
 * Balances become eligible at 55; CPF LIFE payouts start at 65 or 70.
 */
export const CPF_ACCESSIBILITY_AGE = 55;

/**
 * A freedom date must leave at least this many months of retirement
 * in the projection. Without it, a plan could "reach freedom" one
 * month before longevity by funding a single month — a meaningless
 * date. Mirrors the free calculator, which stops its search before
 * the longevity age.
 */
export const MIN_RETIREMENT_MONTHS = 12;
