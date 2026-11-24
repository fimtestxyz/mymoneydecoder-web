import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "life-and-money")!;

export const metadata = pageMetadata({
  title: "Life & Money",
  description:
    "Wealth in service of a life: lifestyle design, legacy and what money is for.",
  path: "/life-and-money",
});

export default function LifeAndMoneyPage() {
  return <PillarHub pillar={pillar} />;
}
