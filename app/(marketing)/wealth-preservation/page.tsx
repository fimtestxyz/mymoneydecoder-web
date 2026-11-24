import PillarHub from "@/components/PillarHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS[3];

export const metadata = pageMetadata({
  title: "Wealth Preservation",
  description:
    "Protecting what has been built — risk, succession and planning for generations.",
  path: "/wealth-preservation",
});

export default function WealthPreservationPage() {
  return <PillarHub pillar={pillar} />;
}
