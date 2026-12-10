import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "life-and-money")!;

export const metadata = pageMetadata({
  title: "Life & Money in Singapore",
  description:
    "Wealth in service of a life in Singapore: lifestyle design, legacy planning, and deciding what your money is actually for.",
  path: "/life-and-money",
});

export default function LifeAndMoneyPage() {
  return <PillarHub pillar={pillar} />;
}
