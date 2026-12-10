// Flat inline icons for the calculator buttons — no icon font, no
// external files, no dependency. Every icon is a small geometric SVG
// using currentColor, so it inherits the button's text colour. Icons
// sit next to the text label (never instead of it) and are hidden
// from assistive tech; pass className for spacing/alignment.
import type { JSX } from "react";

type IconProps = {
  className?: string;
};

function Svg({
  className,
  children,
}: IconProps & { children: React.ReactNode }): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

// Arrow pointing down into a tray — download.
export function DownloadIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </Svg>
  );
}

// Two overlapping rectangles — copy.
export function CopyIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </Svg>
  );
}

// Rectangle with a sun and a mountain line — picture / image.
export function ImageIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </Svg>
  );
}

// Three circles joined by lines — share.
export function ShareIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </Svg>
  );
}

// Speech bubble — messaging / WhatsApp.
export function MessageIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </Svg>
  );
}

// Circular arrow pointing back — reset / start again.
export function ResetIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
    </Svg>
  );
}

// Chevron pointing right — continue / see results.
export function ChevronRightIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <polyline points="9 18 15 12 9 6" />
    </Svg>
  );
}

// Chevron pointing left — back.
export function ChevronLeftIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <polyline points="15 18 9 12 15 6" />
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// Six Wealth Pillar icons (brief v1.0 §4, suggested Lucide line icons).
// Drawn inline in the same style as the icons above — no lucide-react
// dependency was added, to keep the site dependency-free for icons.
// Paths follow the Lucide line-icon shapes (landmark, trending-up,
// flag, sliders-horizontal, shield-check, heart).
// ---------------------------------------------------------------------------

// Classical building — Wealth Foundations.
export function LandmarkIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <line x1="3" y1="22" x2="21" y2="22" />
      <line x1="6" y1="18" x2="6" y2="11" />
      <line x1="10" y1="18" x2="10" y2="11" />
      <line x1="14" y1="18" x2="14" y2="11" />
      <line x1="18" y1="18" x2="18" y2="11" />
      <polygon points="12 2 20 7 4 7" />
    </Svg>
  );
}

// Rising chart line — Wealth Building.
export function TrendingUpIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </Svg>
  );
}

// Flag — FIRE & Freedom.
export function FlagIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </Svg>
  );
}

// Horizontal sliders — Wealth Optimisation.
export function SlidersHorizontalIcon({
  className,
}: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <line x1="21" y1="4" x2="14" y2="4" />
      <line x1="10" y1="4" x2="3" y2="4" />
      <line x1="21" y1="12" x2="12" y2="12" />
      <line x1="8" y1="12" x2="3" y2="12" />
      <line x1="21" y1="20" x2="16" y2="20" />
      <line x1="12" y1="20" x2="3" y2="20" />
      <line x1="14" y1="2" x2="14" y2="6" />
      <line x1="8" y1="10" x2="8" y2="14" />
      <line x1="16" y1="18" x2="16" y2="22" />
    </Svg>
  );
}

// Shield with a check — Wealth Preservation.
export function ShieldCheckIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </Svg>
  );
}

// Heart — Life & Money.
export function HeartIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </Svg>
  );
}

// ---------------------------------------------------------------------------
// Homepage tool-card visuals (2026-12-10). One line icon per featured
// calculator, drawn in the same style as the icons above — no new
// dependency. Each is shown large in a tinted tile at the top of its
// Tools-section card, so the four calculators read as visuals first,
// not as four blocks of text. Paths follow Lucide line-icon shapes
// where one exists (gauge, bar-chart-3); the other two are drawn to
// match: a target for the Freedom Number, a solid-then-dashed rising
// line for the projection.
// ---------------------------------------------------------------------------

// Semicircular gauge with a needle — Freedom Score (readiness).
export function GaugeIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <path d="m12 14 4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </Svg>
  );
}

// Concentric target — Freedom Number (the number is the target).
export function TargetIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </Svg>
  );
}

// Three rising bars — Passive Income Calculator (income streams).
export function IncomeBarsIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </Svg>
  );
}

// Rising line, solid then dashed — Wealth Projection (the plan, then
// the projected path). The dashed half is the projection, not history.
export function ProjectionIcon({ className }: IconProps): JSX.Element {
  return (
    <Svg className={className}>
      <polyline points="3 17 9 11 13 13" />
      <polyline points="13 13 21 5" strokeDasharray="3 2" />
      <circle cx="21" cy="5" r="1.5" fill="currentColor" stroke="none" />
    </Svg>
  );
}
