/**
 * Visual 2 — "Financial Independence Checklist".
 * The five areas from section 6 of the article, as a visual
 * checklist rather than a plain list.
 */
const ITEMS = [
  {
    title: "Establish a personal income framework",
    text: "Know your actual investment income — and what is income versus a return of capital.",
  },
  {
    title: "Maintain a dedicated liquidity reserve",
    text: "Cash and liquid assets that cover living expenses without forced selling in a downturn.",
  },
  {
    title: "Build a documented financial track record",
    text: "Investment statements, dividend records, tax assessments and bank statements, kept current.",
  },
  {
    title: "Review tax-advantaged accounts annually",
    text: "SRS and CPF decisions that reflect this year's taxable income — not old habits.",
  },
  {
    title: "Manage debt with greater intention",
    text: "Decide future borrowing needs before leaving employment, not after.",
  },
];

export default function FreedomChecklistVisual() {
  return (
    <figure
      aria-label="Financial independence checklist: five areas to put in place"
      className="my-8 overflow-hidden rounded-2xl border border-sage bg-white"
    >
      <figcaption className="border-b border-sage bg-ivory px-6 py-4 font-display text-lg font-extrabold text-navy">
        The financial independence checklist
      </figcaption>
      <ol className="divide-y divide-sage/70">
        {ITEMS.map((item, index) => (
          <li key={item.title} className="flex gap-4 px-6 py-4">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-emerald font-display text-sm font-extrabold text-emerald"
            >
              {index + 1}
            </span>
            <div>
              <p className="font-display font-bold leading-snug text-navy">
                {item.title}
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-slate">
                {item.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
