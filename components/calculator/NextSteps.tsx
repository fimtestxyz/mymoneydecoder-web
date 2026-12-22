"use client";

import Link from "next/link";
import TrackedLink from "@/components/TrackedLink";

export type NextStepLink = {
  href: string;
  title: string;
  description: string;
};

/**
 * NextSteps — the shared "where to go next" section for calculator
 * pages and pillar hubs (Website Enhancement spec §4.5/§5.1: every
 * calculator and pillar page ends with a next-step CTA, not a dead
 * end). Two links: the most useful next calculator or hub for this
 * page. Placed below the calculator, above MethodologyBox — or after
 * the FAQ on a pillar hub. The Freedom Score page already has its own
 * "Next steps" section in the wizard results; this is the page-level
 * equivalent for the other calculators.
 *
 * Client component (§6.4): a link to the full Freedom Score
 * calculator fires `full_freedom_score_click` with the `location`
 * the caller passes ("pillar-next-steps" from a pillar hub,
 * "calculator-next-steps" from a calculator page). Other links are
 * plain Links — no event.
 */
export default function NextSteps({
  links,
  location,
  plain = false,
}: {
  links: NextStepLink[];
  location?: string;
  /** Render without card styling, as a quiet section below a calculator. */
  plain?: boolean;
}) {
  return (
    <section
      aria-labelledby="next-steps-heading"
      className={
        plain
          ? "mt-16 border-t border-sage/80 pt-10"
          : "mt-10 rounded-card border border-sage bg-white p-6 shadow-card sm:p-8"
      }
    >
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        Next steps
      </p>
      <h2
        id="next-steps-heading"
        className="mt-2 font-display text-2xl font-extrabold text-navy"
      >
        Where to go next
      </h2>
      <ul className={plain ? "mt-6 grid gap-8 sm:grid-cols-2" : "mt-4 space-y-4"}>
        {links.map((link) =>
          link.href === "/tools/freedom-calculator" ? (
            <li key={link.href}>
              <p className="font-display text-base font-bold text-navy">
                <TrackedLink
                  href={link.href}
                  events={[
                    {
                      event: "full_freedom_score_click",
                      location: location ?? "next-steps",
                    },
                  ]}
                  className="inline-flex min-h-11 items-center hover:text-emerald-dark"
                >
                  {link.title} →
                </TrackedLink>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                {link.description}
              </p>
            </li>
          ) : (
            <li key={link.href}>
              <p className="font-display text-base font-bold text-navy">
                <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-emerald-dark">
                  {link.title} →
                </Link>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                {link.description}
              </p>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
