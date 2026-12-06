import Image from "next/image";
import { PILLARS, TAGLINE } from "@/content/site";
import TrackedCtaLink from "@/components/TrackedCtaLink";

const FREEDOM_CHECK_HREF = "#basic-freedom-check";

export default function Hero() {
  return (
    <section className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-gold">
              {TAGLINE}
            </p>
            {/* Brand wordmark, colour-coded like the logo: "my money" in ivory
                (navy on light backgrounds) and "decoder" in emerald. */}
            <p
              aria-label="mymoneydecoder"
              className="mt-6 font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
            >
              <span className="text-ivory">my money</span>
              <span className="text-emerald">decoder</span>
            </p>
            {/* H1 stays "Decode Money. Design Freedom." — user decision
                2026-12-06: the 2.0 headline "YOUR WEALTH. YOUR FREEDOM.
                YOUR NEXT CHAPTER." was NOT adopted. The 2.0 supporting
                copy and secondary CTA below are used instead. */}
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] text-ivory sm:text-5xl lg:text-6xl">
              Decode Money. Design Freedom.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85">
              Understand your wealth, discover your financial freedom
              number and make smarter decisions to build a life on your
              terms.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <TrackedCtaLink
                href={FREEDOM_CHECK_HREF}
                ctaId="hero_freedom_check"
                ctaLabel="Start Your Free Freedom Check"
                location="hero"
                className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
              >
                Start Your Free Freedom Check
              </TrackedCtaLink>
              <TrackedCtaLink
                href="/articles"
                ctaId="hero_wealth_insights"
                ctaLabel="Explore Wealth Insights"
                location="hero"
                className="inline-flex items-center rounded-full border border-ivory/60 px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-ivory/10"
              >
                Explore Wealth Insights
              </TrackedCtaLink>
            </div>
            <p className="mt-12 text-xs font-bold uppercase tracking-[0.15em] text-ivory/60">
              {PILLARS.map((pillar) => pillar.title).join("  ·  ")}
            </p>
          </div>

          <div className="flex flex-col gap-6">
            <div className="overflow-hidden rounded-2xl">
              <Image
                src="/images/hero-freedom.jpg"
                alt="A woman walking along the Marina Bay waterfront in Singapore at golden hour"
                width={1120}
                height={2240}
                priority
                className="aspect-[4/3] w-full object-cover object-[center_25%]"
              />
            </div>
            {/* No live score in the hero: the homepage's interactive
                experience is the Basic Freedom Check in the section
                immediately below (components/BasicFreedomCheck), an
                indicative four-input check — not a Freedom Score. The
                full calculator remains the sole source of a
                personalised Freedom Score. */}
          </div>
        </div>
      </div>
    </section>
  );
}
