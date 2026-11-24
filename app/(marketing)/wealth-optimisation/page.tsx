import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "wealth-optimisation")!;

export const metadata = pageMetadata({
  title: "Wealth Optimisation",
  description:
    "Portfolios, asset allocation and wealth efficiency, explained from first principles.",
  path: "/wealth-optimisation",
});

export default function WealthOptimisationPage() {
  return <PillarHub pillar={pillar} />;
}
