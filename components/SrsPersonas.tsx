/**
 * Which SRS Person Are You? Four relatable personas, each with their
 * quote (verbatim from the brief) and how SRS fits differently for
 * them. The message: there is no one right SRS strategy — only the
 * right strategy for your life.
 */

const PERSONAS = [
  {
    name: "The Tax Saver",
    quote: "I just don't want to pay more tax than I need to.",
    body: "SRS is the most direct tool for you — every dollar contributed cuts your chargeable income, and at a higher marginal rate the saving is real money. Check the S$80,000 overall relief cap first, though: if your reliefs are already near it, an extra contribution buys nothing.",
  },
  {
    name: "The FIRE Builder",
    quote: "I want to retire as early as possible.",
    body: "SRS cuts your tax bill today, which is real — but the money is locked until 64. If your FIRE age is 45, SRS funds the years after 64, not the bridge. Max it out only once the bridge — the years between FIRE and 64 — is funded from accessible wealth.",
  },
  {
    name: "The Flexibility Seeker",
    quote: "I don't want too much of my wealth locked away.",
    body: "SRS is the wrong first move if the money might be needed. Contribute only what you can genuinely leave alone until 64 — a partial contribution, or none this year, is a valid decision, not a failure to optimise.",
  },
  {
    name: "The High-Income Optimiser",
    quote:
      "I already have multiple investments and want my money to work harder.",
    body: "At a 22–24% marginal rate, a full S$15,300 contribution saves up to S$3,366–S$3,672 — the highest return on this decision in the whole tax table. You likely have the liquidity to absorb the lock-in; the question is whether the post-64 pot is where your next dollar works hardest.",
  },
] as const;

export default function SrsPersonas() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PERSONAS.map((persona) => (
        <article
          key={persona.name}
          className="rounded-xl border border-sage bg-ivory px-5 py-5"
        >
          <h3 className="font-display text-lg font-extrabold text-navy">
            {persona.name}
          </h3>
          <p className="mt-2 border-l-2 border-gold pl-3 font-display text-base font-bold italic leading-snug text-slate">
            &ldquo;{persona.quote}&rdquo;
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate">
            {persona.body}
          </p>
        </article>
      ))}
    </div>
  );
}
