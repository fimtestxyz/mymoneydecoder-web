import { ROADMAP_TOOLS, TOOLS, TOOL_OBJECTIVES } from "@/content/site";
import TrackedCtaLink from "@/components/TrackedCtaLink";

export default function Tools() {
  return (
    <section aria-labelledby="tools-heading" className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          Tools &amp; Calculators
        </p>
        <h2
          id="tools-heading"
          className="mx-auto mt-3 max-w-3xl text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          Your Wealth. Your Numbers. Your Freedom.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate">
          Five tools are live today, grouped by what they help you do.
        </p>

        {TOOL_OBJECTIVES.map((objective) => {
          const tools = TOOLS.filter((tool) => tool.objective === objective);
          if (tools.length === 0) return null;
          return (
            <div key={objective} className="mt-12">
              <h3 className="font-display text-xl font-bold text-navy">
                {objective}
              </h3>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {tools.map((tool) => (
                  <article
                    key={tool.href}
                    className="flex flex-col rounded-xl border border-sage bg-ivory p-6"
                  >
                    <p className="font-display text-sm font-bold text-gold">
                      Live
                    </p>
                    <h4 className="mt-3 font-display text-xl font-bold text-navy">
                      <TrackedCtaLink
                        href={tool.href}
                        ctaId={`tool-${tool.href.replace("/tools/", "")}`}
                        ctaLabel={tool.title}
                        location="homepage-tools"
                        className="hover:text-emerald"
                      >
                        {tool.title}
                      </TrackedCtaLink>
                    </h4>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                      {tool.description}
                    </p>
                    <TrackedCtaLink
                      href={tool.href}
                      ctaId={`tool-${tool.href.replace("/tools/", "")}`}
                      ctaLabel={`Open ${tool.title}`}
                      location="homepage-tools"
                      ariaLabel={`Open ${tool.title}`}
                      className="mt-4 text-sm font-semibold text-emerald hover:text-navy"
                    >
                      Open →
                    </TrackedCtaLink>
                  </article>
                ))}
              </div>
            </div>
          );
        })}

        <div className="mt-16">
          <h3 className="font-display text-xl font-bold text-navy">
            Coming Soon
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
            In development — not live yet, and never presented as live.
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ROADMAP_TOOLS.map((tool) => (
              <article
                key={tool.title}
                className="rounded-xl border border-sage bg-ivory p-6"
              >
                <p className="font-display text-sm font-bold text-slate">
                  Coming soon
                </p>
                <h4 className="mt-3 font-display text-xl font-bold text-navy">
                  {tool.title}
                </h4>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-10 text-center">
          <TrackedCtaLink
            href="/tools"
            ctaId="tools-browse-all"
            ctaLabel="Browse all tools"
            location="homepage-tools"
            className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Browse all tools →
          </TrackedCtaLink>
        </div>
      </div>
    </section>
  );
}
