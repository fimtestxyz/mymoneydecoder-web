import Image from "next/image";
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
            {/* No live score in the hero: the homepage shows an
                illustrative Freedom Score example in the section
                immediately below (components/FreedomScoreSection) and
                computes no personal score. The full calculator is the
                sole source of a personalised score. */}
          </div>
        </div>
      </div>
    </section>
  );
}
