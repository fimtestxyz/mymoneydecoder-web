import Image from "next/image";
import { PILLARS, TAGLINE } from "@/content/site";
import TrackedCtaLink from "@/components/TrackedCtaLink";

const FREEDOM_CHECK_HREF = "#basic-freedom-check";

export default function Hero() {
  return (
    <section className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20 lg:py-24">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-gold">
              {TAGLINE}
            </p>
            {/* Brand wordmark, colour-coded like the logo: "my money" in ivory
                (navy on light backgrounds) and "decoder" in emerald. */}
            <p
              aria-label="mymoneydecoder"
              className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:mt-6 sm:text-3xl"
            >
              <span className="text-ivory">my money</span>
              <span className="text-emerald">decoder</span>
            </p>
            {/* H1 stays "Decode Money. Design Freedom." — standing user
                decision 2026-12-06, confirmed again for the Homepage
                Final Requirements (2026-12-06): the spec headline "How
                close are you to financial freedom?" was NOT adopted as
                the H1, or anywhere else on the page. Supporting copy and
                the single primary CTA below are the spec text. */}
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] text-ivory sm:mt-6 sm:text-5xl lg:text-6xl">
              Decode Money. Design Freedom.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ivory/85 sm:mt-6">
              Understand your financial position, discover your Freedom
              Number and see how your wealth can support the life you
              want.
            </p>
            {/* Single CTA (Final Requirements §1): the Basic Freedom
                Check is the primary entry point — no competing CTAs
                above the calculator. The secondary "Explore Wealth
                Insights" CTA was removed by user approval 2026-12-06. */}
            <div className="mt-6 sm:mt-8">
              <TrackedCtaLink
                href={FREEDOM_CHECK_HREF}
                ctaId="hero_freedom_check"
                ctaLabel="Calculate My Freedom Number"
                location="hero"
                className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
              >
                Calculate My Freedom Number
              </TrackedCtaLink>
            </div>
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.15em] text-ivory/60 sm:mt-12">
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
                className="aspect-[16/9] w-full object-cover object-[center_25%] sm:aspect-[4/3]"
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
