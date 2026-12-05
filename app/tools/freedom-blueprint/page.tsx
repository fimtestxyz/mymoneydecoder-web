import BlueprintQuestionnaire from "@/components/BlueprintQuestionnaire";
import Disclaimer from "@/components/Disclaimer";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Freedom Blueprint",
  description:
    "Build your free Freedom Blueprint: eight short steps that turn your Freedom Score into an illustrative plan. Educational only, not financial advice.",
  path: "/tools/freedom-blueprint",
});

export default function FreedomBlueprintPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools · Freedom Blueprint
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        Turn your Freedom Score into a plan
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        Answer eight short steps about your money, your household and your
        assumptions. Your answers are saved on this device, and you can
        review them, with the figures they produce, before you finish.
        Free to use.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        These are illustrative estimates for education, not a plan and not
        advice. Change any assumption and the results change with it.
      </p>
      <div className="mt-10">
        <BlueprintQuestionnaire />
      </div>
      <Disclaimer />
    </div>
  );
}
