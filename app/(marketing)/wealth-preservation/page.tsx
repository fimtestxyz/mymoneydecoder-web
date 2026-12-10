import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "wealth-preservation")!;

export const metadata = pageMetadata({
  title: "Wealth Preservation in Singapore",
  description:
    "Wealth preservation in Singapore: protecting what you have built through risk, succession and planning for the next generation.",
  path: "/wealth-preservation",
});

export default function WealthPreservationPage() {
  return <PillarHub pillar={pillar} />;
}
