import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "wealth-building")!;

export const metadata = pageMetadata({
  title: "Wealth Building in Singapore",
  description:
    "How wealth is actually built in Singapore — earning, saving, investing and compounding, explained from first principles.",
  path: "/wealth-building",
});

export default function WealthBuildingPage() {
  return <PillarHub pillar={pillar} />;
}
