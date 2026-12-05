"use client";

import { useEffect, useRef } from "react";
import { PILLARS } from "@/content/site";
import Reveal from "@/components/Reveal";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import { trackSixPillarsSectionView } from "@/lib/analytics";

export default function Pillars() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewTracked = useRef(false);

  // Section impression, once, when the section enters the viewport.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !viewTracked.current) {
          viewTracked.current = true;
          trackSixPillarsSectionView();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="framework"
      aria-labelledby="what-is-heading"
      className="scroll-mt-20 bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-emerald">
            The MyMoneyDecoder Framework
          </p>
          <h2
            id="what-is-heading"
            className="mx-auto mt-3 max-w-3xl text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Six Pillars. One Framework for Wealth and Freedom.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate">
            Wealth is more than accumulating money. It&rsquo;s about designing
            the life you want — and every pillar is a step toward it.
          </p>
        </Reveal>

        <Reveal className="mt-12">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.slug}
                className="group flex flex-col rounded-xl border border-sage bg-ivory p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg"
              >
                <p className="font-display text-2xl font-extrabold text-gold">
                  {pillar.number}
                </p>
                <h3 className="mt-3 font-display text-xl font-bold text-navy">
                  <TrackedCtaLink
                    href={pillar.href}
                    ctaId={`pillar-${pillar.slug}`}
                    ctaLabel={pillar.title}
                    location="homepage-six-pillars"
                    className="transition-colors group-hover:text-emerald"
                  >
                    {pillar.title}
                  </TrackedCtaLink>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                  {pillar.description}
                </p>
                <TrackedCtaLink
                  href={pillar.href}
                  ctaId={`pillar-${pillar.slug}`}
                  ctaLabel={`Explore ${pillar.title}`}
                  location="homepage-six-pillars"
                  ariaLabel={`Explore ${pillar.title}`}
                  className="mt-4 text-sm font-semibold text-emerald hover:text-navy"
                >
                  Explore →
                </TrackedCtaLink>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
