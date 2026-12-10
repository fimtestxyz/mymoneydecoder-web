import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "wealth-optimisation")!;

export const metadata = pageMetadata({
  title: "Wealth Optimisation in Singapore",
  description:
    "Wealth optimisation in Singapore: portfolios, asset allocation, cash and tax efficiency, explained from first principles.",
  path: "/wealth-optimisation",
});

export default function WealthOptimisationPage() {
  return <PillarHub pillar={pillar} />;
}
