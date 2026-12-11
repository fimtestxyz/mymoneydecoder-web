/**
 * Visual 2 — "Financial Independence Checklist".
 * The five areas from section 6 of the article, as a visual
 * checklist rather than a plain list.
 */
const ITEMS = [
  {
    title: "Establish a personal income framework",
    text: "Understand your actual investment income, distinguish income from capital withdrawals, and avoid treating every distribution as sustainable income.",
  },
  {
    title: "Maintain a dedicated liquidity reserve",
    text: "Keep sufficient cash or highly liquid assets to cover living expenses, unexpected costs and debt obligations without being forced to sell investments during a market downturn.",
  },
  {
    title: "Build a documented financial track record",
    text: "Maintain investment statements, dividend records, tax assessments and bank statements. These documents become important when dealing with banks and financial institutions.",
  },
  {
    title: "Review tax-advantaged accounts annually",
    text: "SRS and CPF decisions should reflect your current taxable income, retirement needs and liquidity requirements rather than habits formed during your salaried years.",
  },
  {
    title: "Manage debt with greater intention",
    text: "Do not assume that access to financing will remain unchanged after leaving employment. Consider your future borrowing needs before making major career and property decisions.",
  },
];

export default function FreedomChecklistVisual() {
  return (
    <figure
      aria-label="Financial independence checklist: five areas to put in place"
      className="my-8 overflow-hidden rounded-card border border-sage bg-white"
    >
      <figcaption className="border-b border-sage bg-ivory px-6 py-4 font-display text-lg font-extrabold text-navy">
        The financial independence checklist
      </figcaption>
      <ol className="divide-y divide-sage/70">
        {ITEMS.map((item, index) => (
          <li key={item.title} className="flex gap-4 px-6 py-4">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-emerald font-display text-sm font-extrabold text-emerald-dark"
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
