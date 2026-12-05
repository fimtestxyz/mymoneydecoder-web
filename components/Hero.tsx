import Image from "next/image";
import HeroMiniCalculator from "@/components/HeroMiniCalculator";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import { PILLARS, TAGLINE } from "@/content/site";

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
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] text-ivory sm:text-5xl lg:text-6xl">
              Understand your money. Design your freedom.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85">
              Wealth intelligence for affluent professionals and HNW
              individuals in Singapore — know your numbers, see where you
              stand, and design the life your wealth is for.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <TrackedCtaLink
                href="/tools/freedom-calculator"
                ctaId="hero-freedom-calculator"
                ctaLabel="Calculate Your Freedom Score"
                location="hero"
                className="shrink-0 whitespace-nowrap rounded-full bg-gold px-7 py-3.5 text-center font-display text-base font-bold text-navy transition-colors hover:bg-gold/85"
              >
                Calculate Your Freedom Score →
              </TrackedCtaLink>
              <TrackedCtaLink
                href="/wealth-building"
                ctaId="hero-explore-insights"
                ctaLabel="Explore Wealth Insights"
                location="hero"
                className="rounded-full border border-ivory/40 px-7 py-3.5 text-center font-display text-base font-bold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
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
            {/* Freedom Score mini-calculator — the example card, made
                interactive: three inputs, instant snapshot from the same
                engine as the full calculator. First load shows the
                engine's figures for the example inputs (provisional 8 /
                S$1.5m / no projected age — assets are never asked, so
                the score is provisional and the age uncalculable). */}
            <HeroMiniCalculator />
          </div>
        </div>
      </div>
    </section>
  );
}
