"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import {
  buttonClasses,
  type ButtonSize,
  type ButtonVariant,
} from "@/lib/button-classes";

export { buttonClasses, type ButtonSize, type ButtonVariant };

type SharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
};

/** A real <button> with the shared styles. All native props pass through. */
export function Button({
  variant,
  size,
  fullWidth,
  className,
  children,
  type = "button",
  ...rest
}: SharedProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * A link styled as a button. Pass ctaId/ctaLabel/location to keep the
 * existing cta_click analytics (renders TrackedCtaLink); otherwise a
 * plain next/link. href/labels are rendered exactly as given.
 */
export function CtaLink({
  href,
  variant,
  size,
  fullWidth,
  className,
  children,
  ctaId,
  ctaLabel,
  location,
  ariaLabel,
  onClick,
}: SharedProps & {
  href: string;
  ctaId?: string;
  ctaLabel?: string;
  location?: string;
  ariaLabel?: string;
  onClick?: () => void;
}) {
  const classes = buttonClasses({ variant, size, fullWidth, className });
  if (ctaId && ctaLabel && location) {
    return (
      <TrackedCtaLink
        href={href}
        ctaId={ctaId}
        ctaLabel={ctaLabel}
        location={location}
        className={classes}
      >
        {children}
      </TrackedCtaLink>
    );
  }
  return (
    <Link href={href} className={classes} aria-label={ariaLabel} onClick={onClick}>
      {children}
    </Link>
  );
}

export default Button;
