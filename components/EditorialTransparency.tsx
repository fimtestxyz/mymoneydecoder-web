/**
 * EditorialTransparency — rendered on EVERY article page, collapsed
 * by default and directly after the Important disclaimer disclosure
 * (retention standard, user-directed 2026-12-10). Content stays in
 * the DOM inside <details>, so it remains accessible/findable.
 * Copy is the approved editorial-transparency wording (Website
 * Enhancement spec §5.4); do not paraphrase it.
 */
export default function EditorialTransparency() {
  return (
    <details className="border-b border-sage">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="font-display text-lg font-extrabold text-navy">
          Editorial Transparency
          <span className="mt-0.5 block font-sans text-sm font-normal leading-snug text-slate">
            How this article was produced and reviewed
          </span>
        </span>
        <span aria-hidden="true" className="text-xl font-bold text-emerald-dark">
          +
        </span>
      </summary>
      <div className="pb-4">
        <p className="text-sm leading-relaxed text-slate">
          This article was developed under the editorial direction of
          MyMoneyDecoder&apos;s founder. MyMoneyDecoder may use AI-assisted
          tools to support research, analysis and content development.
          Published material is reviewed and edited for clarity, accuracy
          and relevance. Sources and assumptions are provided where
          appropriate.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate">
          Financial information is provided for educational purposes and
          should be independently verified before making financial decisions.
        </p>
      </div>
    </details>
  );
}
