import Link from "next/link";
import { ECOSYSTEM_TOOLS } from "@/content/site";
import Reveal from "@/components/Reveal";

export default function Ecosystem() {
  return (
    <section aria-labelledby="ecosystem-heading" className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-gold">
            Wealth Intelligence, as a platform
          </p>
          <h2
            id="ecosystem-heading"
            className="mx-auto mt-3 max-w-3xl text-center font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl"
          >
            One platform to understand your money — and design your freedom.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-ivory/80">
            MyMoneyDecoder is becoming a wealth intelligence platform:
            calculators, planning and comparisons that work together, built on
            the six pillars.
          </p>
        </Reveal>

        <Reveal className="mt-12">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ECOSYSTEM_TOOLS.map((tool) => (
              <article
                key={tool.title}
                className="flex flex-col rounded-xl border border-ivory/15 bg-ivory/5 p-6 transition-colors duration-300 hover:border-gold/50"
              >
                <p
                  className={`text-xs font-bold uppercase tracking-[0.2em] ${
                    tool.status === "live" ? "text-emerald" : "text-gold"
                  }`}
                >
                  {tool.status === "live" ? "Live" : "Coming soon"}
                </p>
                <h3 className="mt-3 font-display text-xl font-bold text-ivory">
                  {tool.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ivory/75">
                  {tool.description}
                </p>
                {tool.href ? (
                  <Link
                    href={tool.href}
                    className="mt-4 text-sm font-semibold text-emerald hover:text-ivory"
                  >
                    Open →
                  </Link>
                ) : (
                  <p className="mt-4 text-sm font-medium text-ivory/50">
                    In development
                  </p>
                )}
              </article>
            ))}
            <article className="flex flex-col justify-between rounded-xl border border-gold/60 bg-gold/10 p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
                  Start here
                </p>
                <h3 className="mt-3 font-display text-xl font-bold text-ivory">
                  Your Freedom Score
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/80">
                  Five minutes, your own numbers. The score is the front door
                  to everything else on this page.
                </p>
              </div>
              <Link
                href="/tools/freedom-calculator"
                className="mt-4 inline-flex w-fit items-center rounded-full bg-gold px-6 py-3 font-display text-base font-bold text-navy transition-colors hover:bg-gold/85"
              >
                Calculate Your Freedom Score →
              </Link>
            </article>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
