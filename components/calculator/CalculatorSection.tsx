import type { ReactNode } from "react";

/**
 * CalculatorSection — the shared section shell for every calculator
 * page (2.0 spec §6E + §10 design system: one consistent product
 * interface).
 *
 * Calculator pages follow the same four-part order as the plain-HTML
 * sister calculators: inputs → assumptions → results → insights.
 * Each part is one of these sections, with the same eyebrow, heading
 * and description shape, so moving between calculators never means
 * re-learning the page. Token classes only; no new colours.
 */

export default function CalculatorSection({
  eyebrow,
  title,
  description,
  children,
}: {
  /** Small uppercase label above the heading, e.g. "Inputs". */
  eyebrow?: string;
  /** The section heading. */
  title: string;
  /** One or two sentences saying what this part is for. */
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      {eyebrow !== undefined && (
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 font-display text-2xl font-extrabold text-navy">
        {title}
      </h2>
      {description !== undefined && (
        <p className="mt-2 max-w-2xl leading-relaxed text-slate">
          {description}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}
