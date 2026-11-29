import Image from "next/image";
import Link from "next/link";
import AnimatedNumber from "@/components/AnimatedNumber";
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
              <Link
                href="/tools/freedom-calculator"
                className="rounded-full bg-gold px-7 py-3.5 text-center font-display text-base font-bold text-navy transition-colors hover:bg-gold/85"
              >
                Calculate Your Freedom Score →
              </Link>
              <Link
                href="/wealth-building"
                className="rounded-full border border-ivory/40 px-7 py-3.5 text-center font-display text-base font-bold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
              >
                Explore Wealth Insights
              </Link>
            </div>
            <p className="mt-12 text-xs font-bold uppercase tracking-[0.15em] text-ivory/60">
              {PILLARS.map((pillar) => pillar.title).join("  ·  ")}
            </p>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl">
              <Image
                src="/images/hero-freedom.jpg"
                alt="A woman walking along the Marina Bay waterfront in Singapore at golden hour"
                width={1120}
                height={2240}
                priority
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            {/* Freedom Score preview — example figures from the site's own
                worked example (S$60,000 spending → S$1.5m at 4%, age 48);
                the score itself is illustrative. */}
            <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-sage bg-ivory px-6 py-5 text-navy shadow-xl sm:left-8 sm:right-auto sm:w-80">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
                Freedom Score · Example
              </p>
              <p className="mt-2 font-display text-4xl font-extrabold leading-none">
                <AnimatedNumber value={72} className="animated-number" />
                <span className="text-xl text-slate">/100</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate">
                Freedom Number{" "}
                <strong className="text-navy">
                  <AnimatedNumber
                    value={1500000}
                    format={(n) =>
                      `S$${Math.round(n).toLocaleString("en-SG")}`
                    }
                    className="animated-number"
                  />
                </strong>{" "}
                · Freedom Age{" "}
                <strong className="text-navy">
                  <AnimatedNumber value={48} className="animated-number" />
                </strong>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate/80">
                Example — S$60,000 annual spending, Traditional FIRE.
              </p>
              <Link
                href="/tools/freedom-calculator"
                className="mt-3 inline-block text-sm font-semibold text-emerald hover:text-navy"
              >
                Get your score →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
