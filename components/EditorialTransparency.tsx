/**
 * EditorialTransparency — rendered on EVERY article page, directly
 * before the related-articles section (see the article template).
 * Deliberately quiet: no background, no banner, no accent bar —
 * small neutral text, visually secondary to the article itself.
 * Copy is the approved editorial-transparency wording (Website
 * Enhancement spec §5.4); do not paraphrase it.
 */
export default function EditorialTransparency() {
  return (
    <section
      aria-labelledby="editorial-transparency"
      className="mt-14 border-t border-sage pt-8"
    >
      <h2
        id="editorial-transparency"
        className="font-display text-lg font-bold text-navy"
      >
        Editorial Transparency
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate">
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
    </section>
  );
}
