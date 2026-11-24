import { JOURNEY_STEPS } from "@/content/site";

export default function Journey() {
  return (
    <section aria-labelledby="journey-heading" className="bg-ivory">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2
          id="journey-heading"
          className="mx-auto max-w-3xl text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
        >
          Your journey to financial freedom starts with a number.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate">
          Six steps, in order. No shortcuts — each one builds on the last.
        </p>

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {JOURNEY_STEPS.map((step) => (
            <li
              key={step.step}
              className="rounded-xl border border-sage bg-white p-6"
            >
              <p className="font-display text-sm font-bold text-emerald">
                Step {step.step}
              </p>
              <h3 className="mt-2 font-display text-lg font-bold text-navy">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
