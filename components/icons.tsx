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
