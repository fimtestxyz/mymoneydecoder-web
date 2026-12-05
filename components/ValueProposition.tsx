import { VALUE_PROPOSITIONS } from "@/content/site";

/**
 * Value proposition (§2) — what MyMoneyDecoder helps the visitor
 * achieve: UNDERSTAND / OPTIMISE / DESIGN. This replaces the old
 * Audience "Who this is for" strip (components/Audience.tsx,
 * deleted in the V2 redesign): the audience line now lives in the
 * hero subheadline, and this section states the outcomes instead of
 * repeating the positioning.
 */
export default function ValueProposition() {
  return (
    <section
      aria-labelledby="value-proposition-heading"
      className="border-b border-sage bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2
          id="value-proposition-heading"
          className="mx-auto max-w-3xl text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          What MyMoneyDecoder Helps You Achieve
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {VALUE_PROPOSITIONS.map((item, index) => (
            <article
              key={item.title}
              className="rounded-xl border border-sage bg-ivory p-6 text-center"
            >
              <p className="font-display text-2xl font-extrabold text-gold">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 font-display text-xl font-bold tracking-wide text-navy">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
