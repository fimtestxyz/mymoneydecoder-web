import Image from "next/image";
import Link from "next/link";
import { FREEDOM_JOURNEY } from "@/content/site";
import Reveal from "@/components/Reveal";

export default function Journey() {
  return (
    <section aria-labelledby="journey-heading" className="bg-ivory">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-emerald">
            The Freedom Journey
          </p>
          <h2
            id="journey-heading"
            className="mx-auto mt-3 max-w-3xl text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Calculate → Understand → Optimise → Protect → Design
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate">
            Five stages, in order. Start with a number — end with a life
            designed around freedom.
          </p>
        </Reveal>

        <Reveal className="mt-14">
          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {FREEDOM_JOURNEY.map((stage) => (
              <li key={stage.stage} className="relative">
                <p className="font-display text-4xl font-extrabold text-gold">
                  {stage.stage}
                </p>
                <h3 className="mt-3 font-display text-xl font-bold text-navy">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {stage.description}
                </p>
                <Link
                  href={stage.href}
                  className="mt-3 inline-block text-sm font-semibold text-emerald hover:text-navy"
                >
                  {stage.linkLabel}
                </Link>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="mt-16">
          <figure>
            <div className="overflow-hidden rounded-2xl">
              <Image
                src="/images/freedom-lifestyle.jpg"
                alt="A calm, sunlit living space with floor-to-ceiling windows — an unhurried morning"
                width={1920}
                height={1280}
                loading="lazy"
                className="h-64 w-full object-cover sm:h-80"
              />
            </div>
            <figcaption className="mt-4 text-center text-sm italic leading-relaxed text-slate">
              Freedom is a life designed, not a number chased.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
