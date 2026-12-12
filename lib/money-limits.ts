/**
 * Shared sanity cap for money inputs across the calculators.
 *
 * S$1 billion per field is far above any household figure these
 * tools are built for, and it keeps arithmetic finite: without a
 * cap, a typed 1e308 overflowed to Infinity downstream and was
 * silently treated as missing. Engines either reject values above
 * the cap (validation) or clamp to it (sanitisers) — never let a
 * non-finite result reach the display.
 */
export const MAX_MONEY_INPUT = 1_000_000_000;

/** Clamp a money value into [0, MAX_MONEY_INPUT]; non-finite → 0. */
export function clampMoneyInput(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(MAX_MONEY_INPUT, Math.max(0, value));
}
