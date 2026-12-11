/**
 * The FIRE trade-off, visualised: save tax today, give up some
 * liquidity, potentially build retirement wealth. The tension between
 * tax efficiency and financial flexibility, in one line.
 */

const STEPS = [
  "Save tax today",
  "Give up some liquidity",
  "Potentially build retirement wealth",
] as const;

export default function SrsTradeoff() {
  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
      {STEPS.map((step, index) => (
        <div key={step} className="flex flex-1 flex-col items-center gap-2 sm:flex-row">
          <div className="w-full flex-1 rounded-xl border border-sage bg-ivory px-4 py-4 text-center">
            <p className="font-display text-base font-extrabold leading-snug text-navy">
              {step}
            </p>
          </div>
          {index < STEPS.length - 1 && (
            <span
              aria-hidden="true"
              className="py-0.5 font-display text-lg font-extrabold leading-none text-gold-dark sm:px-1 sm:py-0"
            >
              ↔
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
