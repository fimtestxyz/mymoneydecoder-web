import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "wealth-foundations")!;

export const metadata = pageMetadata({
  title: "Wealth Foundations",
  description:
    "The starting point: cash flow, emergency funds, CPF and the numbers every plan stands on.",
  path: "/wealth-foundations",
});

export default function WealthFoundationsPage() {
  return <PillarHub pillar={pillar} />;
}
