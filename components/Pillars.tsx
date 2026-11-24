import Link from "next/link";
import { PILLARS } from "@/content/site";

export default function Pillars() {
  return (
    <section aria-labelledby="what-is-heading" className="bg-ivory">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2
          id="what-is-heading"
          className="mx-auto max-w-3xl text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          Wealth is more than accumulating money. It&rsquo;s about designing
          the life you want.
        </h2>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.slug}
              className="flex flex-col rounded-xl border border-sage bg-white p-6"
            >
              <p className="font-display text-sm font-bold text-gold">
                {pillar.number}
              </p>
              <h3 className="mt-3 font-display text-xl font-bold text-navy">
                <Link href={pillar.href} className="hover:text-emerald">
                  {pillar.title}
                </Link>
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                {pillar.description}
              </p>
              <Link
                href={pillar.href}
                className="mt-4 text-sm font-semibold text-emerald hover:text-navy"
                aria-label={`Explore ${pillar.title}`}
              >
                Explore →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
