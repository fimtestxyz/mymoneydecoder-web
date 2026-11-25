/**
 * Who this is for — placed directly under the hero so a first-time
 * visitor understands the audience within seconds, instead of only
 * meeting the positioning in the footer.
 */
export default function Audience() {
  return (
    <section aria-label="Who MyMoneyDecoder is for" className="border-b border-sage bg-white">
      <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6 sm:py-14">
        <p className="font-display text-2xl font-extrabold leading-snug text-navy sm:text-3xl">
          Wealth intelligence for affluent professionals and HNW individuals
          in Singapore.
        </p>
        <p className="mt-4 text-lg leading-relaxed text-slate">
          Build wealth. Know your freedom number. Optimise what you&rsquo;ve
          built. Protect what matters.
        </p>
      </div>
    </section>
  );
}
