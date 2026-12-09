import type { ReactNode } from "react";

/**
 * Disclosure — quiet, native progressive disclosure for calculator
 * detail. Content stays in the DOM (crawlable and available to
 * assistive technology); the browser owns open/close, keyboard and
 * expanded-state semantics through details/summary.
 */
export default function Disclosure({
  title,
  detail,
  children,
  className = "",
  contentClassName = "",
  defaultOpen = false,
}: {
  title: string;
  /** Short key value or context shown beside the title. */
  detail?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  defaultOpen?: boolean;
}) {
  return (
    <details
      open={defaultOpen || undefined}
      className={`border-t border-sage/80 ${className}`}
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3 outline-none focus-visible:ring-4 focus-visible:ring-gold/40 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block font-display text-lg font-extrabold leading-snug text-navy">
            {title}
          </span>
          {detail !== undefined && (
            <span className="mt-0.5 block text-sm leading-snug text-slate">
              {detail}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/50 text-navy transition-transform duration-200 [details[open]>summary>&]:rotate-180"
        >
          <svg
            viewBox="0 0 20 20"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </span>
      </summary>
      <div className={`pb-7 pt-1 ${contentClassName}`}>{children}</div>
    </details>
  );
}
