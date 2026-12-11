import FireAndFreedomHub from "@/components/FireAndFreedomHub";
import { PILLARS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

const pillar = PILLARS.find((p) => p.slug === "fire-and-freedom")!;

export const metadata = pageMetadata({
  title: "FIRE & Freedom in Singapore",
  description:
    "Financial independence in Singapore, explored as a lifestyle choice — Lean FIRE, Fat FIRE, your Freedom Number, and what freedom costs.",
  path: "/fire-and-freedom",
});

export default function FireAndFreedomPage() {
  return <FireAndFreedomHub pillar={pillar} />;
}
