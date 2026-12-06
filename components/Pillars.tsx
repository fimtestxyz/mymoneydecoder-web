import { PILLARS, type PillarSlug } from "@/content/site";
import Reveal from "@/components/Reveal";
import TrackedLink from "@/components/TrackedLink";
import {
  FlagIcon,
  HeartIcon,
  LandmarkIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  TrendingUpIcon,
} from "@/components/icons";

/** Brief v1.0 §4 suggested icons, one per pillar. */
const PILLAR_ICONS: Record<
  PillarSlug,
  React.ComponentType<{ className?: string }>
> = {
  "wealth-foundations": LandmarkIcon,
  "wealth-building": TrendingUpIcon,
  "fire-and-freedom": FlagIcon,
  "wealth-optimisation": SlidersHorizontalIcon,
  "wealth-preservation": ShieldCheckIcon,
  "life-and-money": HeartIcon,
};

export default function Pillars() {
  return (
    <section aria-labelledby="what-is-heading" className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-emerald">
            The MyMoneyDecoder Framework
          </p>
          <h2
            id="what-is-heading"
            className="mx-auto mt-3 max-w-3xl text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Explore the Six Pillars of Wealth
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate">
            Build, grow and protect your wealth while designing the life
            you want.
          </p>
        </Reveal>

        <Reveal className="mt-12">
          {/* 2 columns on mobile, 3 on desktop (Homepage Final
              Requirements §6). */}
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.slug];
              const isFire = pillar.slug === "fire-and-freedom";
              return (
                <article key={pillar.slug} className="h-full">
                  <TrackedLink
                    href={pillar.href}
                    events={[
                      {
                        event: "pillar_click",
                        pillar: pillar.slug,
                        location: "homepage-pillars",
                      },
                    ]}
                    ariaLabel={`Explore ${pillar.title}`}
                    className={`group flex h-full flex-col rounded-xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                      isFire
                        ? "border-emerald bg-emerald/5 hover:border-emerald"
                        : "border-sage bg-white hover:border-gold/60"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-display text-2xl font-extrabold text-gold">
                        {pillar.number}
                      </p>
                      <Icon className="h-6 w-6 text-emerald" />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-navy transition-colors group-hover:text-emerald">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                      {pillar.description}
                    </p>
                    <span className="mt-4 text-sm font-semibold text-emerald group-hover:text-navy">
                      Explore →
                    </span>
                  </TrackedLink>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
