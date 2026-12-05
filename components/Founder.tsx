import Image from "next/image";
import { FOUNDER_LINE } from "@/content/site";
import TrackedCtaLink from "@/components/TrackedCtaLink";

/**
 * Founder (§8) — Yumi, former banking professional. The description
 * is the approved /my-story sentence (17+ years, digital
 * acquisition and wealth sales analytics); the V2 spec's verbatim
 * §8 text was not in the handoff, so Anna should confirm or replace
 * it. Portrait is the approved founder image already used on
 * /my-story (public/images/yumi-profile.jpg) — no new imagery.
 */
export default function Founder() {
  return (
    <section aria-labelledby="founder-heading" className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Meet the Founder
            </p>
            <h2
              id="founder-heading"
              className="mt-4 font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl"
            >
              Built on Banking Experience. Driven by a Belief in
              Financial Freedom.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ivory/85">
              Yumi is the founder of MyMoneyDecoder. She brings more
              than 17 years of experience in the banking industry, with
              professional experience spanning digital acquisition,
              wealth sales analytics and data-driven business
              decision-making.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ivory/70">
              {FOUNDER_LINE}
            </p>
            <TrackedCtaLink
              href="/my-story"
              ctaId="homepage-founder-meet"
              ctaLabel="Meet the Founder"
              location="homepage-founder"
              className="mt-8 inline-block rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
            >
              Meet the Founder
            </TrackedCtaLink>
          </div>
          <figure className="overflow-hidden rounded-2xl border border-gold/40 bg-white/5">
            <Image
              src="/images/yumi-profile.jpg"
              alt="Illustrated portrait of Yumi Han, founder of MyMoneyDecoder"
              width={1280}
              height={1280}
              className="aspect-square w-full object-cover"
            />
            <figcaption className="px-6 py-4 text-center text-sm leading-relaxed text-ivory/70">
              Yumi Han — founder of MyMoneyDecoder.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
