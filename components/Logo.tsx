/**
 * The MD growth-path emblem — ascending bars with an upward arrow —
 * drawn as inline SVG (no image files). Colours come from Tailwind tokens.
 */
export function Emblem({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="MyMoneyDecoder emblem"
      className={className}
    >
      <rect x="6" y="36" width="11" height="22" rx="2" className="fill-emerald" />
      <rect x="23" y="26" width="11" height="32" rx="2" className="fill-emerald" />
      <rect x="40" y="16" width="11" height="42" rx="2" className="fill-gold" />
      <path
        d="M44 18 L59 3 M50 3 H59 V12"
        className="stroke-gold"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type LogoProps = {
  /** Compact mode shows the emblem only (mobile nav, favicon-sized contexts). */
  compact?: boolean;
  /** Light mode renders the wordmark in ivory (for navy backgrounds). */
  light?: boolean;
  className?: string;
};

export default function Logo({ compact = false, light = false, className = "" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Emblem className="h-9 w-9 shrink-0" />
      {!compact && (
        <span
          className={`font-display text-xl font-bold lowercase tracking-tight ${
            light ? "text-ivory" : "text-navy"
          }`}
        >
          mymoneydecoder
        </span>
      )}
    </span>
  );
}
