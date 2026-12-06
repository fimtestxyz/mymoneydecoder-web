import Link from "next/link";
import { PILLARS, ROADMAP_TOOLS, TOOLS } from "@/content/site";

/**
 * Homepage tools grid, in pillar order (brief v1.0 §5). Each of the
 * five live tools is shown with its primary pillar. Wealth Building
 * and Wealth Preservation have no live tool today, so they appear as
 * pillar-link cards — pillar title, brief description and a link to
 * the pillar page — never as a calculator, and no tool is invented
 * for them.
 */
type ToolsGridItem =
  | { kind: "tool"; tool: (typeof TOOLS)[number] }
  | { kind: "pillar"; pillar: (typeof PILLARS)[number] };

const GRID_ITEMS: ToolsGridItem[] = PILLARS.flatMap(
  (pillar): ToolsGridItem[] => {
    const tools = TOOLS.filter((tool) => tool.pillar === pillar.slug);
    if (tools.length > 0) {
      return tools.map((tool) => ({ kind: "tool" as const, tool }));
    }
    return [{ kind: "pillar" as const, pillar }];
  },
);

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
          Put Your Financial Knowledge into Action.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate">
          Explore interactive tools designed to help you understand, build,
          optimise and protect your wealth.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GRID_ITEMS.map((item) => {
            if (item.kind === "pillar") {
              const { pillar } = item;
              return (
                <article
                  key={pillar.href}
                  className="flex flex-col rounded-xl border border-sage bg-ivory p-6"
                >
                  <p className="font-display text-sm font-bold text-gold">
                    {pillar.number} · Wealth Pillar
                  </p>
                  <h3 className="mt-3 font-display text-xl font-bold text-navy">
                    <Link href={pillar.href} className="hover:text-emerald">
                      {pillar.title}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                    {pillar.description}
                  </p>
                  <Link
                    href={pillar.href}
                    className="mt-4 text-sm font-semibold text-emerald hover:text-navy"
                    aria-label={`Explore ${pillar.title}`}
                  >
                    Explore {pillar.title} →
                  </Link>
                </article>
              );
            }
            const { tool } = item;
            const pillar =
              PILLARS.find((p) => p.slug === tool.pillar)?.title ?? "";
            return (
              <article
                key={tool.href}
                className="flex flex-col rounded-xl border border-sage bg-ivory p-6"
              >
                <p className="font-display text-sm font-bold text-gold">
                  Live · {pillar}
                </p>
                <h3 className="mt-3 font-display text-xl font-bold text-navy">
                  <Link href={tool.href} className="hover:text-emerald">
                    {tool.title}
                  </Link>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                  {tool.description}
                </p>
                <Link
                  href={tool.href}
                  className="mt-4 text-sm font-semibold text-emerald hover:text-navy"
                  aria-label={`Open ${tool.title}`}
                >
                  Open →
                </Link>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm leading-relaxed text-slate">
          On the roadmap:{" "}
          <span className="font-semibold text-navy">
            {ROADMAP_TOOLS.map((tool) => tool.title).join(" · ")}
          </span>
        </p>

        <div className="mt-10 text-center">
          <Link
            href="/tools"
            className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Explore All Calculators
          </Link>
        </div>
      </div>
    </section>
  );
}
