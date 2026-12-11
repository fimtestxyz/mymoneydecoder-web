import type { ReactNode } from "react";

/**
 * Shared card presentation (design-system bundle, 2026-12-11).
 * One radius (rounded-card = 1rem), border, surface and shadow;
 * interactive cards share one hover (lift + cardHover shadow +
 * emerald-dark border). Use the wrapper where markup allows, or the
 * class constants where a wrapper would be invasive (link cards,
 * article elements, conditional classes).
 */
export const cardClasses =
  "rounded-card border border-sage bg-white shadow-card";
export const cardHoverClasses =
  "transition duration-300 hover:-translate-y-0.5 hover:border-emerald-dark hover:shadow-card-hover";
export const interactiveCardClasses = `${cardClasses} ${cardHoverClasses}`;
/** Thumbnail/media inside a card: flush top, card radius. */
export const cardMediaClasses = "block overflow-hidden rounded-t-card";

export function Card({
  className = "",
  interactive = false,
  children,
}: {
  className?: string;
  interactive?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`${interactive ? interactiveCardClasses : cardClasses} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export default Card;
