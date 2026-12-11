/**
 * The MoneyDecoder framework — "Decode Your SRS Decision". Five
 * dimensions, each with the question the reader should ask.
 */

const DIMENSIONS = [
  {
    number: "01",
    title: "TAX",
    question: "How much tax could you actually save?",
  },
  {
    number: "02",
    title: "GROWTH",
    question: "What happens if the money is invested over time?",
  },
  {
    number: "03",
    title: "LIQUIDITY",
    question: "Could you need this money before retirement?",
  },
  {
    number: "04",
    title: "FIRE",
    question: "How does SRS fit into your early-retirement timeline?",
  },
  {
    number: "05",
    title: "FREEDOM",
    question: "Does this decision give you more options — or reduce them?",
  },
] as const;

export default function SrsFramework() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-3">
      {DIMENSIONS.map((dimension) => (
        <article
          key={dimension.number}
          className="rounded-xl border border-sage bg-ivory px-4 py-5"
        >
          <p className="font-display text-sm font-extrabold tracking-widest text-gold-dark">
            {dimension.number}
          </p>
          <h3 className="mt-2 font-display text-lg font-extrabold text-navy">
            {dimension.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate">
            {dimension.question}
          </p>
        </article>
      ))}
    </div>
  );
}
