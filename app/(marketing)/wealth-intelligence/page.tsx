import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "wealth-intelligence")!;

export const metadata = pageMetadata({
  title: "Wealth Intelligence",
  description:
    "Clear, sourced explanations of how wealth is built in Singapore — savings, compounding, and the systems behind the numbers.",
  path: "/wealth-intelligence",
});

export default function WealthIntelligencePage() {
  return <PillarHub pillar={pillar} />;
}
