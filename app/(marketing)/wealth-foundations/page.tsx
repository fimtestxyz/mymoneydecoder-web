import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "wealth-foundations")!;

export const metadata = pageMetadata({
  title: "Wealth Foundations in Singapore",
  description:
    "Wealth foundations for Singapore: cash flow, emergency funds, CPF and the five numbers every financial plan stands on.",
  path: "/wealth-foundations",
});

export default function WealthFoundationsPage() {
  return <PillarHub pillar={pillar} />;
}
