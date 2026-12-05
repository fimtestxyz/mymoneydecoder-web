"use client";

import Link from "next/link";
import { trackCtaClick } from "@/lib/analytics";

/**
 * A Next.js link that also fires cta_click (cta_id, cta_label,
 * destination, location) on click. The dataLayer push is
 * synchronous, so navigation is never delayed or blocked by it.
 * Use for real CTAs — hero buttons, journey links — never for
 * plain in-text links.
 */
export default function TrackedCtaLink({
  href,
  ctaId,
  ctaLabel,
  location,
  className,
  ariaLabel,
  children,
}: {
  href: string;
  ctaId: string;
  ctaLabel: string;
  location: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      aria-label={ariaLabel}
      onClick={() =>
        trackCtaClick({
          cta_id: ctaId,
          cta_label: ctaLabel,
          destination: href,
          location,
        })
      }
    >
      {children}
    </Link>
  );
}
