import Link from "next/link";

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
 */
export default function NextSteps({ links }: { links: NextStepLink[] }) {
  return (
    <section
      aria-labelledby="next-steps-heading"
      className="mt-10 rounded-2xl border border-sage bg-white p-6 shadow-sm sm:p-8"
    >
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
        Next steps
      </p>
      <h2
        id="next-steps-heading"
        className="mt-2 font-display text-2xl font-extrabold text-navy"
      >
        Where to go next
      </h2>
      <ul className="mt-4 space-y-4">
        {links.map((link) => (
          <li key={link.href}>
            <p className="font-display text-base font-bold text-navy">
              <Link
                href={link.href}
                className="hover:text-emerald"
              >
                {link.title} →
              </Link>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              {link.description}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
